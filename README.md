### **ENG**
# 🤖 Multi-Device WhatsApp Bot

A Node.js-based WhatsApp bot powered by `@whiskeysockets/baileys`. This project was built and tested directly using Termux on Android, ensuring it stays lightweight, uses minimal RAM, and runs smoothly on both Termux and Linux VPS environments.

The command system is designed to be modular. Every file inside the `commands/` folder is automatically loaded on startup, so adding new features is as simple as creating a new file without touching the main script (`bot.js`). The bot also automatically adjusts usage guides whenever you change the default command prefix.

For AI-powered conversations, the bot connects to the Groq API (`llama-3.1-8b-instant`) via the `.ai` command. It delivers fast responses for Q&A, brainstorming, or text generation in both private chats and groups.

Sticker creation and media editing are well-covered. You can make standard image/video stickers, brat-style text stickers (`.brat`), iPhone chat-style quote stickers (`.iqc`), and meme stickers (`.smeme`). On top of that, there are 12 FFmpeg-based image editing commands like `.blur`, `.pixelate`, `.upscale`, and `.grayscale`, alongside audio/voice note converters (`.tomp3`, `.tovn`, `.tts`).

Need to download social media content? Just use `.tt` for TikTok or `.yt` for YouTube. There is also a `.tourl` feature to upload images or videos and turn them into direct shareable links via Catbox.

For WhatsApp group admins, the bot runs automated moderation tools in the background. Features like `.antilink`, bad word filtering (`.badword`), member `.mute`, and a `.warn` system (auto-kick after 3 strikes) help keep groups clean. Admins can also check the most active members (`.topactive`) or spot inactive lurkers (`.sider`).

To keep group chats lively, several interactive mini-games are included, such as `.tebakbendera` (guess the flag), `.tebakibukota` (guess the capital), `.susunkata` (word scramble), `.tebakkata` (fill-in-the-blank), and `.math`. Players simply type their answers directly in the chat without a prefix. Winning earns XP and points stored automatically in `data.json`, complete with a `.leaderboard` and `.daily` rewards.

Anime fans and daily info seekers get dedicated commands for searching anime/manga via AniList and MyAnimeList, checking airing schedules, and identifying anime titles from screenshots (`.whatanime`). Practical daily updates like BMKG earthquake alerts, prayer times, weather forecasts, crypto prices, and currency exchange rates are also built in.

There is also a handy collection of everyday and developer tools, including a calculator (`.calc`), QR Code generator (`.qr`), website screenshot tool (`.ssweb`), JWT token decoder (`.jwt`), and various text encoders/decoders (Base64, Base32, Hex, Binary, Morse, ROT13, etc.).

Finally, the project includes a built-in local HTTP server (`api.js`) that runs alongside the bot via `index.js`. It provides anime API endpoints and can host static web pages if you place your HTML/CSS/JS files inside the `website/` folder.

---

## 🛠️ Prerequisites

Make sure the following packages are installed on your Termux or Linux environment:
- **Node.js** (v18 or higher recommended)
- **FFmpeg** (required for stickers, voice notes, and image editing features)
- **Git**

---

## 📦 Installation (Termux & Linux)

### 1. Update Packages & Install Dependencies
Open Termux and run these commands:
```bash
pkg update && pkg upgrade -y
pkg install nodejs ffmpeg git -y
```

### 2. Clone the Repository
```bash
git clone https://github.com/<your-username>/Whatsapp-Bot.git
cd Whatsapp-Bot
```

### 3. Install Node.js Libraries
```bash
npm install
```

### 4. Configure Environment (`.env`)
Copy `.env.example` to `.env` and edit the configuration:
cp .env.example .env
nano .env

Fill in the variables with your own details:
GROQ_API_KEY=your_api_key_from_console.groq.com
OWNER_NUMBER=628xxxxxxxxxx
PAIRING_NUMBER=628xxxxxxxxxx
PREFIX=.
PORT=3000
ALLOWED_ORIGIN=*

*(Note: Set `OWNER_NUMBER` to your own WhatsApp number as the bot admin, and `PAIRING_NUMBER` to the phone number you want to link as the bot. Use your country code without `+` or spaces).*

---

## 🚀 Running the Bot

- **Run Bot + Web/API Server together:**
```bash
  npm start
```

- **Run WhatsApp Bot only:**
```bash
  node --env-file=.env bot.js
```

### Login Process (Pairing Code)
On first launch, the terminal will display an **8-digit Pairing Code**.
1. Open WhatsApp on the phone whose number is registered as the bot.
2. Go to **Linked Devices > Link a Device**.
3. Tap **Link with phone number instead**, then enter the 8-digit code shown in Termux.
4. Wait a few seconds until the terminal confirms the bot is connected.

---

## 💡 Basic Usage Examples

- `.menu` — Display all available features
- `.menu tools` — View commands under a specific category
- `.help calc` — View description and usage examples for a command
- `.ai hello, explain what Node.js is` — Ask the AI
- `.sticker` — Send or reply to an image/video to turn it into a sticker

---

## 🗂️ Folder Structure
```bash
Whatsapp-Bot/
├── commands/          # All bot command modules
├── lib/               # Local database, game engine, moderation hooks, & helpers
├── website/           # (Optional) Place HTML/CSS/JS files here for static web hosting
├── api.js             # Local HTTP API server
├── animeimg.js        # Multi-source random anime image fetcher
├── bot.js             # Main WhatsApp bot engine
├── index.js           # Entry point to run both bot and API server together
├── package.json       # Project dependencies
├── .env.example       # Environment configuration template
└── README.md          # Project documentation
```
---

## ⚠️ Important Before Uploading to GitHub

Never share or upload the following private files to a public repository:
- `auth_info/` folder (contains your active WhatsApp login session)
- `.env` file (contains your private API keys and phone numbers)
- `data.json` & `database.json` files (local user and group records)

Make sure all of these are listed inside your `.gitignore` file.

---

## 📄 License

This project is licensed under the **Personal Use & Non-Abuse License** — see the [LICENSE](LICENSE) file for full terms and conditions.


### **IND**
# 🤖 WhatsApp Bot Multi-Device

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
git clone https://github.com/<username-kamu>/Whatsapp-Bot.git
cd Whatsapp-Bot
```

### 3. Install Library Node.js
```bash
npm install
```

### 4. Atur Konfigurasi (`.env`)
Salin file contoh `.env.example` menjadi `.env`, lalu edit isinya:
cp .env.example .env
nano .env

Isi konfigurasi di dalamnya seperti ini (ganti dengan datamu sendiri):
GROQ_API_KEY=isi_api_key_dari_console.groq.com
OWNER_NUMBER=628xxxxxxxxxx
PAIRING_NUMBER=628xxxxxxxxxx
PREFIX=.
PORT=3000
ALLOWED_ORIGIN=*

*(Catatan: `OWNER_NUMBER` diisi nomor WhatsApp kamu sebagai admin bot, sedangkan `PAIRING_NUMBER` diisi nomor yang mau dijadikan bot. Gunakan awalan `62`, tanpa tanda `+` atau spasi).*

---

## 🚀 Cara Menjalankan Bot

- **Menjalankan Bot + Server Web/API sekaligus:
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
```bash
Whatsapp-Bot/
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

Proyek ini menggunakan **Personal Use & Non-Abuse License** — silakan baca file [LICENSE](LICENSE) untuk aturan penggunaan lengkapnya.

