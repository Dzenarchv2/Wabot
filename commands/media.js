const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'media',
    aliases: ['toimg','tomp3','tovn','sa'],
    execute: async (sock, msg, args, text) => {
        const cmd = msg.command || text.trim().split(/\s+/)[0].replace(/^\W+/, '').toLowerCase();
        const remoteJid = msg.key.remoteJid;
        const context = msg.message.extendedTextMessage?.contextInfo;
        const quoted = context?.quotedMessage;
        const quotedVideo = Boolean(quoted?.videoMessage);
        const directVideo = Boolean(msg.message.videoMessage);

        if (cmd === 'sa' && !quotedVideo && !directVideo) {
            return await sock.sendMessage(remoteJid, {
                text: '❌ Reply video yang memiliki suara dengan command ini. Hasilnya dikirim sebagai voice note WhatsApp.',
            }, { quoted: msg });
        }
        if (!quoted && !(cmd === 'sa' && directVideo)) {
            return await sock.sendMessage(remoteJid, { text: '❌ Reply media (stiker/video/audio) dengan command ini!' }, { quoted: msg });
        }

        let tempDir;
        try {
            await sock.sendMessage(remoteJid, { text: '⏳ Sedang memproses...' }, { quoted: msg });
            const target = quoted
                ? { key: { remoteJid, id: context.stanzaId, participant: context.participant }, message: quoted }
                : msg;
            const buffer = await sock.downloadMedia(target);
            if (!buffer?.length) throw new Error('Media kosong atau tidak bisa diunduh.');

            tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wabot-media-'));
            const tempIn = path.join(tempDir, 'input');
            const tempOut = path.join(tempDir, 'output');
            fs.writeFileSync(tempIn, buffer);

            if (cmd === 'toimg' && quoted?.stickerMessage) {
                execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', tempIn, `${tempOut}.png`]);
                await sock.sendMessage(remoteJid, { image: fs.readFileSync(`${tempOut}.png`), caption: '✅ Stiker jadi gambar!' }, { quoted: msg });
            } 
            else if (cmd === 'tomp3') {
                execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', tempIn, '-vn', '-b:a', '128k', '-ar', '44100', `${tempOut}.mp3`]);
                await sock.sendMessage(remoteJid, { audio: fs.readFileSync(`${tempOut}.mp3`), mimetype: 'audio/mp4' }, { quoted: msg });
            } 
            else if (cmd === 'tovn' || cmd === 'sa') {
                execFileSync('ffmpeg', [
                    '-nostdin', '-hide_banner', '-loglevel', 'error', '-y',
                    '-i', tempIn, '-map', '0:a:0', '-vn',
                    '-c:a', 'libopus', '-b:a', '64k', '-ar', '48000', '-ac', '1',
                    `${tempOut}.ogg`,
                ]);
                await sock.sendMessage(remoteJid, { audio: fs.readFileSync(`${tempOut}.ogg`), mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: msg });
            }
        } catch (e) {
            console.error(`Gagal menjalankan .${cmd}:`, e.message);
            const errorText = cmd === 'sa'
                ? '❌ Tidak bisa mengambil suara dari video. Pastikan videonya memiliki audio dan coba lagi.'
                : '❌ Gagal convert. Pastikan reply media yang benar.';
            await sock.sendMessage(remoteJid, { text: errorText }, { quoted: msg });
        } finally {
            if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
        }
    }
};
