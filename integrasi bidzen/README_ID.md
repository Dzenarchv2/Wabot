<div align="center">

<img src="https://github.com/Dzenarchv2/Wabot/blob/main/integrasi%20bidzen/image.jpg?raw=true" alt="WABOT Banner" width="100%" />

<h3>Bot WhatsApp Multi-Device modular dan ringan berbasis Baileys, dilengkapi REST API lokal dan integrasi Server Python.</h3>

<p>
  <a href="https://github.com/Dzenarchv2/Wabot/blob/main/README.md"><img src="https://img.shields.io/badge/Language-English-1f2937?style=for-the-badge" alt="English"></a>
  <a href="https://github.com/Dzenarchv2/Wabot/blob/main/integrasi%20bidzen/README_ID.md"><img src="https://img.shields.io/badge/Bahasa-Indonesia-059669?style=for-the-badge" alt="Bahasa Indonesia"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Baileys-Multi--Device-25D366?style=flat-square&logo=whatsapp&logoColor=white" alt="Baileys" />
  <img src="https://img.shields.io/badge/Python-3.x-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Platform-Termux%20%7C%20Linux%20%7C%20Windows-0f172a?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
</p>

<!-- sociabuzz:top -->
<p>
  <a href="https://sociabuzz.com/zenm_" target="_blank">
    <img src="https://img.shields.io/badge/Sociabuzz-Buat%20Ngopi-F97316?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="Buat ngopi lewat Sociabuzz">
  </a>
  <br>
  <sub>buat ngopi = <a href="https://sociabuzz.com/zenm_">sociabuzz.com/zenm_</a></sub>
</p>
<!-- /sociabuzz:top -->

</div>

---

## ✨ Fitur Utama

