const crypto = require('crypto');
const dns = require('dns').promises;
const { reply, fetchJson, pick } = require('../lib/util');

const PANTUN_LIST = [
  'Jalan-jalan ke Kota Bogor,\nJangan lupa membeli talas.\nKalau ngoding banyak yang error,\nJangan panik apalagi malas!',
  'Beli gorengan di pinggir jalan,\nDimakan hangat sambil ngopi.\nWalau kuota tinggal pas-pasan,\nBot WhatsApp tetap menemani.',
  'Pagi-pagi minum jamu,\nDuduk santai di bawah pohon.\nSenangnya hatiku melihatmu,\nApalagi kalau botnya nggak down.',
  'Ke pasar baru membeli ikan,\nIkan dimasak bumbu kuning.\nKesalahan lalu mari maafkan,\nBiar kepala nggak ikut pusing.',
];

const CERPEN_LIST = [
  {
    judul: 'Kopinya Sudah Dingin',
    isi: 'Raka menatap layar ponselnya pukul dua dini hari. Baris kode terakhir baru saja berhasil berjalan tanpa pesan merah. Ia meraih cangkir kopi di sebelah bantalnya—sudah dingin sejak tiga jam lalu, namun entah kenapa rasanya justru paling nikmat malam itu.',
  },
  {
    judul: 'Pesan Terakhir di Grup Kelas',
    isi: 'Lima tahun setelah kelulusan, grup WhatsApp kelas yang biasanya sepi mendadak ramai oleh satu foto wisuda. Tidak semua hadir di foto itu, tapi semua sepakat pada satu hal: masa paling ribut dulu ternyata yang paling dirindukan sekarang.',
  },
  {
    judul: 'Hujan di Stasiun',
    isi: 'Kereta terakhir sudah berangkat sepuluh menit lalu. Di bangku peron, Dinda meminjamkan payung cadangannya kepada seorang nenek yang kebingungan mencari ojek. Esok paginya, payung itu kembali lewat satpam stasiun beserta sekotak kue bolu hangat.',
  },
];

const MOTIVASI_LIST = [
  '“Mulai saja dulu dari apa yang ada di tanganmu. Versi pertama tidak harus sempurna, yang penting jalan.”',
  '“Error hari ini adalah pelajaran yang bikin kamu jauh lebih jago minggu depan.”',
  '“Konsistensi kecil setiap hari selalu mengalahkan semangat besar yang cuma bertahan seminggu.”',
  '“Jangan bandingkan halaman pertama milikmu dengan halaman ke-200 milik orang lain.”',
  '“Istirahatlah saat lelah, bukan berhenti saat hampir sampai.”',
];

const TEBAK_GAMBAR_SOAL = [
  { emoji: '👑 + 🦁', jawaban: 'raja singa', hint: 'Hewan penguasa rimba' },
  { emoji: '🌧️ + 🌈', jawaban: 'pelangi', hint: 'Muncul setelah hujan reda' },
  { emoji: '🐝 + 🍯', jawaban: 'madu lebah', hint: 'Cairan manis alami' },
  { emoji: '🔥 + ⛰️', jawaban: 'gunung berapi', hint: 'Mengeluarkan lava panas' },
  { emoji: '🧊 + ☕', jawaban: 'es kopi', hint: 'Minuman favorit anak tongkrongan' },
  { emoji: '🌙 + ⭐', jawaban: 'malam hari', hint: 'Waktu langit gelap' },
  { emoji: '🐟 + 🦈', jawaban: 'ikan hiu', hint: 'Predator laut bergigi tajam' },
  { emoji: '📱 + 🤖', jawaban: 'bot whatsapp', hint: 'Program otomatis yang sedang kamu chat' },
];

