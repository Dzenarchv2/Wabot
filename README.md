# Wabot v2.0.0

Multi-feature WhatsApp Bot built with [@whiskeysockets/baileys](https://github.com/WhiskeySockets/Baileys). Compatible with **Termux** and **VPS Linux**. Includes AI chat, sticker maker, media downloader, mini-games, group security, and a built-in Anime REST API.

## Fitur

- 🤖 Multi-device WhatsApp bot (Baileys)
- 💬 AI chat (Groq + Google Gemini)
- 🖼️ Sticker maker, image tools, canvas
- 📥 Media downloader (YouTube, TikTok, Instagram, dll)
- 🎮 Mini-games & RPG economy
- 👥 Group management (welcome/goodbye, antilink, badword, mute)
- 🌐 REST API (anime search, random anime, health check)
- 📊 Web control panel (multi-user session, pairing, settings)
- 📱 Termux compatible
- 🐳 Docker & systemd support untuk VPS

## Struktur Proyek

```
wabot/
├── index.js          # Entry point (graceful shutdown, health check)
├── bot.js            # Logic bot WhatsApp (Baileys)
├── api.js            # REST API (anime, ping, static web)
├── control-api.js    # API kontrol multi-user sesi (systemd integration)
├── package.json      # Dependensi & skrip
├── .env.example      # Contoh variabel lingkungan
├── .gitignore        # File yang diabaikan git
├── commands/         # Perintah bot (folder)
├── lib/              # Library internal (data, games, hooks, util, web-settings)
├── integrasi bidzen/ # Integrasi server Python (opsional)
├── deploy/           # File deployment (systemd, setup script)
│   ├── scripts/
│   └── systemd/
├── Dockerfile        # Build image Docker
└── docker-compose.yml# Orkestrasi Docker
```

## Instalasi Lokal

### Via Termux (Android)

```bash
pkg install nodejs git python3
git clone https://github.com/Dzenarchv2/Wabot.git
cd Wabot
npm install
cp .env.example .env
# Edit .env dan isi GROQ_API_KEY, OWNER_NUMBER
npm start
```

### Via VPS (Ubuntu/Debian)

```bash
# Gunakan script setup otomatis
bash deploy/scripts/setup-vps.sh

# Atau manual
git clone https://github.com/Dzenarchv2/Wabot.git
cd Wabot
npm install
cp .env.example .env
nano .env  # isi GROQ_API_KEY dan OWNER_NUMBER
npm start
```

### Via Docker

```bash
docker compose up -d
```

## Variabel Lingkungan (`.env`)

| Variabel | Deskripsi | Contoh |
|----------|-----------|--------|
| `GROQ_API_KEY` | API key dari [console.groq.com](https://console.groq.com) | `gsk_...` |
| `OWNER_NUMBER` | Nomor owner WhatsApp (kode negara) | `628123456789` |
| `PORT` | Port API HTTP | `3000` |
| `HEALTH_PORT` | Port health check | `3001` |
| `ALLOWED_ORIGIN` | CORS origin untuk API | `*` atau `https://domainmu.com` |
| `WABOT_SKIP_BOT` | Set `1` untuk tidak menjalankan bot WhatsApp | `0` |
| `API_CACHE_TTL` | Waktu cache API (ms) | `60000` |
| `API_RATE_LIMIT_MAX` | Batas request per menit per IP | `60` |

## Endpoint API

| Endpoint | Method | Deskripsi |
|----------|--------|-----------|
| `/api/ping` | GET | Cek apakah API hidup |
| `/api/health` | GET | Health check detail |
| `/api/anime/random` | GET | Gambar anime acak |
| `/api/anime/search?q=nama` | GET | Cari anime via AniList |

## Deployment VPS (systemd)

```bash
sudo cp deploy/systemd/wabot.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now wabot
sudo journalctl -u wabot -f
```

Untuk multi-user session, gunakan template `wabot-user@.service`.

## Lisensi

[MIT](LICENSE)
