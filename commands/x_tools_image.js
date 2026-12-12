const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { reply, mediaTarget } = require('../lib/util');

const clamp = (n, a, b) => Math.min(Math.max(n, a), b);

// Kirim/reply gambar (atau stiker) + command -> diproses ffmpeg
async function imageOp(sock, msg, name, build) {
    const target = mediaTarget(msg, ['imageMessage', 'stickerMessage']);
    if (!target) return reply(sock, msg, `❌ Kirim gambar dengan caption .${name}, atau reply gambarnya.`);
    const base = path.join(os.tmpdir(), `i_${Date.now()}`);
    try {
        const buffer = await sock.downloadMedia(target);
        fs.writeFileSync(`${base}.in`, buffer);
        const { filter, extra = [] } = build();
        const ff = ['-loglevel', 'error', '-y', '-i', `${base}.in`];
        if (filter) ff.push('-vf', filter);
        execFileSync('ffmpeg', [...ff, ...extra, '-frames:v', '1', `${base}.jpg`]);
        await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(`${base}.jpg`), caption: '✅ Selesai!' }, { quoted: msg });
    } catch (e) {
        console.error(`Error .${name}:`, e.message);
        await reply(sock, msg, '❌ Gagal memproses gambar.');
    } finally { for (const x of ['in', 'jpg']) fs.rmSync(`${base}.${x}`, { force: true }); }
}

const cmd = (name, aliases, build) => ({
    name, aliases, category: 'TOOLS',
    execute: async (sock, msg, args) => imageOp(sock, msg, name, () => build(args)),
});

module.exports = [
    cmd('blur', [], (a) => ({ filter: `gblur=sigma=${clamp(parseInt(a[0]) || 8, 1, 50)}` })),
    cmd('pixelate', [], (a) => { const n = clamp(parseInt(a[0]) || 12, 2, 64); return { filter: `scale=iw/${n}:ih/${n},scale=iw*${n}:ih*${n}:flags=neighbor` }; }),
    cmd('flip', [], (a) => ({ filter: /^v/i.test(a[0] || '') ? 'vflip' : 'hflip' })),
    cmd('rotate', [], (a) => {
        const d = parseInt(a[0]) || 90;
        return { filter: d === 180 ? 'hflip,vflip' : d === 270 ? 'transpose=2' : 'transpose=1' };
    }),
    cmd('resize', [], (a) => {
        const m = (a[0] || '').match(/^(\d+)(?:x(\d+))?$/i);
        if (!m) throw new Error('format');
        const w = clamp(parseInt(m[1]), 16, 4096), h = m[2] ? clamp(parseInt(m[2]), 16, 4096) : -2;
        return { filter: `scale=${w}:${h}` };
    }),
    cmd('crop', [], () => ({ filter: 'crop=min(iw\\,ih):min(iw\\,ih)' })),
    cmd('compress', [], (a) => {
        const q = clamp(parseInt(a[0]) || 30, 1, 100);
        return { extra: ['-q:v', String(Math.round(31 - q * 0.29))] };
    }),
    cmd('grayscale', ['bw'], () => ({ filter: 'hue=s=0' })),
    cmd('sepia', [], () => ({ filter: 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131' })),
    cmd('negate', [], () => ({ filter: 'negate' })),
    cmd('upscale', ['upscaler', 'hd'], () => ({ filter: 'scale=iw*2:ih*2:flags=lanczos,unsharp=5:5:0.8', extra: ['-q:v', '2'] })),
    cmd('jadiburik', [], () => ({ filter: 'scale=iw/6:ih/6,scale=iw*6:ih*6:flags=bilinear', extra: ['-q:v', '31'] })),
];
