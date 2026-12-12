module.exports = {
    name: 'fun',
    aliases: ['truth','dare','quote','ship'],
    execute: async (sock, msg, args, text) => {
        const cmd = text.slice(1).split(' ')[0].toLowerCase();
        const remoteJid = msg.key.remoteJid;

        const truths = ["Apa rahasia terbesar yang belum pernah kamu ceritakan?", "Siapa orang yang paling kamu benci di grup ini?", "Pernah bohong ke ortu? Soal apa?"];
        const dares = ["Kirim pesan ke mantan kamu 'Kangen'.", "Voice note nyanyi lagu anak-anak.", "Ganti PP WA jadi foto paling jelek kamu selama 1 jam."];
        const quotes = ["Jangan pernah menyerah, karena istirahat itu penting.", "Ngoding itu 10% nulis kode, 90% bingung kenapa error.", "Cinta itu seperti bug, kadang datang tanpa diminta."];

        if (cmd === 'truth') {
            const res = truths[Math.floor(Math.random() * truths.length)];
            await sock.sendMessage(remoteJid, { text: `❓ *TRUTH*\n\n${res}` }, { quoted: msg });
        } else if (cmd === 'dare') {
            const res = dares[Math.floor(Math.random() * dares.length)];
            await sock.sendMessage(remoteJid, { text: `🔥 *DARE*\n\n${res}` }, { quoted: msg });
        } else if (cmd === 'quote') {
            const res = quotes[Math.floor(Math.random() * quotes.length)];
            await sock.sendMessage(remoteJid, { text: `💬 *QUOTE*\n\n"${res}"` }, { quoted: msg });
        } else if (cmd === 'ship') {
            const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid;
            if (!mentioned || mentioned.length < 1) return await sock.sendMessage(remoteJid, { text: 'Tag orangnya! Contoh: .ship @user' }, { quoted: msg });
            const user1 = msg.pushName || 'Kamu';
            const user2 = mentioned[0].split('@')[0];
            const persen = Math.floor(Math.random() * 100) + 1;
            await sock.sendMessage(remoteJid, { text: `💖 *SHIP*\n\n${user1} ❤️ ${user2}\n\nTingkat kecocokan: *${persen}%*` }, { quoted: msg });
        }
    }
};
