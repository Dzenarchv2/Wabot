const { smeme } = require('@ienznotfound/smeme-canvas');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'smeme',
    execute: async (sock, msg, args, text) => {
        const isImage = msg.message.imageMessage;
        if (!isImage) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Reply gambar dengan caption .smeme Teks Atas | Teks Bawah' }, { quoted: msg });

        const argsText = text.slice(7).split('|');
        const topText = argsText[0]?.trim() || '';
        const bottomText = argsText[1]?.trim() || '';
        if (!topText && !bottomText) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Format: .smeme Teks Atas | Teks Bawah' }, { quoted: msg });

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Membuat stiker meme...' }, { quoted: msg });
            const buffer = await sock.downloadMedia(msg);

            const memeBuffer = await new smeme(buffer).addTextTop(topText).addTextBottom(bottomText).generate();

            const tempInput = path.join(os.tmpdir(), `smeme_in_${Date.now()}.png`);
            const tempOutput = path.join(os.tmpdir(), `smeme_out_${Date.now()}.webp`);
            fs.writeFileSync(tempInput, memeBuffer);

            execSync(`ffmpeg -i "${tempInput}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0" -c:v libwebp -preset default -loop 0 -t 5 "${tempOutput}"`);

            const stickerBuffer = fs.readFileSync(tempOutput);
            await sock.sendMessage(msg.key.remoteJid, { sticker: stickerBuffer }, { quoted: msg });

            fs.unlinkSync(tempInput);
            fs.unlinkSync(tempOutput);
        } catch (error) {
            console.error('Error Smeme:', error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal membuat stiker meme.' }, { quoted: msg });
        }
    }
};
