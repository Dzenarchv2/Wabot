module.exports = {
    name: 'amsend',
    execute: async (sock, msg, args, text) => {
        const remoteJid = msg.key.remoteJid;
        const ownerNumber = "62************"; // GANTI NOMOR LU
        if (msg.key.remoteJid.split('@')[0] !== ownerNumber) return; 

        const cmd = text.slice(1).split(' ')[0].toLowerCase();
        const fullArgs = text.slice(cmd.length + 2).trim();

        if (cmd === 'amsend') {
            if (!fullArgs || !fullArgs.includes('@')) return await sock.sendMessage(remoteJid, { text: '❌ Format: .amsend emailkamu@gmail.com' }, { quoted: msg });
            try {
                await sock.sendMessage(remoteJid, { text: '⏳ Mengirim link login ke email...' }, { quoted: msg });
                const res = await fetch(`https://api.sansekai.my.id/api/alight-motion/send-link?email=${encodeURIComponent(fullArgs)}`);
                const data = await res.json();
                if (data.ok || data.status) {
                    await sock.sendMessage(remoteJid, { text: `✅ Link berhasil dikirim ke *${fullArgs}*!\n\nCek Inbox/Spam email lu, copy link panjangnya, lalu ketik:\n.amverify ${fullArgs} <paste_link_disini>` }, { quoted: msg });
                } else {
                    await sock.sendMessage(remoteJid, { text: '❌ Gagal mengirim link. Pastikan email valid.' }, { quoted: msg });
                }
            } catch (e) {
                console.error(e);
                await sock.sendMessage(remoteJid, { text: '❌ Server API sedang error.' }, { quoted: msg });
            }
        }

        if (cmd === 'amverify') {
            const splitArgs = fullArgs.split(' ');
            if (splitArgs.length < 2) return await sock.sendMessage(remoteJid, { text: '❌ Format: .amverify emailkamu@gmail.com <link_dari_email>' }, { quoted: msg });
            const email = splitArgs[0];
            const link = splitArgs.slice(1).join(' ');
            try {
                await sock.sendMessage(remoteJid, { text: '⏳ Memverifikasi link premium...' }, { quoted: msg });
                const res = await fetch(`https://api.sansekai.my.id/api/alight-motion/verify-premium?email=${encodeURIComponent(email)}&link=${encodeURIComponent(link)}`);
                const data = await res.json();
                if (data.ok || data.status) {
                    await sock.sendMessage(remoteJid, { text: `👑 *BERHASIL!*\n\nAkun Alight Motion *${email}* sekarang udah jadi PREMIUM. Silakan buka aplikasinya!` }, { quoted: msg });
                } else {
                    await sock.sendMessage(remoteJid, { text: `❌ Gagal verifikasi!\n\nPenyebab: Link sudah expired atau sudah pernah dipakai. Silakan ketik .amsend lagi untuk minta link baru.` }, { quoted: msg });
                }
            } catch (e) {
                console.error(e);
                await sock.sendMessage(remoteJid, { text: '❌ Server API sedang error.' }, { quoted: msg });
            }
        }
    }
};
