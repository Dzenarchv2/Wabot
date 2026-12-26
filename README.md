<div align="center">

<img src="https://github.com/Dzenarchv2/Wabot/blob/main/integrasi%20bidzen/image.jpg?raw=true" alt="WABOT Banner" width="100%" />

<h3>A modular, lightweight Multi-Device WhatsApp Bot powered by Baileys, built-in REST API, and Python Server integration.</h3>

<p>
  <a href="https://github.com/Dzenarchv2/Wabot/blob/main/README.md"><img src="https://img.shields.io/badge/Language-English-059669?style=for-the-badge" alt="English"></a>
  <a href="https://github.com/Dzenarchv2/Wabot/blob/main/integrasi%20bidzen/README_ID.md"><img src="https://img.shields.io/badge/Bahasa-Indonesia-1f2937?style=for-the-badge" alt="Bahasa Indonesia"></a>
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
    <img src="https://img.shields.io/badge/Sociabuzz-For%20Coffee-F97316?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="For coffee on Sociabuzz">
  </a>
  <br>
  <sub>for coffee = <a href="https://sociabuzz.com/zenm_">sociabuzz.com/zenm_</a></sub>
</p>
<!-- /sociabuzz:top -->

</div>

---

## ✨ Key Features

- **🤖 AI & Smart Search:** Fast AI Q&A powered by **Groq SDK** (`llama-3.1-8b-instant`) and Google Generative AI, plus weather, Wikipedia, BMKG earthquake alerts, prayer times, crypto prices, and currency exchange rates.
- **🖼️ Sticker & Media Studio:** Create image/video stickers (`!sticker`), brat text stickers (`!brat`), iPhone chat quotes (`!iqc`), quote chat (`!qc`), memes (`!smeme`), media converters (`!toimg`, `!tomp3`, `!tovn`), Text-to-Speech (`!tts`), and 12 FFmpeg image filters.
- **📥 Multi-Platform Downloader:** Download videos from TikTok (`!tt`), YouTube (`!yt`), Instagram (`!ig`), Facebook (`!fb`), Twitter/X (`!tw`), Pinterest (`!pin`), universal links (`!dl`), and upload media to direct URLs via Catbox (`!tourl`).
- **🛡️ Group Moderation & Security:** Custom Welcome/Goodbye messages, Antilink, Badword filter, 3-strike Warn system (`!warn`), Mute/Ban, Hidetag/Tagall, active member stats, and Sider detector.
- **🎮 Mini-Games & Leveling:** Interactive chat games (`!tebakbendera`, `!tebakibukota`, `!susunkata`, `!tebakkata`, `!math`) with XP, points, daily rewards (`!daily`), and leaderboards.
- **📺 Anime & Manga:** Search AniList & MyAnimeList, daily airing schedules, anime scene finder from screenshots (`!whatanime`), and random anime artwork.
- **🌐 Multi-Server Architecture:** Runs the **WhatsApp Bot**, **Local REST API (Port 3000)**, and **Python Server (Port 5000)** simultaneously from a single entry point (`index.js`).
- **🖥️ Bizenn Web Dashboard:** Manage the VPS bot service, prefix, and owner-only mode from [app.bijenn.workers.dev](https://app.bijenn.workers.dev).

**WEBSITE IS STILL IN BETA VERSION!**

---

## 🗂️ Project Structure

```text
Wabot/
├── commands/              # 280+ modular bot command files
├── lib/                   # Database helpers, game engine, & moderation hooks
├── deploy/                 # systemd units and restricted sudo policies
├── integrasi bidzen/
│   ├── server.py          # Local Python HTTP server (Port 5000)
│   ├── image.jpg          # Repository banner asset
│   └── README_ID.md       # Indonesian documentation
├── api.js                 # Local REST API & static web server (Port 3000)
├── control-api.js         # Authenticated local API for dashboard controls (Port 3100)
├── animeimg.js            # Multi-source random anime image fetcher
├── bot.js                 # Core Baileys connection & message handler
├── index.js               # Main entry point (Bot + API + Python Server)
├── .env.example           # Environment configuration template
└── package.json           # Project dependencies
```

---

## 🖥️ Bizenn Web Dashboard
**WEBSITE IS STILL IN BETA VERSION!**

The public [Bizenn website](https://app.bijenn.workers.dev) provides a login-protected
dashboard. Each website account can pair one personal WhatsApp number using the QR
code or pairing code, edit its bot prefix and owner-only mode, and start, stop, restart,
or disconnect its own session. The VPS supports up to two active WhatsApp sessions and
the website is limited to two accounts with one active browser device per account.
WhatsApp conversations still happen in WhatsApp; the website is the control panel.

The control API binds to localhost and must be exposed through an HTTPS reverse proxy.
Each dashboard request is authorized against its Supabase account/device and a private
server-only bearer token. Configure systemd and GitHub Actions auto-deploy by following
[`integrasi bidzen/SETUP_CONTROL_ID.md`](./integrasi%20bidzen/SETUP_CONTROL_ID.md).
Pushes to `main` deploy Wabot and restart its active WhatsApp sessions after the
required GitHub Actions secrets are configured. The website UI deploys separately from
the Website-botwa repository.

---

## 📦 Installation

Choose the setup instructions matching your operating system or server environment:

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

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install yt-dlp
pip3 install yt-dlp --break-system-packages

git clone https://github.com/Dzenarchv2/Wabot.git
cd Wabot
npm install

cp .env.example .env
nano .env
```

### 🪟 3. Windows (PC / Laptop / Windows VPS — PowerShell)
Run **PowerShell** as Administrator to install the prerequisites, then clone and configure the bot:
```powershell
# Install Node.js LTS, Python, Git, and FFmpeg via winget
winget install -e --id OpenJS.NodeJS.LTS
winget install -e --id Python.Python.3.12
winget install -e --id Git.Git
winget install -e --id Gyan.FFmpeg

# Restart PowerShell so PATH updates take effect, then run:
pip install yt-dlp
git clone https://github.com/Dzenarchv2/Wabot.git
Set-Location Wabot
npm install

Copy-Item .env.example .env
notepad .env
```

> **Note:** Inside `.env`, fill in your `GROQ_API_KEY`, `OWNER_NUMBER`, `PAIRING_NUMBER`, `BOT_PREFIX=!`, and `PORT=3000`.

---

## 🚀 Running the Bot

For the Bizenn dashboard integration (VPS controls, systemd setup, and GitHub
auto-deployment), see [`integrasi bidzen/SETUP_CONTROL_ID.md`](./integrasi%20bidzen/SETUP_CONTROL_ID.md).

### Termux & Linux (Bash)
```bash
npm start
```
*(Optional for Linux VPS — keep running in the background using PM2:)*
```bash
sudo npm install -g pm2
pm2 start index.js --name wabot
pm2 save
```

### Windows (PowerShell)
```powershell
npm start
```

- **Login via Pairing Code:** Enter the 8-digit code shown in the terminal into **WhatsApp > Linked Devices > Link a Device > Link with phone number instead**.

---

## 💡 Example Commands

| Command | Description |
| :--- | :--- |
| `!menu` / `!menu tools` | Show all commands or filter by category |
| `!help <command>` | View usage guide and examples |
| `!ai <prompt>` | Ask AI assistant |
| `!sticker` | Convert image/video to WhatsApp sticker |
| Reply to a video with `!sa` | Extract its sound and send it as a WhatsApp voice note |
| `!ig` / `!tt` / `!yt` | Download videos from Instagram, TikTok, or YouTube |
| `!tebakbendera` | Start flag guessing mini-game |

---

## ⚠️ Security Notice

Never upload `auth_info/`, `.env`, `data.json`, or `database.json` to a public repository. Keep them listed inside `.gitignore`.

---

## 🐳 Docker (Opsional)

Jalankan Wabot dengan Docker:

```bash
docker compose up -d
```

File `Dockerfile` dan `docker-compose.yml` sudah tersedia di root repository.

---

## 🖥️ Setup VPS Otomatis (Ubuntu/Debian)

```bash
bash deploy/scripts/setup-vps.sh
```

Script akan menginstal Node.js, dependency sistem, clone repo, dan mengatur systemd service secara otomatis.

---

## 🌐 Endpoint API

| Endpoint | Method | Deskripsi |
|----------|--------|-----------|
| `/api/ping` | GET | Cek apakah API hidup |
| `/api/health` | GET | Health check detail |
| `/api/anime/random` | GET | Gambar anime acak |
| `/api/anime/search?q=nama` | GET | Cari anime via AniList |

---

<!-- sociabuzz:bottom -->
## ☕ For Coffee

**For coffee = [sociabuzz.com/zenm_](https://sociabuzz.com/zenm_)**

If Wabot is useful to you, treat me to a coffee to keep it maintained.

<!-- /sociabuzz:bottom -->

## 📄 License

Licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
