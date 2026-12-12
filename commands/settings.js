module.exports = {
    name: 'setwelcome',
    aliases: ['setgoodbye','resetwelcome','resetgoodbye'],
    execute: async (sock, msg, args, text) => {
        const remoteJid = msg.key.remoteJid;
        if (!remoteJid.endsWith('@g.us')) return await sock.sendMessage(remoteJid, { text: '❌ Khusus grup!' }, { quoted: msg });

        const cmd = text.slice(1).split(' ')[0].toLowerCase();
        const newText = text.slice(cmd.length + 2).trim();

        if (!newText) return await sock.sendMessage(remoteJid, { text: `❌ Contoh: .${cmd} Halo @user, selamat datang di @group!` }, { quoted: msg });

        // Ambil database dari bot.js (karena kita pakai module.exports, kita akses lewat global atau baca file ulang)
        const fs = require('fs');
        let db = {};
            try { db = JSON.parse(fs.readFileSync('./database.json', 'utf-8')); } catch (e) {}
        
        
        if (!db[remoteJid]) db[remoteJid] = {};
        
        if (cmd === 'setwelcome') {
            db[remoteJid].welcome = newText;
            await sock.sendMessage(remoteJid, { text: '✅ Teks Welcome berhasil diatur!' }, { quoted: msg });
        } else if (cmd === 'setgoodbye') {
            db[remoteJid].goodbye = newText;
            await sock.sendMessage(remoteJid, { text: '✅ Teks Goodbye berhasil diatur!' }, { quoted: msg });
        } else if (cmd === 'resetwelcome') {
            delete db[remoteJid].welcome;
            await sock.sendMessage(remoteJid, { text: '✅ Teks Welcome direset ke default.' }, { quoted: msg });
        } else if (cmd === 'resetgoodbye') {
            delete db[remoteJid].goodbye;
            await sock.sendMessage(remoteJid, { text: '✅ Teks Goodbye direset ke default.' }, { quoted: msg });
        }

        fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
    }
};