- **🤖 Kecerdasan Buatan (AI) & Pencarian:** Tanya jawab AI cepat menggunakan **Groq SDK** (`llama-3.1-8b-instant`) dan Google Generative AI, serta info cuaca, Wikipedia, info gempa BMKG, jadwal sholat, harga kripto, dan kurs mata uang.
- **🖼️ Studio Stiker & Media:** Pembuat stiker gambar/video (`!sticker`), stiker teks brat (`!brat`), kutipan chat iPhone (`!iqc`), quote chat (`!qc`), meme (`!smeme`), konversi media (`!toimg`, `!tomp3`, `!tovn`), Text-to-Speech (`!tts`), dan 12 filter gambar FFmpeg.
- **📥 Media Downloader Multi-Sosmed:** Unduh video dari TikTok (`!tt`), YouTube (`!yt`), Instagram (`!ig`), Facebook (`!fb`), Twitter/X (`!tw`), Pinterest (`!pin`), pengunduh universal (`!dl`), serta unggah media menjadi tautan langsung via Catbox (`!tourl`).
- **🛡️ Moderasi & Keamanan Grup:** Pesan Welcome/Goodbye kustom, Antilink, filter kata kasar (Badword), sistem peringatan 3x auto-kick (`!warn`), Mute/Ban, Hidetag/Tagall, statistik member aktif, dan pendeteksi Sider.
- **🎮 Mini-Games & Sistem Level:** Permainan interaktif di chat (`!tebakbendera`, `!tebakibukota`, `!susunkata`, `!tebakkata`, `!math`) lengkap dengan XP, poin, hadiah harian (`!daily`), dan papan peringkat.
- **📺 Anime & Manga:** Pencarian AniList & MyAnimeList, jadwal tayang anime harian, deteksi judul anime dari screenshot (`!whatanime`), serta gambar anime acak.
- **🌐 Arsitektur Multi-Server:** Menjalankan **Bot WhatsApp**, **REST API Lokal (Port 3000)**, dan **Server Python (Port 5000)** secara bersamaan dalam satu perintah (`index.js`).
- **🖥️ Dashboard Web Bizenn:** Kelola layanan bot di VPS, prefix, dan mode owner saja melalui [bizenn.netlify.app](https://bizenn.netlify.app)/[app.bijenn.workers.dev](https://app.bijenn.workers.dev).

**WEBSITE MASIH DALAM VERSI BETA!**

---

## 🗂️ Struktur Proyek

```text
Wabot/
├── commands/              # 280+ file command bot modular
├── lib/                   # Helper database, game engine, & hooks moderasi
├── deploy/                # Unit systemd dan aturan sudo terbatas
├── integrasi bidzen/
│   ├── server.py          # Server HTTP Python lokal (Port 5000)
│   ├── image.jpg          # Aset gambar banner repositori
│   └── README_ID.md       # Dokumentasi Bahasa Indonesia
├── api.js                 # REST API lokal & web statis (Port 3000)
├── control-api.js         # API kontrol dashboard terautentikasi (Port 3100)
├── animeimg.js            # Pengambil gambar anime acak multi-sumber
├── bot.js                 # Koneksi inti Baileys & handler pesan
├── index.js               # Entry point utama (Bot + API + Server Python)
├── .env.example           # Template konfigurasi environment
└── package.json           # Daftar dependensi proyek
```

---

## 🖥️ Dashboard Web Bizenn
**WEBSITE MASIH DALAM VERSI BETA!**

Website [Bizenn](https://bizenn.netlify.app)[Bizenn 2](https://app.bijenn.workers.dev) menyediakan dashboard yang hanya bisa
digunakan setelah login. Setiap akun dapat menautkan satu nomor WhatsApp pribadi
melalui QR atau kode pairing, mengubah prefix dan mode owner saja, serta menjalankan,
mematikan sementara, me-restart, atau memutuskan sesinya sendiri. VPS mendukung
maksimal dua sesi WhatsApp aktif; website dibatasi dua akun dan satu perangkat login
aktif per akun. Percakapan tetap berlangsung di WhatsApp; website adalah panel kontrol.

API kontrol hanya listen di localhost dan harus dipublikasikan melalui reverse proxy
HTTPS. Setiap permintaan diverifikasi terhadap akun dan perangkat Supabase serta token
bearer rahasia di server. Ikuti [panduan setup VPS, Netlify, dan auto-deploy](./SETUP_CONTROL_ID.md).
Setelah GitHub Actions secrets disiapkan, setiap push ke `main` memperbarui Wabot dan
me-restart sesi yang sedang aktif. UI website diperbarui secara terpisah dari
repository Website-botwa.

---

## 📦 Instalasi

Pilih panduan instalasi sesuai perangkat atau sistem operasi yang kamu gunakan:

### 📱 1. Termux (Android)
```bash
pkg update && pkg upgrade -y
pkg install nodejs python git ffmpeg -y
pip install yt-dlp

git clone https://github.com/Dzenarchv2/Wabot.git
cd Wabot
npm install

cp .env.example .env
nano .env
```

### 🐧 2. Linux (Ubuntu / Debian / VPS)
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ffmpeg python3 python3-pip

# Instal Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Instal yt-dlp
pip3 install yt-dlp --break-system-packages

git clone https://github.com/Dzenarchv2/Wabot.git
cd Wabot
npm install

cp .env.example .env
nano .env
```

### 🪟 3. Windows (PC / Laptop / Windows VPS — PowerShell)
Buka **PowerShell** sebagai Administrator untuk menginstal dependensi sistem, lalu clone dan konfigurasi bot:
```powershell
# Instal Node.js LTS, Python, Git, dan FFmpeg melalui winget
winget install -e --id OpenJS.NodeJS.LTS
winget install -e --id Python.Python.3.12
winget install -e --id Git.Git
winget install -e --id Gyan.FFmpeg

# Tutup & buka kembali PowerShell agar PATH terbarui, lalu jalankan:
pip install yt-dlp
git clone https://github.com/Dzenarchv2/Wabot.git
Set-Location Wabot
npm install

Copy-Item .env.example .env
notepad .env
```

> **Catatan:** Di dalam file `.env`, isi variabel konfigurasi kamu (`GROQ_API_KEY`, `OWNER_NUMBER`, `PAIRING_NUMBER`, `BOT_PREFIX=!`, `PORT=3000`).

---

## 🚀 Menjalankan Bot

### Termux & Linux (Bash)
```bash
npm start
```
*(Opsional untuk Linux VPS — agar bot tetap berjalan di latar belakang menggunakan PM2:)*
```bash
sudo npm install -g pm2
pm2 start index.js --name wabot
pm2 save
```

### Windows (PowerShell)
```powershell
npm start
```

- **Login dengan Pairing Code:** Masukkan 8 digit kode yang muncul di terminal ke **WhatsApp > Perangkat Tertaut > Tautkan Perangkat > Tautkan dengan nomor telepon saja**.

---

## 💡 Contoh Perintah

| Perintah | Keterangan |
| :--- | :--- |
| `!menu` / `!menu tools` | Menampilkan semua menu atau per kategori |
| `!help <command>` | Melihat panduan dan contoh penggunaan perintah |
| `!ai <pertanyaan>` | Tanya jawab dengan AI |
| `!sticker` | Ubah gambar/video menjadi stiker WhatsApp |
| Balas video dengan `!sa` | Ambil suaranya dan kirim sebagai voice note WhatsApp |
| `!ig` / `!tt` / `!yt` | Unduh video Instagram, TikTok, atau YouTube |
| `!tebakbendera` | Mulai mini-game tebak bendera negara |

---

## ⚠️ Catatan Keamanan

Jangan pernah mengunggah folder `auth_info/`, file `.env`, `data.json`, atau `database.json` ke repositori publik. Pastikan semuanya tercatat di dalam `.gitignore`.

<!-- sociabuzz:bottom -->
## ☕ Buat Ngopi

**Buat ngopi = [sociabuzz.com/zenm_](https://sociabuzz.com/zenm_)**

Kalau Wabot kepake buat kamu, traktir aku kopi biar tetap dirawat.

<!-- /sociabuzz:bottom -->

## 📄 Lisensi

Proyek ini menggunakan lisensi **MIT License** — lihat file [LICENSE](./LICENSE) untuk detail lengkapnya.
