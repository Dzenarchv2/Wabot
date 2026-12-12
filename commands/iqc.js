const { generateIQC } = require('iqc-canvas');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'iqc',
    execute: async (sock, msg, args, text) => {
        const quoteText = text.slice(4).trim();
        if (!quoteText) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Reply pesan dengan .iqc Teks balasanmu' }, { quoted: msg });

        // Ambil pesan yang di-reply (jika ada)
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        let replyBlock = undefined;

        if (quoted) {
            const quotedSender = msg.message.extendedTextMessage.contextInfo.participant;
            const quotedText = quoted.conversation || quoted.extendedTextMessage?.text || '[Media]';
            replyBlock = { sender: quotedSender.split('@')[0], text: quotedText };
        }

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Membuat stiker IQC...' }, { quoted: msg });

            const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
            const result = await generateIQC(quoteText, time, {
                reply: replyBlock, // Reply block ala iPhone
                showPlusBtn: true,
                reactionEmojis: ['', '❤️', '', '', '', '', ''] // Reaction bar
            });

            if (!result.success) throw new Error('Gagal generate IQC');

            const tempInput = path.join(os.tmpdir(), `iqc_in_${Date.now()}.png`);
            const tempOutput = path.join(os.tmpdir(), `iqc_out_${Date.now()}.webp`);
            fs.writeFileSync(tempInput, result.image);

            execSync(`ffmpeg -i "${tempInput}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0" -c:v libwebp -preset default -loop 0 -t 5 "${tempOutput}"`);

            const stickerBuffer = fs.readFileSync(tempOutput);
            await sock.sendMessage(msg.key.remoteJid, { sticker: stickerBuffer }, { quoted: msg });

            fs.unlinkSync(tempInput);
            fs.unlinkSync(tempOutput);
        } catch (error) {
            console.error('Error IQC:', error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal membuat stiker IQC.' }, { quoted: msg });
        }
    }
};
