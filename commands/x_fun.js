const { reply, pick, fetchJson, guard } = require('../lib/util');

const ROASTS = [
    'Wi-Fi aja butuh sandi, kamu butuh apa biar bisa serius? 😄',
    'Kamu itu kayak update aplikasi: ditunggu lama, hasilnya gitu-gitu aja.',
    'Otakmu kayak tab browser: kebuka banyak, tapi yang jalan cuma satu.',
    'Kalau mager itu olahraga, kamu pasti udah juara dunia.',
    'Kamu tuh kayak sinyal di lift: ada, tapi nggak bisa diandalkan.',
    'Janjimu kayak notifikasi baterai 1%: sering muncul, tapi ujungnya mati juga.',
    'Semangatmu kayak kuota akhir bulan: tinggal sedikit dan cepat habis.',
    'Kamu itu spesial, kayak password yang selalu lupa dan akhirnya reset terus.',
];
const FACTS = [
    'Madu hampir tidak pernah basi. Madu berusia ribuan tahun masih bisa dimakan.',
    'Gurita punya tiga jantung.',
    'Secara botani, pisang termasuk buah beri, sedangkan stroberi bukan.',
    'Satu hari di Venus (satu kali rotasi) lebih lama daripada satu tahun di Venus.',
    'Jerapah dan manusia sama-sama punya tujuh ruas tulang leher.',
    'Wombat menghasilkan kotoran berbentuk kubus.',
    'Menara Eiffel bisa bertambah tinggi belasan sentimeter saat musim panas karena logam memuai.',
    'Koala punya sidik jari yang mirip dengan sidik jari manusia.',
    'Flamingo berwarna pink karena pigmen dari makanan yang dimakannya.',
    'Cahaya Matahari butuh sekitar 8 menit untuk sampai ke Bumi.',
    'Indonesia punya lebih dari 17.000 pulau.',
    'Kecoa bisa bertahan hidup beberapa hari tanpa kepalanya.',
];
const WYR = [
    'Lebih pilih bisa terbang atau bisa menghilang?',
    'Lebih pilih tidak pernah lapar atau tidak pernah ngantuk?',
    'Lebih pilih hidup tanpa musik atau tanpa film?',
    'Lebih pilih bisa baca pikiran atau bisa melihat masa depan?',
    'Lebih pilih liburan di gunung atau di pantai selamanya?',
    'Lebih pilih punya uang banyak tapi sibuk atau cukup tapi santai?',
    'Lebih pilih internet mati sebulan atau listrik mati seminggu?',
    'Lebih pilih bisa bicara semua bahasa atau bisa main semua alat musik?',
];
const TRUTHS = [
    'Apa hal paling memalukan yang pernah kamu alami?', 'Siapa orang yang diam-diam pernah kamu kagumi?',
    'Apa kebohongan terakhir yang kamu katakan?', 'Apa kebiasaan anehmu yang jarang orang tahu?',
    'Apa ketakutan terbesarmu?', 'Aplikasi apa yang paling sering kamu buka tapi malu mengakuinya?',
    'Hal apa yang paling kamu sesali tahun ini?', 'Siapa kontak yang paling sering kamu stalking?',
];
const DARES = [
    'Kirim voice note menyanyikan lagu apa saja selama 10 detik.', 'Ganti foto profil dengan foto lucu selama 1 jam.',
    'Kirim emoji 🐸 sebanyak 20 kali ke grup.', 'Ceritakan lelucon terburuk yang kamu tahu.',
    'Tulis pesan ke grup tanpa memakai huruf "a".', 'Kirim selfie ekspresi paling aneh.',
    'Bicara pakai logat daerah selama 3 pesan ke depan.', 'Puji orang terakhir yang chat kamu di grup ini.',
];
const MOST = [
    'Siapa yang paling mungkin ketiduran saat nonton film?', 'Siapa yang paling mungkin jadi orang kaya duluan?',
    'Siapa yang paling mungkin lupa bawa dompet?', 'Siapa yang paling mungkin jadi artis?',
    'Siapa yang paling mungkin telat datang ke acara?', 'Siapa yang paling mungkin nyasar pakai GPS?',
];

const who = (msg) => `@${msg.senderNum}`;

