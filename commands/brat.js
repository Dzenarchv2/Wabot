const { bexxGen } = require('bexxcanvas');

module.exports = {
    name: 'brat',
    execute: async (sock, msg, args, text) => {
        // Ambil teks setelah ".brat "
        const bratText = text.slice(6).trim();
        
        if (!bratText) {
            return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Kirim teksnya juga dong. Contoh: .brat Halo dunia' }, { quoted: msg });
        }

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Sedang membuat stiker brat...' }, { quoted: msg });
            
            // Generate stiker pakai bexxcanvas
            const stickerBuffer = await bexxGen(bratText, {
                theme: 'brat', // Tema default (bisa diganti 'brat_green', dll)
                FORMAT: 'webp',
                QUALITY: 85
            });

            await sock.sendMessage(msg.key.remoteJid, { sticker: stickerBuffer }, { quoted: msg });
        } catch (error) {
            console.log('Error Brat:', error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal membuat stiker brat.' }, { quoted: msg });
        }
    }
};
