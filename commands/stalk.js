module.exports = {
    name: 'ghstalk',
    execute: async (sock, msg, args, text) => {
        const username = text.slice(9).trim();
        if (!username) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Contoh: .ghstalk torvalds' }, { quoted: msg });

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Mencari data...' }, { quoted: msg });
            const res = await fetch(`https://api.github.com/users/${username}`);
            const data = await res.json();

            if (data.message === 'Not Found') throw new Error('User tidak ditemukan');

            const caption = `👤 *GITHUB STALKER*\n\n` +
                            `*Nama:* ${data.name || '-'}\n` +
                            `*Username:* ${data.login}\n` +
                            `*Bio:* ${data.bio || '-'}\n` +
                            `*Repositori:* ${data.public_repos}\n` +
                            `*Followers:* ${data.followers}\n` +
                            `*Following:* ${data.following}\n\n` +
                            `*Link:* ${data.html_url}`;

            await sock.sendMessage(msg.key.remoteJid, { image: { url: data.avatar_url }, caption: caption }, { quoted: msg });
        } catch (error) {
            console.error(error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal mengambil data GitHub. Pastikan username benar.' }, { quoted: msg });
        }
    }
};
