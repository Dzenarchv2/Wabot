const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { reply, fetchBuffer, mediaTarget } = require('../lib/util');

function escDrawtext(s = '') {
  return String(s)
    .replace(/\\/g, '\\\\')
    .replace(/:/g, '\\:')
    .replace(/'/g, "\\'")
    .replace(/%/g, '\\%')
    .replace(/\n/g, ' ');
}

function wrapText(str, max = 34) {
  const words = str.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max) {
      if (cur) lines.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + ' ' + w : w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 6);
}

async function overlayImage(sock, msg, cmdName, fn) {
  const target = mediaTarget(msg, ['imageMessage', 'stickerMessage']);
  if (!target) return reply(sock, msg, `❌ Kirim gambar dengan caption .${cmdName}, atau reply gambarnya.`);
  const base = path.join(os.tmpdir(), `mk_${Date.now()}`);
  try {
    const buf = await sock.downloadMedia(target);
    fs.writeFileSync(`${base}.in`, buf);
    await fn(base);
    fs.rmSync(`${base}.in`, { force: true });
  } catch (e) {
    console.error(`Error .${cmdName}:`, e.message);
    fs.rmSync(`${base}.in`, { force: true });
    await reply(sock, msg, `❌ Gagal membuat efek .${cmdName}.`);
  }
}

