module.exports = {
    name: 'search',
    aliases: ['cuaca','wiki'],
    execute: async (sock, msg, args, text) => {
        const cmd = text.slice(1).split(' ')[0].toLowerCase();
        const query = text.slice(cmd.length + 2).trim();
        const remoteJid = msg.key.remoteJid;

        if (!query) return await sock.sendMessage(remoteJid, { text: `❌ Masukkan kata kunci! Contoh: .${cmd} Jakarta` }, { quoted: msg });

        try {
            if (cmd === 'cuaca') {
                const res = await fetch(`https://wttr.in/${encodeURIComponent(query)}?format=j1`);
                const data = await res.json();
                const curr = data.current_condition[0];
                await sock.sendMessage(remoteJid, { text: `🌤️ *CUACA ${query.toUpperCase()}*\n\nSuhu: ${curr.temp_C}°C\nKondisi: ${curr.weatherDesc[0].value}\nKelembapan: ${curr.humidity}%` }, { quoted: msg });
            } 
            else if (cmd === 'wiki') {
                const res = await fetch(`https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
                const data = await res.json();
                if (data.extract) {
                    await sock.sendMessage(remoteJid, { text: `📖 *WIKIPEDIA*\n\n${data.extract}` }, { quoted: msg });
                } else {
                    await sock.sendMessage(remoteJid, { text: '❌ Artikel tidak ditemukan.' }, { quoted: msg });
                }
            }
        } catch (e) {
            console.error(e);
            await sock.sendMessage(remoteJid, { text: '❌ Gagal mengambil data dari server.' }, { quoted: msg });
        }
    }
};
