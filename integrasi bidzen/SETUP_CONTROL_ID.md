# Menghubungkan Bizenn ke Wabot di VPS

Dashboard Bizenn mengontrol Wabot melalui `control-api.js`. API hanya listen di
`127.0.0.1:3100`; gunakan reverse proxy HTTPS dan jangan buka port 3100 ke internet.
Endpoint memerlukan bearer token server-side. Website memverifikasi akun Supabase dan
perangkat yang sedang aktif sebelum meneruskan perintah ke API.

## 1. Siapkan Wabot di VPS

Gunakan Ubuntu/Debian dengan Node.js 20+, systemd, Git, dan Caddy (atau Nginx).
Buat akun layanan tanpa login `wabot` dan akun deployment `wabot-deploy`, lalu clone
repository ke `/opt/wabot`:

Untuk integrasi dashboard, kelola bot hanya dengan systemd. Jangan menjalankan bot
yang sama melalui PM2 sekaligus.

```bash
sudo useradd --system --create-home --shell /usr/sbin/nologin wabot
sudo useradd --create-home --shell /bin/bash wabot-deploy
sudo mkdir -p /opt/wabot
sudo chown wabot-deploy:wabot /opt/wabot
sudo chmod 2750 /opt/wabot
sudo -u wabot-deploy git clone https://github.com/Dzenarchv2/Wabot.git /opt/wabot
sudo -u wabot-deploy sh -c 'cd /opt/wabot && npm ci'
sudo install -d -o wabot -g wabot -m 700 /var/lib/wabot
sudo install -o wabot -g wabot -m 600 /opt/wabot/database.json /var/lib/wabot/database.json
```

Isi `/opt/wabot/.env` dengan konfigurasi bot milikmu (lihat `.env.example`), lalu
pastikan file hanya bisa dibaca akun layanan. Jangan memasukkan kredensial WhatsApp
pengguna ke file ini; kredensial setiap sesi disimpan terpisah di direktori data user.

```bash
sudo chown wabot:wabot /opt/wabot/.env
sudo chmod 600 /opt/wabot/.env
```

## 2. Pasang unit systemd dan izin terbatas

Periksa lokasi `systemctl`, `node`, dan `env` dengan `command -v`. Unit menggunakan
`/usr/bin/systemctl` dan `/usr/bin/env node`; sesuaikan bila lokasi di VPS berbeda.

```bash
sudo install -m 644 /opt/wabot/deploy/systemd/wabot.service /etc/systemd/system/
sudo install -m 644 /opt/wabot/deploy/systemd/wabot-control.service /etc/systemd/system/
sudo install -m 644 /opt/wabot/deploy/systemd/wabot-user@.service /etc/systemd/system/
sudo install -m 440 /opt/wabot/deploy/sudoers/wabot-control /etc/sudoers.d/wabot-control
sudo install -m 440 /opt/wabot/deploy/sudoers/wabot-deploy /etc/sudoers.d/wabot-deploy
sudo visudo -cf /etc/sudoers.d/wabot-control
sudo visudo -cf /etc/sudoers.d/wabot-deploy
```

Buat token kontrol acak dan simpan di file root-only. Token yang sama nanti dipasang sebagai environment variable server-side pada hosting
website:

```bash
sudo install -d -m 700 /etc/wabot
sudo sh -c 'printf "WABOT_CONTROL_TOKEN=%s\nCONTROL_PORT=3100\n" "$(openssl rand -hex 32)" > /etc/wabot/control.env'
sudo chown root:root /etc/wabot/control.env
sudo chmod 600 /etc/wabot/control.env
```

Jalankan API publik Wabot dan API kontrol. Unit `wabot.service` hanya menjalankan API
Anime/Python; setiap akun WhatsApp akan berjalan dalam unit terpisah
`wabot-user@<supabase-user-id>.service` saat pengguna menautkan nomor:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now wabot.service wabot-control.service
sudo journalctl -u wabot.service -f
```

Pairing WhatsApp dilakukan oleh pengguna melalui dashboard. Sesi setiap akun tersimpan
terpisah di `/var/lib/wabot/users/<supabase-user-id>/auth_info`.

## 3. Sediakan HTTPS untuk API

Buat DNS `A` record, misalnya `api.example.com`, yang mengarah ke IP VPS. Dengan
Caddy, konfigurasi minimal:

```text
api.example.com {
    reverse_proxy 127.0.0.1:3100
}
```

Pastikan firewall hanya membuka SSH dan HTTPS (serta HTTP bila diperlukan untuk
sertifikat). Jangan mengekspos port 3100 langsung.

Tes status dari VPS:

```bash
curl -H "Authorization: Bearer $(sudo sed -n 's/^WABOT_CONTROL_TOKEN=//p' /etc/wabot/control.env)" \
  "https://api.example.com/api/status?userId=<SUPABASE_USER_UUID>"
```

## 4. Konfigurasi website

Atur environment variables berikut pada hosting website, lalu build/deploy ulang:

| Variable | Nilai |
| --- | --- |
| `WABOT_CONTROL_URL` | URL HTTPS, misalnya `https://api.example.com` |
| `WABOT_CONTROL_TOKEN` | Token dari `/etc/wabot/control.env` |

Jangan memakai awalan `NEXT_PUBLIC_` untuk token. Route server Bizenn memverifikasi
sesi Supabase dan kepemilikan sesi perangkat sebelum meneruskan perintah ke VPS.
Website yang dijalankan pada VPS yang sama dapat memakai `http://127.0.0.1:3100` sebagai
`WABOT_CONTROL_URL`; website di host lain harus menggunakan HTTPS reverse proxy.
Jika kuota Netlify habis, aplikasi Next.js dapat dijalankan di VPS atau hosting Node.js
lain. Untuk tetap memakai alamat website yang lama, domain/DNS harus diarahkan ke hosting
baru; alamat bawaan `*.netlify.app` tidak dapat dipindahkan ke VPS.

## 5. Aktifkan auto-deploy dari GitHub

Tambahkan GitHub Actions repository secrets berikut di
**Settings → Secrets and variables → Actions**:

| Secret | Nilai |
| --- | --- |
| `VPS_HOST` | Host/IP VPS |
| `VPS_USER` | `wabot-deploy` |
| `VPS_SSH_PORT` | Port SSH (opsional; default `22`) |
| `VPS_SSH_PRIVATE_KEY` | Private key khusus deployment; pasang public key-nya di `~wabot-deploy/.ssh/authorized_keys` |
| `VPS_KNOWN_HOSTS` | Baris host key hasil verifikasi dari administrator VPS |

Pasang public key deployment dengan permission SSH standar (`~/.ssh` mode `700`,
`authorized_keys` mode `600`) dan pastikan `wabot-deploy` memiliki akses tulis ke
`/opt/wabot`. Workflow melewati deployment dengan notice jika secrets belum disetel;
setelah semuanya siap, jalankan ulang workflow lewat **Actions → Deploy Wabot to VPS
→ Run workflow**.

Workflow `.github/workflows/deploy-vps.yml` akan memvalidasi sintaks, fast-forward
`/opt/wabot` ke `main`, memasang dependensi, lalu me-restart API kontrol dan semua sesi
WhatsApp yang aktif pada setiap push ke `main`. Deploy gagal dengan aman jika checkout
VPS memiliki perubahan lokal yang tidak bisa di-fast-forward.

Pembaruan kode di repo Wabot memperbarui backend bot di VPS. Website perlu dibuild dan
di-deploy ulang ketika kode repository Website-botwa berubah; UI yang sama langsung
memakai API Wabot versi terbaru setelah deployment backend berhasil.
