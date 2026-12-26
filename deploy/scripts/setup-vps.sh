#!/usr/bin/env bash
# deploy/scripts/setup-vps.sh - Setup Wabot di VPS (Ubuntu/Debian)
set -euo pipefail

echo "🚀 Memulai setup Wabot di VPS..."

# Update sistem
apt-get update && apt-get upgrade -y

# Install Node.js 18+ (via NodeSource)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs git python3 curl wget

# Install dependencies sistem untuk sharp, canvas, dll
apt-get install -y build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev

# Clone repository
if [ ! -d "/opt/wabot" ]; then
  git clone https://github.com/Dzenarchv2/Wabot.git /opt/wabot
else
  cd /opt/wabot && git pull origin main
fi

cd /opt/wabot

# Install npm dependencies
npm install

# Buat file .env dari contoh jika belum ada
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  Silakan edit /opt/wabot/.env dan isi GROQ_API_KEY serta OWNER_NUMBER"
fi

# Buat user untuk menjalankan bot (keamanan)
id wabot 2>/dev/null || useradd -m -s /bin/bash wabot
chown -R wabot:wabot /opt/wabot

# Setup systemd service
cat > /etc/systemd/system/wabot.service <<EOF
[Unit]
Description=Wabot WhatsApp Bot
After=network.target

[Service]
Type=simple
User=wabot
WorkingDirectory=/opt/wabot
EnvironmentFile=/opt/wabot/.env
ExecStart=/usr/bin/node index.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable wabot.service
systemctl start wabot.service

echo "✅ Setup selesai. Cek status: systemctl status wabot"
echo "📋 Lihat log: journalctl -u wabot -f"