module.exports = [
  {
    name: 'carbon',
    aliases: ['codeimg'],
    category: 'MAKER',
    execute: async (sock, msg) => {
      const code = msg.q.trim() || msg.quotedText;
      if (!code) return reply(sock, msg, '❌ Contoh: .carbon console.log("Halo Termux!");');
      const out = path.join(os.tmpdir(), `carbon_${Date.now()}.png`);
      try {
        const lines = code.split('\n').slice(0, 14).map(l => escDrawtext(l.slice(0, 58)));
        const filters = [
          'drawbox=x=24:y=24:w=iw-48:h=ih-48:color=0x1e222a:t=fill',
          'drawbox=x=42:y=42:w=14:h=14:color=0xff5f56:t=fill',
          'drawbox=x=64:y=42:w=14:h=14:color=0xffbd2e:t=fill',
          'drawbox=x=86:y=42:w=14:h=14:color=0x27c93f:t=fill',
          ...lines.map((line, i) => `drawtext=text='${line}':fontcolor=0xa6e22e:fontsize=22:x=48:y=${85 + i * 30}`),
        ].join(',');
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x101318:s=900x540', '-vf', filters, '-frames:v', '1', out]);
        await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(out), caption: '💻 *Carbon Code*' }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal merender gambar kode.');
      } finally {
        fs.rmSync(out, { force: true });
      }
    },
  },
  {
    name: 'emojimix',
    aliases: ['emix'],
    category: 'MAKER',
    execute: async (sock, msg) => {
      const parts = msg.q.trim().split('+').map(s => s.trim()).filter(Boolean);
      if (parts.length < 2) return reply(sock, msg, '❌ Contoh: .emojimix 😭+🔥');
      const toHex = (e) => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
      const u1 = toHex(parts[0]);
      const u2 = toHex(parts[1]);
      const out = path.join(os.tmpdir(), `emix_${Date.now()}.webp`);
      try {
        const urls = [
          `https://emojik.vercel.app/s/${encodeURIComponent(parts[0])}_${encodeURIComponent(parts[1])}?size=512`,
          `https://www.gstatic.com/android/keyboard/emojikitchen/20201001/u${u1}/u${u1}_u${u2}.png`,
        ];
        let png = null;
        for (const u of urls) {
          try { png = await fetchBuffer(u, { timeout: 10000 }); if (png?.length > 500) break; } catch (_) {}
        }
        if (!png || png.length <= 500) return reply(sock, msg, '❌ Kombinasi emoji tersebut belum tersedia.');
        fs.writeFileSync(`${out}.png`, png);
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${out}.png`, '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0', '-c:v', 'libwebp', '-loop', '0', out]);
        await sock.sendMessage(msg.key.remoteJid, { sticker: fs.readFileSync(out) }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal menggabungkan emoji.');
      } finally {
        fs.rmSync(`${out}.png`, { force: true });
        fs.rmSync(out, { force: true });
      }
    },
  },
  {
    name: 'quotemaker',
    aliases: ['qmaker'],
    category: 'MAKER',
    execute: async (sock, msg) => {
      const [quoteRaw, authorRaw] = msg.q.split('|');
      const quote = (quoteRaw || '').trim();
      const author = (authorRaw || msg.pushName || 'Anonim').trim();
      if (!quote) return reply(sock, msg, '❌ Contoh: .quotemaker Tetap ngoding walau error | Dzenarchv2');
      const out = path.join(os.tmpdir(), `qm_${Date.now()}.png`);
      try {
        const lines = wrapText(quote, 32).map(escDrawtext);
        const vf = [
          'drawbox=x=40:y=40:w=iw-80:h=ih-80:color=0x161b22@0.92:t=fill',
          ...lines.map((l, i) => `drawtext=text='${l}':fontcolor=white:fontsize=30:x=(w-text_w)/2:y=${180 + i * 44}`),
          `drawtext=text='- ${escDrawtext(author)}':fontcolor=0x58a6ff:fontsize=24:x=(w-text_w)/2:y=${210 + lines.length * 44}`,
        ].join(',');
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x0d1117:s=800x600', '-vf', vf, '-frames:v', '1', out]);
        await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(out), caption: '✨ *Quote Maker*' }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal membuat gambar kutipan.');
      } finally {
        fs.rmSync(out, { force: true });
      }
    },
  },
  {
    name: 'wanted',
    category: 'MAKER',
    execute: async (sock, msg) => overlayImage(sock, msg, 'wanted', async (base) => {
      const vf = "scale=500:500:force_original_aspect_ratio=increase,crop=500:500,pad=640:820:70:170:color=0xd8c39e,drawbox=x=65:y=165:w=510:h=510:color=0x3b2818:t=5,drawtext=text='WANTED':fontcolor=0x3b2818:fontsize=68:x=(w-text_w)/2:y=55,drawtext=text='DEAD OR ALIVE':fontcolor=0x5c3d24:fontsize=30:x=(w-text_w)/2:y=705,drawtext=text='$ 100.000.000':fontcolor=0x8b0000:fontsize=34:x=(w-text_w)/2:y=750";
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.in`, '-vf', vf, '-frames:v', '1', `${base}.jpg`]);
      await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(`${base}.jpg`), caption: '🤠 *WANTED!*' }, { quoted: msg });
      fs.rmSync(`${base}.jpg`, { force: true });
    }),
  },
  {
    name: 'triggered',
    category: 'MAKER',
    execute: async (sock, msg) => overlayImage(sock, msg, 'triggered', async (base) => {
      const vf = "scale=512:512:force_original_aspect_ratio=increase,crop=512:512,colorbalance=rs=.35:gs=-.15:bs=-.15,drawbox=x=0:y=420:w=512:h=92:color=0xd00000@0.9:t=fill,drawtext=text='TRIGGERED':fontcolor=white:fontsize=54:x=(w-text_w)/2:y=440";
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.in`, '-vf', vf, '-c:v', 'libwebp', '-loop', '0', `${base}.webp`]);
      await sock.sendMessage(msg.key.remoteJid, { sticker: fs.readFileSync(`${base}.webp`) }, { quoted: msg });
      fs.rmSync(`${base}.webp`, { force: true });
    }),
  },
  {
    name: 'wasted',
    category: 'MAKER',
    execute: async (sock, msg) => overlayImage(sock, msg, 'wasted', async (base) => {
      const vf = "scale=640:640:force_original_aspect_ratio=increase,crop=640:640,hue=s=0,drawbox=x=0:y=250:w=640:h=140:color=black@0.72:t=fill,drawtext=text='WASTED':fontcolor=0xe63946:fontsize=76:x=(w-text_w)/2:y=282";
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.in`, '-vf', vf, '-frames:v', '1', `${base}.jpg`]);
      await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(`${base}.jpg`), caption: '💀 *Wasted*' }, { quoted: msg });
      fs.rmSync(`${base}.jpg`, { force: true });
    }),
  },
  {
    name: 'sertifikat',
    aliases: ['cert'],
    category: 'MAKER',
    execute: async (sock, msg) => {
      const [namaRaw, gelarRaw] = msg.q.split('|');
      const nama = (namaRaw || '').trim();
      const gelar = (gelarRaw || 'Member Terrajin di Grup').trim();
      if (!nama) return reply(sock, msg, '❌ Contoh: .sertifikat Budi | Juara 1 Rebahan Nasional');
      const out = path.join(os.tmpdir(), `cert_${Date.now()}.png`);
      try {
        const vf = [
          'drawbox=x=25:y=25:w=iw-50:h=ih-50:color=0xd4af37:t=8',
          'drawbox=x=42:y=42:w=iw-84:h=ih-84:color=0x1b263b:t=3',
          "drawtext=text='SERTIFIKAT PENGHARGAAN':fontcolor=0x1b263b:fontsize=44:x=(w-text_w)/2:y=95",
          "drawtext=text='Diberikan kepada\\:':fontcolor=0x415a77:fontsize=24:x=(w-text_w)/2:y=185",
          `drawtext=text='${escDrawtext(nama.toUpperCase())}':fontcolor=0xb8860b:fontsize=48:x=(w-text_w)/2:y=245`,
          `drawtext=text='${escDrawtext(gelar)}':fontcolor=0x1b263b:fontsize=28:x=(w-text_w)/2:y=340`,
          "drawtext=text='Disahkan oleh WABOT Official':fontcolor=0x415a77:fontsize=20:x=(w-text_w)/2:y=465",
        ].join(',');
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0xfdfbf7:s=960x600', '-vf', vf, '-frames:v', '1', out]);
        await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(out), caption: '🏆 *Sertifikat Resmi Jadi!*' }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal membuat sertifikat.');
      } finally {
        fs.rmSync(out, { force: true });
      }
    },
  },
  {
    name: 'fakechat',
    aliases: ['fchat'],
    category: 'MAKER',
    execute: async (sock, msg) => {
      const [namaRaw, pesanRaw] = msg.q.split('|');
      const nama = (namaRaw || '').trim();
      const pesan = (pesanRaw || '').trim();
      if (!nama || !pesan) return reply(sock, msg, '❌ Contoh: .fakechat Pak Presiden | Besok libur nasional ya');
      const out = path.join(os.tmpdir(), `fchat_${Date.now()}.webp`);
      try {
        const lines = wrapText(pesan, 28).map(escDrawtext);
        const jam = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        const boxH = 95 + lines.length * 34;
        const vf = [
          `drawbox=x=24:y=120:w=464:h=${boxH}:color=0x202c33:t=fill`,
          `drawtext=text='~ ${escDrawtext(nama)}':fontcolor=0x00a884:fontsize=24:x=44:y=136`,
          ...lines.map((l, i) => `drawtext=text='${l}':fontcolor=white:fontsize=26:x=44:y=${174 + i * 34}`),
          `drawtext=text='${escDrawtext(jam)}':fontcolor=0x8696a0:fontsize=18:x=415:y=${120 + boxH - 28}`,
        ].join(',');
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x0b141a:s=512x512', '-vf', vf, '-c:v', 'libwebp', '-loop', '0', out]);
        await sock.sendMessage(msg.key.remoteJid, { sticker: fs.readFileSync(out) }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal membuat stiker fake chat.');
      } finally {
        fs.rmSync(out, { force: true });
      }
    },
  },
  {
    name: 'ttp',
    category: 'MAKER',
    execute: async (sock, msg) => {
      const t = msg.q.trim();
      if (!t) return reply(sock, msg, '❌ Contoh: .ttp Halo Semua');
      const out = path.join(os.tmpdir(), `ttp_${Date.now()}.webp`);
      try {
        const lines = wrapText(t, 16).map(escDrawtext);
        const startY = Math.max(80, 256 - lines.length * 32);
        const vf = lines.map((l, i) => `drawtext=text='${l}':fontcolor=white:borderw=4:bordercolor=black:fontsize=52:x=(w-text_w)/2:y=${startY + i * 62}`).join(',');
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black@0.0:s=512x512,format=rgba', '-vf', vf, '-c:v', 'libwebp', '-loop', '0', out]);
        await sock.sendMessage(msg.key.remoteJid, { sticker: fs.readFileSync(out) }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal membuat stiker TTP.');
      } finally {
        fs.rmSync(out, { force: true });
      }
    },
  },
  {
    name: 'attp',
    category: 'MAKER',
    execute: async (sock, msg) => {
      const t = msg.q.trim();
      if (!t) return reply(sock, msg, '❌ Contoh: .attp Menyala Abangku');
      const out = path.join(os.tmpdir(), `attp_${Date.now()}.webp`);
      try {
        const lines = wrapText(t, 16).map(escDrawtext);
        const startY = Math.max(80, 256 - lines.length * 32);
        const vf = [
          ...lines.map((l, i) => `drawtext=text='${l}':fontcolor=white:borderw=4:bordercolor=black:fontsize=52:x=(w-text_w)/2:y=${startY + i * 62}`),
          'hue=H=2*PI*t:s=3',
        ].join(',');
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0xff3366@0.85:s=512x512:d=2:r=10,format=rgba', '-vf', vf, '-c:v', 'libwebp', '-loop', '0', '-t', '2', out]);
        await sock.sendMessage(msg.key.remoteJid, { sticker: fs.readFileSync(out) }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal membuat stiker animasi ATTP.');
      } finally {
        fs.rmSync(out, { force: true });
      }
    },
  },
];
