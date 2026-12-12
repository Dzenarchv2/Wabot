const { reply, fetchJson } = require('../lib/util');
const { ytdown } = require('@neelegirly/downloader');

const CHORD_DB = {
  'aku milikmu': 'Intro: G D Em C\nVerse:\nG          D\nTerdiam aku saat\nEm         C\nKau tatap mataku...',
  'separuh aku': 'Intro: Am F C G\nVerse:\nAm           F\nDan terjadi lagi\nC            G\nKisah lama yang terulang kembali...',
  'komang': 'Intro: G D Em C\nChorus:\nG              D\nSebab kau terlalu indah dari sekedar kata\nEm             C\nDunia berhenti sejenak menikmati indahmu...',
  'hati hati di jalan': 'Intro: F G Em Am\nChorus:\nF              G\nKukira kita akan bersama\nEm             Am\nBegitu banyak yang sama...',
};

module.exports = [
  {
    name: 'ig',
    aliases: ['igdl', 'instagram'],
    category: 'DOWNLOADER',
    execute: async (sock, msg) => {
      const url = msg.q.trim();
      if (!url || !/instagram\.com/i.test(url)) return reply(sock, msg, '❌ Kirim link Instagram! Contoh: .ig https://www.instagram.com/reel/...');
      try {
        await reply(sock, msg, '⏳ Mengambil media Instagram...');
        const data = await fetchJson(`https://api.siputzx.my.id/api/d/igdl?url=${encodeURIComponent(url)}`);
        const item = Array.isArray(data?.data) ? data.data[0] : data?.data;
        const mediaUrl = item?.url || item?.download_url;
        if (!mediaUrl) throw new Error('no media');
        const isVideo = /\.mp4|video/i.test(mediaUrl) || item?.type === 'video';
        if (isVideo) {
          await sock.sendMessage(msg.key.remoteJid, { video: { url: mediaUrl }, caption: '✅ Instagram Video berhasil diunduh!' }, { quoted: msg });
        } else {
          await sock.sendMessage(msg.key.remoteJid, { image: { url: mediaUrl }, caption: '✅ Instagram Foto berhasil diunduh!' }, { quoted: msg });
        }
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mengunduh media Instagram. Pastikan akun tidak privat.');
      }
    },
  },
  {
    name: 'fb',
    aliases: ['fbdl', 'facebook'],
    category: 'DOWNLOADER',
    execute: async (sock, msg) => {
      const url = msg.q.trim();
      if (!url || !/(facebook\.com|fb\.watch)/i.test(url)) return reply(sock, msg, '❌ Kirim link video Facebook! Contoh: .fb https://fb.watch/...');
      try {
        await reply(sock, msg, '⏳ Mengunduh video Facebook...');
        const data = await fetchJson(`https://api.siputzx.my.id/api/d/facebook?url=${encodeURIComponent(url)}`);
        const videoUrl = data?.data?.hd || data?.data?.sd || data?.data?.[0]?.url;
        if (!videoUrl) throw new Error('no video');
        await sock.sendMessage(msg.key.remoteJid, { video: { url: videoUrl }, caption: '✅ Video Facebook berhasil diunduh!' }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mengunduh video Facebook. Pastikan video bersifat publik.');
      }
    },
  },
  {
    name: 'pinterest',
    aliases: ['pin'],
    category: 'SEARCH',
    execute: async (sock, msg) => {
      const q = msg.q.trim();
      if (!q) return reply(sock, msg, '❌ Contoh: .pinterest anime aesthetic wallpaper');
      try {
        const res = await fetchJson(`https://api.siputzx.my.id/api/s/pinterest?query=${encodeURIComponent(q)}`);
        const list = res?.data || [];
        if (!list.length) return reply(sock, msg, '❌ Gambar Pinterest tidak ditemukan.');
        const pickItem = list[Math.floor(Math.random() * Math.min(list.length, 10))];
        const imgUrl = pickItem?.images_url || pickItem?.image || pickItem;
        await sock.sendMessage(msg.key.remoteJid, { image: { url: imgUrl }, caption: `📌 *Pinterest:* ${q}` }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mencari gambar di Pinterest.');
      }
    },
  },
  {
    name: 'spotify',
    category: 'DOWNLOADER',
    execute: async (sock, msg) => {
      const q = msg.q.trim();
      if (!q) return reply(sock, msg, '❌ Kirim link lagu Spotify! Contoh: .spotify https://open.spotify.com/track/...');
      try {
        await reply(sock, msg, '⏳ Memproses audio Spotify...');
        const res = await fetchJson(`https://api.siputzx.my.id/api/d/spotify?url=${encodeURIComponent(q)}`);
        const audioUrl = res?.data?.download || res?.data?.url;
        if (!audioUrl) throw new Error('no audio');
        await sock.sendMessage(msg.key.remoteJid, { audio: { url: audioUrl }, mimetype: 'audio/mpeg' }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mengunduh dari Spotify.');
      }
    },
  },
  {
    name: 'lirik',
    aliases: ['lyrics'],
    category: 'SEARCH',
    execute: async (sock, msg) => {
      const q = msg.q.trim();
      if (!q) return reply(sock, msg, '❌ Contoh: .lirik Tulus Hati-Hati di Jalan');
      try {
        const res = await fetchJson(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`);
        const song = Array.isArray(res) ? res[0] : null;
        if (!song || !song.plainLyrics) return reply(sock, msg, '❌ Lirik lagu tidak ditemukan.');
        const lyrics = song.plainLyrics.slice(0, 3500);
        await reply(sock, msg, `🎵 *${song.trackName}* — _${song.artistName}_\n\n${lyrics}`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mencari lirik lagu.');
      }
    },
  },
  {
    name: 'ytsearch',
    aliases: ['yts'],
    category: 'SEARCH',
    execute: async (sock, msg) => {
      const q = msg.q.trim();
      if (!q) return reply(sock, msg, '❌ Contoh: .ytsearch tutorial termux nodejs');
      try {
        const res = await fetchJson(`https://api.siputzx.my.id/api/s/youtube?query=${encodeURIComponent(q)}`);
        const items = (res?.data || []).slice(0, 5);
        if (!items.length) return reply(sock, msg, '❌ Video YouTube tidak ditemukan.');
        const list = items.map((v, i) => `${i + 1}. *${v.title}*\n   ⏱️ ${v.timestamp || '-'} | 🔗 ${v.url}`).join('\n\n');
        await reply(sock, msg, `🔎 *Hasil Pencarian YouTube: "${q}"*\n\n${list}`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mencari video YouTube.');
      }
    },
  },
  {
    name: 'play',
    aliases: ['ytmp3'],
    category: 'DOWNLOADER',
    execute: async (sock, msg) => {
      const q = msg.q.trim();
      if (!q) return reply(sock, msg, '❌ Contoh: .play komang raim laode');
      try {
        await reply(sock, msg, `🎧 Mencari & mengunduh audio: *${q}*...`);
        let videoUrl = q;
        if (!/^https?:\/\//i.test(q)) {
          const search = await fetchJson(`https://api.siputzx.my.id/api/s/youtube?query=${encodeURIComponent(q)}`);
          videoUrl = search?.data?.[0]?.url;
          if (!videoUrl) return reply(sock, msg, '❌ Lagu tidak ditemukan di YouTube.');
        }
        const dl = await ytdown(videoUrl);
        const media = dl?.audio || dl?.video;
        if (!media) throw new Error('no stream');
        await sock.sendMessage(msg.key.remoteJid, { audio: { url: media }, mimetype: 'audio/mp4' }, { quoted: msg });
      } catch (e) {
        await reply(sock, msg, '❌ Gagal memutar/mengunduh audio.');
      }
    },
  },
  {
    name: 'chord',
    category: 'SEARCH',
    execute: async (sock, msg) => {
      const q = msg.q.trim().toLowerCase();
      if (!q) return reply(sock, msg, '❌ Contoh: .chord komang');
      const local = Object.entries(CHORD_DB).find(([k]) => q.includes(k));
      if (local) return reply(sock, msg, `🎸 *Chord: ${local[0].toUpperCase()}*\n\n\`\`\`\n${local[1]}\n\`\`\``);
      try {
        const res = await fetchJson(`https://api.siputzx.my.id/api/s/chord?query=${encodeURIComponent(q)}`);
        const chordText = res?.data?.chord || res?.data;
        if (!chordText || typeof chordText !== 'string') return reply(sock, msg, '❌ Chord lagu tidak ditemukan.');
        await reply(sock, msg, `🎸 *Chord: ${q}*\n\n\`\`\`\n${chordText.slice(0, 3200)}\n\`\`\``);
      } catch (e) {
        await reply(sock, msg, '❌ Chord tidak ditemukan. Coba judul lagu populer lainnya.');
      }
    },
  },
  {
    name: 'githubrepo',
    aliases: ['ghrepo', 'github'],
    category: 'SEARCH',
    execute: async (sock, msg) => {
      const q = msg.q.trim();
      if (!q) return reply(sock, msg, '❌ Contoh: .githubrepo WhiskeySockets/Baileys\nAtau: .githubrepo whatsapp bot baileys');
      try {
        if (/^[\w.-]+\/[\w.-]+$/.test(q)) {
          const r = await fetchJson(`https://api.github.com/repos/${q}`);
          return reply(sock, msg, `🐙 *GitHub Repository*\n\n• Nama: *${r.full_name}*\n• Deskripsi: ${r.description || '-'}\n• Bahasa: ${r.language || '-'}\n• Stars: ⭐ ${r.stargazers_count} | Forks: 🍴 ${r.forks_count}\n• Issues: ${r.open_issues_count}\n• Link: ${r.html_url}`);
        }
        const s = await fetchJson(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&per_page=5`);
        const items = s?.items || [];
        if (!items.length) return reply(sock, msg, '❌ Repository tidak ditemukan.');
        const list = items.map((r, i) => `${i + 1}. *${r.full_name}* (⭐ ${r.stargazers_count})\n   ${r.description || '-'}\n   🔗 ${r.html_url}`).join('\n\n');
        await reply(sock, msg, `🐙 *Hasil Pencarian GitHub: "${q}"*\n\n${list}`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mengambil data dari GitHub API.');
      }
    },
  },
  {
    name: 'gsmarena',
    aliases: ['spek', 'hp'],
    category: 'SEARCH',
    execute: async (sock, msg) => {
      const q = msg.q.trim();
      if (!q) return reply(sock, msg, '❌ Contoh: .gsmarena Poco X6 Pro');
      try {
        const res = await fetchJson(`https://api.siputzx.my.id/api/s/gsmarena?query=${encodeURIComponent(q)}`);
        const d = Array.isArray(res?.data) ? res.data[0] : res?.data;
        if (!d) return reply(sock, msg, '❌ Spesifikasi HP tidak ditemukan.');
        const info = typeof d === 'string' ? d : Object.entries(d).map(([k, v]) => `• *${k}:* ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('\n');
        await reply(sock, msg, `📱 *Spesifikasi HP: ${q}*\n\n${info.slice(0, 3200)}`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mencari spesifikasi perangkat.');
      }
    },
  },
];
