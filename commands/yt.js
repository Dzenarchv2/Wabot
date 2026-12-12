const { ytdown } = require('@neelegirly/downloader');

module.exports = {
    name: 'yt',
    execute: async (sock, msg, args, text) => {
        const url = text.slice(4).trim();
        if (!url) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Kirim link YouTube! Contoh: .yt https://youtu.be/...' }, { quoted: msg });

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Sedang mengunduh video YouTube...' }, { quoted: msg });
            const data = await ytdown(url);
            await sock.sendMessage(msg.key.remoteJid, { video: { url: data.video }, caption: '✅ Berhasil diunduh!' }, { quoted: msg });
        } catch (error) {
            console.error('Error YouTube:', error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal mengunduh video YouTube.' }, { quoted: msg });
        }
    }
};
