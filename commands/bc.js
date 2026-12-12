module.exports = {
    name: 'bc',
    execute: async (sock, msg, args, text) => {
        const jid = msg.key.remoteJid;
        if (!msg.isOwner) return await sock.sendMessage(jid, { text: '❌ Khusus owner!' }, { quoted: msg });
        const teks = text.slice(4).trim();
        if (!teks) return await sock.sendMessage(jid, { text: '❌ Contoh: .bc Halo semua' }, { quoted: msg });

        const groups = await sock.groupFetchAllParticipating();
        const ids = Object.keys(groups);
        let sent = 0;
        for (const id of ids) {
            try {
                await sock.sendMessage(id, { text: `📢 *BROADCAST*\n\n${teks}` });
                sent++;
            } catch (e) { console.error('BC gagal ke', id, e.message); }
            await new Promise(r => setTimeout(r, 2000)); // jeda biar nggak kena spam
        }
        await sock.sendMessage(jid, { text: `✅ Terkirim ke ${sent}/${ids.length} grup.` }, { quoted: msg });
    }
};
