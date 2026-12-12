const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'media',
    aliases: ['toimg','tomp3','tovn'],
    execute: async (sock, msg, args, text) => {
        const cmd = text.slice(1).split(' ')[0].toLowerCase();
        const remoteJid = msg.key.remoteJid;
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        
        if (!quoted) return await sock.sendMessage(remoteJid, { text: '❌ Reply media (stiker/video/audio) dengan command ini!' }, { quoted: msg });

        try {
            await sock.sendMessage(remoteJid, { text: '⏳ Sedang memproses...' }, { quoted: msg });
            const ctx = msg.message.extendedTextMessage.contextInfo;
            const quotedMsg = { key: { remoteJid, id: ctx.stanzaId, participant: ctx.participant }, message: quoted };
            const buffer = await sock.downloadMedia(quotedMsg);
            const tempIn = path.join(os.tmpdir(), `in_${Date.now()}`);
            const tempOut = path.join(os.tmpdir(), `out_${Date.now()}`);
            fs.writeFileSync(tempIn, buffer);

            if (cmd === 'toimg' && quoted.stickerMessage) {
                execSync(`ffmpeg -i "${tempIn}" "${tempOut}.png"`);
                await sock.sendMessage(remoteJid, { image: fs.readFileSync(`${tempOut}.png`), caption: '✅ Stiker jadi gambar!' }, { quoted: msg });
            } 
            else if (cmd === 'tomp3') {
                execSync(`ffmpeg -i "${tempIn}" -vn -ab 128k -ar 44100 "${tempOut}.mp3"`);
                await sock.sendMessage(remoteJid, { audio: fs.readFileSync(`${tempOut}.mp3`), mimetype: 'audio/mp4' }, { quoted: msg });
            } 
            else if (cmd === 'tovn') {
                execSync(`ffmpeg -i "${tempIn}" -c:a libopus -b:a 64k "${tempOut}.ogg"`);
                await sock.sendMessage(remoteJid, { audio: fs.readFileSync(`${tempOut}.ogg`), mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: msg });
            }

            fs.unlinkSync(tempIn);
            if (fs.existsSync(`${tempOut}.png`)) fs.unlinkSync(`${tempOut}.png`);
            if (fs.existsSync(`${tempOut}.mp3`)) fs.unlinkSync(`${tempOut}.mp3`);
            if (fs.existsSync(`${tempOut}.ogg`)) fs.unlinkSync(`${tempOut}.ogg`);
        } catch (e) {
            console.error(e);
            await sock.sendMessage(remoteJid, { text: '❌ Gagal convert. Pastikan reply media yang benar.' }, { quoted: msg });
        }
    }
};