module.exports = [
    { name: 'dadu', aliases: ['dice'], category: 'FUN', execute: async (s, m) => reply(s, m, `🎲 Dadu: *${1 + Math.floor(Math.random() * 6)}*`) },
    { name: 'koin', aliases: ['coin'], category: 'FUN', execute: async (s, m) => reply(s, m, `🪙 ${pick(['Gambar', 'Angka'])}!`) },
    {
        name: 'suit', category: 'FUN',
        execute: async (sock, msg, args) => {
            const opt = ['batu', 'gunting', 'kertas'];
            const me = (args[0] || '').toLowerCase();
            if (!opt.includes(me)) return reply(sock, msg, '❌ Contoh: .suit batu | gunting | kertas');
            const bot = pick(opt);
            const win = { batu: 'gunting', gunting: 'kertas', kertas: 'batu' };
            const res = me === bot ? 'Seri! 🤝' : win[me] === bot ? 'Kamu menang! 🎉' : 'Kamu kalah! 😝';
            await reply(sock, msg, `✊✋✌️\nKamu: *${me}*\nBot: *${bot}*\n\n${res}`);
        }
    },
    {
        name: 'cek', category: 'FUN',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .cek ganteng');
            await sock.sendMessage(msg.key.remoteJid, { text: `🔮 Tingkat *${msg.q}* ${who(msg)}: *${Math.floor(Math.random() * 101)}%*`, mentions: [msg.key.participant || msg.key.remoteJid] }, { quoted: msg });
        }
    },
    {
        name: 'rate', category: 'FUN',
        execute: async (sock, msg) => msg.q ? reply(sock, msg, `⭐ Nilai untuk *${msg.q}*: *${1 + Math.floor(Math.random() * 10)}/10*`) : reply(sock, msg, '❌ Contoh: .rate nasi goreng')
    },
    {
        name: 'apakah', category: 'FUN',
        execute: async (sock, msg) => msg.q ? reply(sock, msg, `🎱 ${pick(['Ya', 'Tidak', 'Mungkin', 'Sepertinya iya', 'Sepertinya tidak', 'Tanya lagi nanti'])}`) : reply(sock, msg, '❌ Contoh: .apakah aku ganteng')
    },
    {
        name: 'kapan', category: 'FUN',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .kapan aku kaya');
            await reply(sock, msg, `🗓️ ${1 + Math.floor(Math.random() * 30)} ${pick(['hari', 'minggu', 'bulan', 'tahun'])} lagi`);
        }
    },
    {
        name: 'pilih', category: 'FUN',
        execute: async (sock, msg) => {
            const o = msg.q.split('|').map(s => s.trim()).filter(Boolean);
            if (o.length < 2) return reply(sock, msg, '❌ Contoh: .pilih makan|tidur|main');
            await reply(sock, msg, `🤔 Pilih: *${pick(o)}*`);
        }
    },
    { name: 'roast', category: 'FUN', execute: async (s, m) => reply(s, m, `🔥 ${pick(ROASTS)}`) },
    { name: 'fact', aliases: ['fakta'], category: 'FUN', execute: async (s, m) => reply(s, m, `💡 *Tahukah kamu?*\n${pick(FACTS)}`) },
    { name: 'wouldyourather', aliases: ['wyr'], category: 'FUN', execute: async (s, m) => reply(s, m, `🤷 ${pick(WYR)}`) },
    {
        name: 'truthordare', aliases: ['tod'], category: 'FUN',
        execute: async (s, m) => Math.random() < 0.5 ? reply(s, m, `🗣️ *TRUTH*\n${pick(TRUTHS)}`) : reply(s, m, `🎯 *DARE*\n${pick(DARES)}`)
    },
    {
        name: 'mostlikely', category: 'FUN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg); if (!info) return;
            const p = pick(info.participants);
            await sock.sendMessage(msg.key.remoteJid, { text: `🎯 ${msg.q || pick(MOST)}\n\nJawabannya: @${p.id.split('@')[0]}`, mentions: [p.id] }, { quoted: msg });
        }
    },
    {
        name: 'meme', category: 'FUN',
        execute: async (sock, msg) => {
            try {
                const j = await fetchJson('https://meme-api.com/gimme');
                await sock.sendMessage(msg.key.remoteJid, { image: { url: j.url }, caption: `😂 ${j.title}` }, { quoted: msg });
            } catch (e) { await reply(sock, msg, '❌ Gagal mengambil meme.'); }
        }
    },
];
