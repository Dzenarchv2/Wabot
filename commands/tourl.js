const FormData = require('form-data');

module.exports = {
    name: 'tourl',
    execute: async (sock, msg, args, text) => {
        const remoteJid = msg.key.remoteJid;
        const isMedia = msg.message.imageMessage || msg.message.videoMessage || msg.message.documentMessage;

        if (!isMedia) return await sock.sendMessage(remoteJid, { text: '❌ Kirim gambar/video dengan caption .tourl' }, { quoted: msg });

        try {
            await sock.sendMessage(remoteJid, { text: '⏳ Sedang mengunggah ke server...' }, { quoted: msg });
            const buffer = await sock.downloadMedia(msg);
            
            const form = new FormData();
            form.append('reqtype', 'fileupload');
            form.append('fileToUpload', buffer, { filename: `file_${Date.now()}.jpg` });

            const res = await fetch('https://catbox.moe/user/api.php', {
                method: 'POST',
                body: form,
                headers: form.getHeaders()
            });
            const url = await res.text();
            
            if(url.startsWith('http')) {
                await sock.sendMessage(remoteJid, { text: `✅ *Berhasil Upload!*\n\nLink: ${url}` }, { quoted: msg });
            } else {
                throw new Error('Upload gagal');
            }
        } catch (e) {
            console.error(e);
            await sock.sendMessage(remoteJid, { text: '❌ Gagal upload ke server.' }, { quoted: msg });
        }
    }
};
