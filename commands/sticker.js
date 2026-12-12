const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'sticker',
    execute: async (sock, msg, args, text) => {
        const ctx = msg.message.extendedTextMessage?.contextInfo;
        const q = ctx?.quotedMessage;
        let target = msg;
        if (!msg.message.imageMessage && !msg.message.videoMessage && q) {
            target = { key: { remoteJid: msg.key.remoteJid, id: ctx.stanzaId, participant: ctx.participant }, message: q };
        }
        const isImage = target.message.imageMessage;
        const isVideo = target.message.videoMessage;

        if (!isImage && !isVideo) {
            return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Kirim gambar/video dengan caption .sticker' }, { quoted: msg });
        }

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Sedang membuat stiker...' }, { quoted: msg });
            
            const buffer = await sock.downloadMedia(target);
            const tempInput = path.join(os.tmpdir(), `in_${Date.now()}`);
            const tempOutput = path.join(os.tmpdir(), `out_${Date.now()}.webp`);
            
            fs.writeFileSync(tempInput, buffer);

            execSync(`ffmpeg -i "${tempInput}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0" -c:v libwebp -preset default -loop 0 -t 5 "${tempOutput}"`);

            const stickerBuffer = fs.readFileSync(tempOutput);
            await sock.sendMessage(msg.key.remoteJid, { sticker: stickerBuffer }, { quoted: msg });

            fs.unlinkSync(tempInput);
            fs.unlinkSync(tempOutput);
        } catch (error) {
            console.log(error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal bikin stiker.' }, { quoted: msg });
        }
    }
};
