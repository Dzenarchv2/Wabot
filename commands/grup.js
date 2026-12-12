module.exports = {
    name: 'grup',
    aliases: ['tagall','kick','promote','demote'],
    execute: async (sock, msg, args, text) => {
        const remoteJid = msg.key.remoteJid;
        if (!remoteJid.endsWith('@g.us')) return await sock.sendMessage(remoteJid, { text: '❌ Khusus grup!' }, { quoted: msg });

        const cmd = text.slice(1).split(' ')[0].toLowerCase();
        const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid;

        if (cmd === 'tagall') {
            const metadata = await sock.groupMetadata(remoteJid);
            let teks = `📢 *PENGUMUMAN*\n\n${text.slice(7).trim() || 'Halo semua'}\n\n`;
            let mentions = [];
            metadata.participants.forEach(p => {
                teks += `• @${p.id.split('@')[0]}\n`;
                mentions.push(p.id);
            });
            await sock.sendMessage(remoteJid, { text: teks, mentions });
        } 
        else if (['kick', 'promote', 'demote'].includes(cmd)) {
            if (!mentioned) return await sock.sendMessage(remoteJid, { text: `Tag orangnya! Contoh: .${cmd} @user` }, { quoted: msg });
            try {
                if (cmd === 'kick') await sock.groupParticipantsUpdate(remoteJid, mentioned, 'remove');
                if (cmd === 'promote') await sock.groupParticipantsUpdate(remoteJid, mentioned, 'promote');
                if (cmd === 'demote') await sock.groupParticipantsUpdate(remoteJid, mentioned, 'demote');
                await sock.sendMessage(remoteJid, { text: `✅ Berhasil melakukan .${cmd}` }, { quoted: msg });
            } catch (e) {
                await sock.sendMessage(remoteJid, { text: '❌ Gagal! Pastikan bot adalah admin.' }, { quoted: msg });
            }
        }
    }
};
