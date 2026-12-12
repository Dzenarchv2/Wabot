const { translate } = require('@vitalets/google-translate-api');

module.exports = {
    name: 'translate',
    execute: async (sock, msg, args, text) => {
        const teks = text.slice(11).trim();
        if (!teks) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Contoh: .translate Hello, how are you?' }, { quoted: msg });

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Menerjemahkan...' }, { quoted: msg });
            const res = await translate(teks, { to: 'id' }); // 'id' artinya Indonesia
            
            await sock.sendMessage(msg.key.remoteJid, { text: `📝 *Translate*\n\n*Asli:* ${teks}\n*Hasil:* ${res.text}` }, { quoted: msg });
        } catch (error) {
            console.error(error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal menerjemahkan teks.' }, { quoted: msg });
        }
    }
};
