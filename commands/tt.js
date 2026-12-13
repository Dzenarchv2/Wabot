module.exports = {
    name: 'tt',
    execute: async (sock, msg, args, text) => {
        const url = text.slice(4).trim();
        if (!url) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Kirim link TikTok! Contoh: .tt https://vm.tiktok.com/...' }, { quoted: msg });

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Sedang mengunduh video TikTok...' }, { quoted: msg });
            const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`);
            const json = await res.json();
            if (!json.data?.play) throw new Error('Video tidak ditemukan');
            await sock.sendMessage(msg.key.remoteJid, { video: { url: json.data.play }, caption: `✅ ${json.data.title || 'Berhasil diunduh!'}` }, { quoted: msg });
        } catch (error) {
            console.error('Error TikTok:', error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal mengunduh video TikTok.' }, { quoted: msg });
        }
    }
};
