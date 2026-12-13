<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:10b981,100:059669&height=200&section=header&text=WABOT&fontSize=70&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Multi-Device%20WhatsApp%20Bot%20%E2%80%A2%20Termux%20%26%20Linux%20Compatible&descAlignY=60&descSize=18" alt="WABOT Banner" width="100%" />

<h3>A Node.js-based Multi-Device WhatsApp Bot powered by @whiskeysockets/baileys</h3>

<p>
  <a href="./README.md"><img src="https://img.shields.io/badge/Language-English-059669?style=for-the-badge" alt="English"></a>
  <a href="./README_ID.md"><img src="https://img.shields.io/badge/Bahasa-Indonesia-1f2937?style=for-the-badge" alt="Bahasa Indonesia"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Baileys-Multi--Device-25D366?style=flat-square&logo=whatsapp&logoColor=white" alt="Baileys" />
  <img src="https://img.shields.io/badge/Termux-Compatible-000000?style=flat-square&logo=gnubash&logoColor=white" alt="Termux" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
</p>

</div>

---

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
git clone https://github.com/Dzenarchv2/Wabot.git
cd Wabot
```

### 3. Install Node.js Libraries
```bash
npm install
```

### 4. Configure Environment (`.env`)
Copy `.env.example` to `.env` and edit the configuration:
```bash
cp .env.example .env
nano .env
```

Fill in the variables with your own details:
```env
GROQ_API_KEY=your_api_key_from_console.groq.com
OWNER_NUMBER=628xxxxxxxxxx
PAIRING_NUMBER=628xxxxxxxxxx
PREFIX=.
PORT=3000
ALLOWED_ORIGIN=*
```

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

```text
Wabot/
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

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for full terms and conditions.