module.exports = [
  {
    name: 'passgen',
    aliases: ['password'],
    category: 'TOOLS',
    execute: async (sock, msg, args) => {
      const len = Math.min(Math.max(parseInt(args[0]) || 16, 8), 64);
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*_-+=';
      const bytes = crypto.randomBytes(len);
      const pass = Array.from(bytes, b => chars[b % chars.length]).join('');
      await reply(sock, msg, `🔐 *Password Acak (${len} karakter)*\n\n\`${pass}\``);
    },
  },
  {
    name: 'uuid',
    aliases: ['uuidv4'],
    category: 'TOOLS',
    execute: async (sock, msg) => {
      await reply(sock, msg, `🆔 *UUID v4*\n\n\`${crypto.randomUUID()}\``);
    },
  },
  {
    name: 'hash',
    category: 'TOOLS',
    execute: async (sock, msg, args) => {
      const algo = (args[0] || '').toLowerCase();
      const text = args.slice(1).join(' ');
      const allowed = ['md5', 'sha1', 'sha256', 'sha512'];
      if (!allowed.includes(algo) || !text) {
        return reply(sock, msg, '❌ Contoh: .hash sha256 rahasia123\nAlgoritma: `md5`, `sha1`, `sha256`, `sha512`');
      }
      const digest = crypto.createHash(algo).update(text).digest('hex');
      await reply(sock, msg, `#️⃣ *${algo.toUpperCase()}*\n\n\`${digest}\``);
    },
  },
  {
    name: 'ipinfo',
    aliases: ['cekip'],
    category: 'INFO',
    execute: async (sock, msg) => {
      const target = msg.q.trim();
      if (!target) return reply(sock, msg, '❌ Contoh: .ipinfo 8.8.8.8');
      try {
        const d = await fetchJson(`http://ip-api.com/json/${encodeURIComponent(target)}`);
        if (d.status !== 'success') return reply(sock, msg, '❌ IP atau domain tidak valid.');
        await reply(sock, msg, `🌐 *IP Lookup: ${d.query}*\n\n• Negara: ${d.country} (${d.countryCode})\n• Wilayah: ${d.regionName}, ${d.city}\n• ISP: ${d.isp}\n• Organisasi: ${d.org}\n• Zona Waktu: ${d.timezone}`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal mengambil info IP.');
      }
    },
  },
  {
    name: 'dns',
    aliases: ['nslookup'],
    category: 'TOOLS',
    execute: async (sock, msg) => {
      const domain = msg.q.trim().replace(/^https?:\/\//i, '').split('/')[0];
      if (!domain) return reply(sock, msg, '❌ Contoh: .dns github.com');
      try {
        const [a, mx, ns] = await Promise.allSettled([
          dns.resolve4(domain),
          dns.resolveMx(domain),
          dns.resolveNs(domain),
        ]);
        const aRec = a.status === 'fulfilled' ? a.value.join(', ') : '-';
        const mxRec = mx.status === 'fulfilled' ? mx.value.map(x => x.exchange).join(', ') : '-';
        const nsRec = ns.status === 'fulfilled' ? ns.value.join(', ') : '-';
        await reply(sock, msg, `🔎 *DNS Lookup: ${domain}*\n\n• *A Record:* ${aRec}\n• *MX Record:* ${mxRec}\n• *NS Record:* ${nsRec}`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal melakukan lookup DNS.');
      }
    },
  },
  {
    name: 'shorturl',
    aliases: ['short', 'tinyurl'],
    category: 'TOOLS',
    execute: async (sock, msg) => {
      let u = msg.q.trim();
      if (!u) return reply(sock, msg, '❌ Contoh: .shorturl https://github.com/Dzenarchv2/Wabot');
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
      try {
        const res = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(u)}`);
        const short = await res.text();
        if (!short.startsWith('http')) throw new Error('invalid');
        await reply(sock, msg, `🔗 *Link Berhasil Dipendekkan!*\n\n• Asli: ${u}\n• Pendek: *${short}*`);
      } catch (e) {
        await reply(sock, msg, '❌ Gagal memendekkan URL.');
      }
    },
  },
  {
    name: 'pantun',
    category: 'FUN',
    execute: async (sock, msg) => {
      await reply(sock, msg, `🎭 *Pantun Hari Ini*\n\n${pick(PANTUN_LIST)}`);
    },
  },
  {
    name: 'cerpen',
    category: 'FUN',
    execute: async (sock, msg) => {
      const c = pick(CERPEN_LIST);
      await reply(sock, msg, `📖 *${c.judul}*\n\n${c.isi}`);
    },
  },
  {
    name: 'motivasi',
    aliases: ['quote'],
    category: 'FUN',
    execute: async (sock, msg) => {
      await reply(sock, msg, `💡 *Motivasi Hari Ini*\n\n${pick(MOTIVASI_LIST)}`);
    },
  },
  {
    name: 'tebakgambar',
    aliases: ['tebakemoji'],
    category: 'GAMES',
    execute: async (sock, msg) => {
      const soal = pick(TEBAK_GAMBAR_SOAL);
      await reply(sock, msg, `🖼️ *Tebak Gabungan Emoji!*\n\n${soal.emoji}\n\n💡 Petunjuk: _${soal.hint}_\n_(Balas atau ketik jawabanmu di chat—jawaban: ||${soal.jawaban}||)_`);
    },
  },
];
