<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:10b981,100:059669&height=200&section=header&text=WABOT&fontSize=70&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Bot%20WhatsApp%20Multi-Device%20%E2%80%A2%20Kompatibel%20Termux%20%26%20Linux&descAlignY=60&descSize=18" alt="WABOT Banner" width="100%" />

<h3>Bot WhatsApp Multi-Device berbasis Node.js menggunakan @whiskeysockets/baileys</h3>

<p>
  <a href="./README.md"><img src="https://img.shields.io/badge/Language-English-1f2937?style=for-the-badge" alt="English"></a>
  <a href="./README_ID.md"><img src="https://img.shields.io/badge/Bahasa-Indonesia-059669?style=for-the-badge" alt="Bahasa Indonesia"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Baileys-Multi--Device-25D366?style=flat-square&logo=whatsapp&logoColor=white" alt="Baileys" />
  <img src="https://img.shields.io/badge/Termux-Compatible-000000?style=flat-square&logo=gnubash&logoColor=white" alt="Termux" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
</p>

</div>

---

Bot WhatsApp berbasis Node.js pakai library `@whiskeysockets/baileys`. Proyek ini dibikin dan diuji langsung lewat Termux di HP Android, jadi dipastikan ringan, nggak makan banyak RAM, dan gampang dijalankan di Termux maupun VPS Linux.

Sistem command-nya udah dibikin modular. Setiap file di folder `commands/` otomatis terbaca saat bot nyala, jadi kalau mau nambah fitur baru tinggal bikin file baru tanpa perlu ngotak-ngatik file utama (`bot.js`). Bot juga otomatis menyesuaikan panduan penggunaan kalau suatu saat kamu ganti simbol prefix-nya.

Buat ngobrol sama AI, bot ini terhubung ke Groq API (`llama-3.1-8b-instant`) lewat command `.ai`. Responnya cepat buat tanya jawab, cari ide, atau sekadar bantu nulis teks di dalam chat pribadi maupun grup.

Urusan bikin stiker dan edit media juga udah lengkap. Ada pembuat stiker biasa, stiker teks gaya brat (`.brat`), stiker kutipan ala chat iPhone (`.iqc`), sampai stiker meme (`.smeme`). Selain itu, ada 12 perintah edit gambar pakai FFmpeg seperti `.blur`, `.pixelate`, `.upscale`, `.grayscale`, dan konversi media ke audio/voice note (`.tomp3`, `.tovn`, `.tts`).

Kalau butuh download konten media sosial, tinggal pakai `.tt` buat TikTok atau `.yt` buat YouTube. Ada juga fitur `.tourl` buat upload gambar atau video jadi link langsung via Catbox biar gampang dibagikan ulang.

Buat yang ngurus grup WhatsApp, bot ini punya sistem moderasi otomatis yang jalan di latar belakang. Fitur seperti `.antilink`, filter kata kasar (`.badword`), `.mute` member, sampai sistem `.warn` (otomatis kick kalau udah 3 kali melanggar) siap bantu jaga grup. Admin juga bisa cek member paling aktif (`.topactive`) atau nyari siapa aja yang cuma jadi sider (`.sider`).

Biar grup nggak sepi, ada beberapa mini-game interaktif kayak `.tebakbendera`, `.tebakibukota`, `.susunkata`, `.tebakkata`, dan `.math`. Jawabnya langsung ketik di chat tanpa perlu pakai prefix. Tiap kali menang bakal dapet XP dan poin yang kesimpan otomatis di `data.json`, lengkap sama sistem `.leaderboard` dan klaim `.daily`.

Buat yang suka anime atau butuh info harian, tersedia pencarian anime/manga dari AniList dan MyAnimeList, jadwal tayang anime, hingga tebak judul anime dari potongan screenshot (`.whatanime`). Info sehari-hari kayak info gempa BMKG, jadwal sholat, cuaca, harga kripto, dan kurs mata uang juga udah tersedia.

Ada juga kumpulan tools praktis buat kebutuhan sehari-hari maupun ngoding, seperti kalkulator (`.calc`), bikin QR Code (`.qr`), screenshot website (`.ssweb`), decode token JWT (`.jwt`), serta berbagai encoder/decoder teks (Base64, Base32, Hex, Binary, Morse, ROT13, dll).

