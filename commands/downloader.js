const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const dlCmd = (name, aliases, label) => ({
    name,
    aliases,
    category: 'DOWNLOADER',
    execute: async (sock, msg, args) => {
        const url = args[0];
        if (!url || !url.startsWith('http')) {
            return sock.sendMessage(msg.key.remoteJid, { text: `❌ Kirim link ${label}!\nContoh: .${name} https://...` }, { quoted: msg });
        }

        const out = path.join(os.tmpdir(), `dl_${name}_${Date.now()}.mp4`);
        await sock.sendMessage(msg.key.remoteJid, { text: `⏳ Sedang mengunduh dari ${label}...` }, { quoted: msg });

        execFile('yt-dlp', ['-f', 'mp4[filesize<50M]/best[ext=mp4]/best', '--no-playlist', '-o', out, url], async (err) => {
            try {
                if (err || !fs.existsSync(out)) throw err || new Error('Gagal mengunduh');
                await sock.sendMessage(msg.key.remoteJid, {
                    video: fs.readFileSync(out),
                    caption: `✅ Berhasil diunduh dari ${label}!`
                }, { quoted: msg });
            } catch (e) {
                console.error(`Error ${name}:`, e.message);
                await sock.sendMessage(msg.key.remoteJid, { text: `❌ Gagal mengunduh dari ${label}. Pastikan link valid & akun tidak privat.` }, { quoted: msg });
            } finally {
                if (fs.existsSync(out)) fs.unlinkSync(out);
            }
        });
    }
});

module.exports = [
    dlCmd('ig', ['instagram', 'reels'], 'Instagram'),
    dlCmd('fb', ['facebook', 'fbdl'], 'Facebook'),
    dlCmd('tw', ['twitter', 'x'], 'Twitter / X'),
    dlCmd('pin', ['pinterest'], 'Pinterest'),
    dlCmd('dl', ['sosmed', 'download'], 'Sosial Media')
];
