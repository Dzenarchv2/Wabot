<div align="center">

<a href="https://github.com/Dzenarchv2/Wabot">
  <img src="https://img.shields.io/badge/🤖_WABOT-Bot_WhatsApp_Multi--Device-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WABOT Banner" width="85%" />
</a>

<h3>Bot WhatsApp Multi-Device berbasis Node.js menggunakan @whiskeysockets/baileys</h3>

<p>
  <a href="https://github.com/Dzenarchv2/Wabot/blob/main/README.md"><img src="https://img.shields.io/badge/Language-English-1f2937?style=for-the-badge" alt="English"></a>
  <a href="https://github.com/Dzenarchv2/Wabot/blob/main/integrasi%20bidzen/README_ID.md"><img src="https://img.shields.io/badge/Bahasa-Indonesia-059669?style=for-the-badge" alt="Bahasa Indonesia"></a>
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

## 🛠️ Persyaratan Sebelum Install
- **Node.js** (disarankan versi 18 ke atas)
- **FFmpeg** (wajib ada biar fitur stiker, VN, dan edit gambar jalan)
- **Git**

## 📦 Cara Pemasangan (Termux & Linux)
1. **Update Paket & Install Bahan Dasar:**
   ```bash
   pkg update && pkg upgrade -y && pkg install nodejs ffmpeg git -y
   ```
2. **Clone Repository & Install Library:**
   ```bash
   git clone https://github.com/Dzenarchv2/Wabot.git && cd Wabot && npm install
   ```
3. **Atur Konfigurasi (`.env`):**
   ```bash
   cp .env.example .env && nano .env
   ```
   Isi variabel dengan datamu (`GROQ_API_KEY`, `OWNER_NUMBER`, `PAIRING_NUMBER`, `PREFIX=.`, `PORT=3000`, `ALLOWED_ORIGIN=*`).

## 🚀 Cara Menjalankan Bot
- **Menjalankan Bot + Server Web/API sekaligus:** `npm start`
- **Menjalankan Bot WhatsApp saja:** `node --env-file=.env bot.js`
- **Proses Login (Pairing Code):** Masukkan 8 digit Pairing Code yang muncul di terminal ke **WhatsApp > Perangkat Tertaut (Linked Devices) > Tautkan Perangkat > Tautkan dengan nomor telepon saja**.

## 💡 Contoh Penggunaan Dasar
- `.menu` — Menampilkan semua daftar fitur yang tersedia
- `.menu tools` — Melihat daftar perintah khusus kategori tertentu
- `.help calc` — Melihat penjelasan dan contoh pemakaian sebuah command
- `.ai halo, jelaskan apa itu Node.js` — Bertanya ke AI
- `.sticker` — Kirim atau reply gambar/video untuk dijadikan stiker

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

## ⚠️ Penting Sebelum Upload Ulang ke GitHub
Jangan pernah membagikan atau mengunggah folder `auth_info/`, file `.env`, `data.json`, maupun `database.json` ke repository publik. Pastikan semuanya sudah tertulis di dalam file `.gitignore`.

## 📄 Lisensi
Proyek ini menggunakan **MIT License** — silakan baca file [LICENSE](https://github.com/Dzenarchv2/Wabot/blob/main/LICENSE) untuk aturan penggunaan lengkapnya.
