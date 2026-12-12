const { generateIQC } = require('iqc-canvas');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'qc',
    execute: async (sock, msg, args, text) => {
        const quoteText = text.slice(3).trim();
        if (!quoteText) return await sock.sendMessage(msg.key.remoteJid, { text: '❌ Kirim teks! Contoh: .qc Halo dunia' }, { quoted: msg });

        try {
            await sock.sendMessage(msg.key.remoteJid, { text: '⏳ Membuat stiker quote...' }, { quoted: msg });

            const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
            const result = await generateIQC(quoteText, time, {
                showPlusBtn: false, // Sembunyikan tombol + biar simple
                reactionEmojis: [] // Tanpa reaction bar
            });

            if (!result.success) throw new Error('Gagal generate QC');

            const tempInput = path.join(os.tmpdir(), `qc_in_${Date.now()}.png`);
            const tempOutput = path.join(os.tmpdir(), `qc_out_${Date.now()}.webp`);
            fs.writeFileSync(tempInput, result.image);

            execSync(`ffmpeg -i "${tempInput}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0" -c:v libwebp -preset default -loop 0 -t 5 "${tempOutput}"`);

            const stickerBuffer = fs.readFileSync(tempOutput);
            await sock.sendMessage(msg.key.remoteJid, { sticker: stickerBuffer }, { quoted: msg });

            fs.unlinkSync(tempInput);
            fs.unlinkSync(tempOutput);
        } catch (error) {
            console.error('Error QC:', error);
            await sock.sendMessage(msg.key.remoteJid, { text: '❌ Gagal membuat stiker quote.' }, { quoted: msg });
        }
    }
};
