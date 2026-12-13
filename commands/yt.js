const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'yt',
    execute: async (sock, msg, args, text) => {
        const url = text.slice(4).trim();
        if (!url) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Kirim link YouTube! Contoh: .yt https://youtu.be/...' }, { quoted: msg });

        const out = path.join(os.tmpdir(), `yt_${Date.now()}.mp4`);
        await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Sedang mengunduh video...' }, { quoted: msg });

        execFile('yt-dlp', ['-f', 'mp4[filesize<50M]/best[ext=mp4]/best', '-o', out, url], async (err) => {
            try {
                if (err || !fs.existsSync(out)) throw err || new Error('File gagal dibuat');
                await sock.sendMessage(msg.key.remoteJid, { video: fs.readFileSync(out), caption: '✅ Berhasil diunduh!' }, { quoted: msg });
            } catch (error) {
                console.error('Error YouTube:', error);
                await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal mengunduh video.' }, { quoted: msg });
            } finally {
                if (fs.existsSync(out)) fs.unlinkSync(out);
            }
        });
    }
};