Terakhir, di dalam proyek ini udah sekalian ada server HTTP lokal (`api.js`) yang jalan bareng bot lewat `index.js`. Server ini nyediain endpoint API anime dan bisa dipakai buat nge-host halaman web statis kalau kamu naruh file HTML/CSS/JS di dalam folder `website/`.

---

## 🛠️ Persyaratan Sebelum Install

Pastikan di Termux atau Linux kamu sudah terpasang paket-paket dasar ini:
- **Node.js** (disarankan versi 18 ke atas)
- **FFmpeg** (wajib ada biar fitur stiker, VN, dan edit gambar jalan)
- **Git**

---

## 📦 Cara Pemasangan (Termux & Linux)

### 1. Update Paket & Install Bahan Dasar
Buka Termux dan jalankan perintah ini satu per satu:
```bash
pkg update && pkg upgrade -y
pkg install nodejs ffmpeg git -y
```

### 2. Clone Repository
```bash
git clone https://github.com/Dzenarchv2/Wabot.git
cd Wabot
```

### 3. Install Library Node.js
```bash
npm install
```

### 4. Atur Konfigurasi (`.env`)
Salin file contoh `.env.example` menjadi `.env`, lalu edit isinya:
```bash
cp .env.example .env
nano .env
```

Isi konfigurasi di dalamnya seperti ini (ganti dengan datamu sendiri):
```env
GROQ_API_KEY=isi_api_key_dari_console.groq.com
OWNER_NUMBER=628xxxxxxxxxx
PAIRING_NUMBER=628xxxxxxxxxx
PREFIX=.
PORT=3000
ALLOWED_ORIGIN=*
```

*(Catatan: `OWNER_NUMBER` diisi nomor WhatsApp kamu sebagai admin bot, sedangkan `PAIRING_NUMBER` diisi nomor yang mau dijadikan bot. Gunakan awalan `62`, tanpa tanda `+` atau spasi).*

---

## 🚀 Cara Menjalankan Bot

- **Menjalankan Bot + Server Web/API sekaligus:**
```bash
npm start
```

- **Menjalankan Bot WhatsApp saja:**
```bash
node --env-file=.env bot.js
```

### Proses Login (Pairing Code)
Saat pertama kali dijalankan, terminal akan memunculkan **8 digit Pairing Code**.
1. Buka WhatsApp di HP yang nomornya dipakai sebagai bot.
2. Masuk ke **Perangkat Tertaut (Linked Devices) > Tautkan Perangkat**.
3. Pilih **Tautkan dengan nomor telepon saja**, lalu masukkan 8 digit kode yang muncul di Termux.
4. Tunggu beberapa detik sampai muncul log bahwa bot sudah terhubung.

---

## 💡 Contoh Penggunaan Dasar

- `.menu` — Menampilkan semua daftar fitur yang tersedia
- `.menu tools` — Melihat daftar perintah khusus kategori tertentu
- `.help calc` — Melihat penjelasan dan contoh pemakaian sebuah command
- `.ai halo, jelaskan apa itu Node.js` — Bertanya ke AI
- `.sticker` — Kirim atau reply gambar/video untuk dijadikan stiker

---

## 🗂️ Struktur Folder

```text
Wabot/
├── commands/          # Semua file perintah bot
├── lib/               # Database lokal, game engine, moderasi, & helper
├── website/           # (Opsional) Taruh file HTML/CSS/JS di sini untuk web statis
├── api.js             # Server HTTP API lokal
├── animeimg.js        # Pengambil gambar anime acak
├── bot.js             # File utama mesin WhatsApp bot
├── index.js           # Menjalankan bot dan server API bersamaan
├── package.json       # Daftar dependensi proyek
├── .env.example       # Template pengaturan environment
└── README.md          # Dokumentasi proyek
```

---

## ⚠️ Penting Sebelum Upload Ulang ke GitHub

Jangan pernah membagikan atau mengunggah file-file pribadi berikut ke repository publik:
- Folder `auth_info/` (berisi sesi login akun WhatsApp kamu)
- File `.env` (berisi API Key dan nomor pribadi)
- File `data.json` & `database.json` (data pengguna dan grup)

Pastikan semuanya sudah tertulis di dalam file `.gitignore`.

---

## 📄 Lisensi

Proyek ini menggunakan **MIT License** — silakan baca file [LICENSE](./LICENSE) untuk aturan penggunaan lengkapnya.