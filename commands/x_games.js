const data = require('../lib/data');
const games = require('../lib/games');
const { reply, pick, fetchJson } = require('../lib/util');

const WORDS = ['kucing', 'rumah', 'sekolah', 'komputer', 'bintang', 'gunung', 'pelangi', 'sepeda', 'jendela', 'matahari', 'perpustakaan', 'telepon', 'keluarga', 'makanan', 'minuman', 'pensil', 'kamera', 'jembatan', 'pantai', 'hutan', 'sungai', 'petir', 'kebun', 'bunga', 'pohon', 'sayuran', 'harimau', 'gajah', 'jerapah', 'monyet', 'burung', 'buaya', 'kelinci', 'kambing', 'televisi', 'kulkas', 'lemari', 'payung', 'sepatu', 'jaket', 'gitar', 'piano', 'bendera', 'lautan', 'bulan', 'planet', 'roket', 'pesawat', 'kereta', 'kapal'];

const shuffle = (w) => { let r = w; for (let i = 0; i < 20 && r === w; i++) r = [...w].sort(() => Math.random() - 0.5).join(''); return r; };
const level = (xp) => Math.floor(Math.sqrt(xp / 10)) + 1;

let countries = null;
async function loadCountries() {
    if (!countries) {
        const j = await fetchJson('https://restcountries.com/v3.1/all?fields=name,flag,capital,translations');
        countries = j.filter(c => c.flag && c.capital?.length);
    }
    return countries;
}
const nameId = (c) => c.translations?.ind?.common || c.name.common;

module.exports = [
    {
        name: 'tebakbendera', category: 'GAME',
        execute: async (sock, msg) => {
            const c = pick(await loadCountries());
            if (!games.start(sock, msg, { question: `🏳️ *TEBAK BENDERA*\nBendera negara apa ini?\n\n${c.flag}`, answers: [nameId(c), c.name.common, c.name.official], reward: 150 }))
                await reply(sock, msg, '❌ Masih ada soal yang berjalan di chat ini. Ketik .nyerah untuk menyerah.');
        }
    },
    {
        name: 'tebakibukota', category: 'GAME',
        execute: async (sock, msg) => {
            const c = pick(await loadCountries());
            if (!games.start(sock, msg, { question: `🏙️ *TEBAK IBUKOTA*\nApa ibu kota *${nameId(c)}*?`, answers: [c.capital[0]], reward: 150 }))
                await reply(sock, msg, '❌ Masih ada soal yang berjalan di chat ini. Ketik .nyerah untuk menyerah.');
        }
    },
    {
        name: 'susunkata', category: 'GAME',
        execute: async (sock, msg) => {
            const w = pick(WORDS);
            if (!games.start(sock, msg, { question: `🔤 *SUSUN KATA*\nSusun huruf ini jadi kata:\n\n*${shuffle(w).toUpperCase()}*`, answers: [w], reward: 100 }))
                await reply(sock, msg, '❌ Masih ada soal yang berjalan di chat ini. Ketik .nyerah untuk menyerah.');
        }
    },
    {
        name: 'tebakkata', category: 'GAME',
        execute: async (sock, msg) => {
            const w = pick(WORDS);
            const idx = [...w].map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, Math.ceil(w.length * 0.4));
            const hint = [...w].map((c, i) => idx.includes(i) ? '_' : c).join(' ');
            if (!games.start(sock, msg, { question: `🔎 *TEBAK KATA*\nLengkapi kata ini:\n\n*${hint.toUpperCase()}*`, answers: [w], reward: 100 }))
                await reply(sock, msg, '❌ Masih ada soal yang berjalan di chat ini. Ketik .nyerah untuk menyerah.');
        }
    },
    {
        name: 'math', aliases: ['matematika'], category: 'GAME',
        execute: async (sock, msg) => {
            const a = 2 + Math.floor(Math.random() * 40), b = 2 + Math.floor(Math.random() * 20), c = 2 + Math.floor(Math.random() * 9);
            const ops = [[`${a} + ${b} × ${c}`, a + b * c], [`${a} × ${c} - ${b}`, a * c - b], [`(${a} + ${b}) × ${c}`, (a + b) * c]];
            const [q, ans] = pick(ops);
            if (!games.start(sock, msg, { question: `🧮 *MATEMATIKA*\nBerapa hasil dari:\n\n*${q}* = ?`, answers: [String(ans)], reward: 120 }))
                await reply(sock, msg, '❌ Masih ada soal yang berjalan di chat ini. Ketik .nyerah untuk menyerah.');
        }
    },
    {
        name: 'nyerah', aliases: ['menyerah'], category: 'GAME',
        execute: async (sock, msg) => { if (!games.giveUp(sock, msg)) await reply(sock, msg, '❌ Tidak ada soal yang sedang berjalan.'); }
    },
    {
        name: 'leaderboard', aliases: ['lb', 'top'], category: 'GAME',
        execute: async (sock, msg) => {
            const top = Object.entries(data.d.users).filter(([, u]) => u.points > 0).sort((a, b) => b[1].points - a[1].points).slice(0, 10);
            if (!top.length) return reply(sock, msg, '📊 Belum ada yang punya poin. Main game dulu!');
            const medals = ['🥇', '🥈', '🥉'];
            await reply(sock, msg, '🏆 *LEADERBOARD*\n\n' + top.map(([id, u], i) => `${medals[i] || (i + 1) + '.'} ${u.name || id} — ${u.points} poin`).join('\n'));
        }
    },
    {
        name: 'profile', aliases: ['profil', 'level', 'profilegame'], category: 'PROFILE',
        execute: async (sock, msg) => {
            const u = data.user(msg.senderNum);
            await reply(sock, msg, `👤 *PROFIL*\nNama: ${u.name || msg.pushName || '-'}\nID: ${msg.senderNum}\nLevel: ${level(u.xp)}\nXP: ${Math.floor(u.xp)}\nPoin: ${u.points}\nMenang game: ${u.wins}\nTotal pesan: ${u.msgs || 0}`);
        }
    },
    {
        name: 'balance', aliases: ['saldo', 'poin'], category: 'PROFILE',
        execute: async (sock, msg) => reply(sock, msg, `💰 Poinmu: *${data.user(msg.senderNum).points}*`)
    },
    {
        name: 'daily', aliases: ['harian'], category: 'PROFILE',
        execute: async (sock, msg) => {
            const u = data.user(msg.senderNum);
            const left = 86400000 - (Date.now() - u.daily);
            if (left > 0) return reply(sock, msg, `⏳ Hadiah harian sudah diambil. Coba lagi ${Math.ceil(left / 3600000)} jam lagi.`);
            u.daily = Date.now(); u.points += 500; data.save();
            await reply(sock, msg, '🎁 Hadiah harian: *+500 poin*!');
        }
    },
];
