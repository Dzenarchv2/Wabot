// Menu otomatis. Nama file "zz_" supaya dimuat paling akhir dan menang atas menu lama.
const animeimg = require('../animeimg.js');
const data = require('../lib/data');
const { runtime } = require('../lib/util');

const CAT = {
    AI: ['🤖', 'AI'], ANIMANGA: ['📺', 'ANIMANGA'], BOT: ['⚙️', 'BOT'], DOWNLOADER: ['📥', 'DOWNLOADER'],
    FUN: ['🎉', 'FUN'], GAME: ['🎮', 'GAME'], GENERAL: ['📌', 'GENERAL'], GROUP_ADMIN: ['👑', 'GROUP ADMIN'],
    GROUP_SECURITY: ['🛡️', 'GROUP SECURITY'], PROFILE: ['👤', 'PROFILE'], SEARCH: ['🔎', 'SEARCH'],
    STICKER: ['🖼️', 'STICKER'], TOOLS: ['🛠️', 'TOOLS'], WAIFU: ['💖', 'WAIFU'], OWNER: ['🔐', 'OWNER'],
  OTHER: ['📦', 'LAINNYA'], 
};
const ORDER = Object.keys(CAT);

// Kategori command lama (file tanpa properti "category")
const LEGACY = {
    ai: 'AI', ghstalk: 'SEARCH', wiki: 'SEARCH', cuaca: 'TOOLS', translate: 'TOOLS', iqc: 'TOOLS',
    tomp3: 'TOOLS', tovn: 'TOOLS', sa: 'STICKER', tourl: 'TOOLS', toimg: 'STICKER', sticker: 'STICKER', brat: 'STICKER',
    qc: 'STICKER', smeme: 'STICKER', truth: 'FUN', dare: 'FUN', quote: 'FUN', ship: 'FUN',
    ping: 'GENERAL', stats: 'BOT', tt: 'DOWNLOADER', yt: 'DOWNLOADER',
    tagall: 'GROUP_ADMIN', kick: 'GROUP_ADMIN', promote: 'GROUP_ADMIN', demote: 'GROUP_ADMIN',
    setwelcome: 'GROUP_ADMIN', setgoodbye: 'GROUP_ADMIN', resetwelcome: 'GROUP_ADMIN', resetgoodbye: 'GROUP_ADMIN',
    bc: 'OWNER', selftest: 'OWNER',
};
const LEGACY_OWNER = new Set(['bc', 'selftest']);
const HIDDEN = new Set(['fun', 'grup', 'media', 'search', 'myid']); // pembungkus alias command lama

// [contoh pemakaian, deskripsi] — dipakai .help <command> dan .menu <kategori>
const IMG = 'Kirim/reply gambar: ';
const INFO = {
    b64: ['.b64 halo  |  .b64 -d aGFsbw==', 'Encode / decode Base64'], b32: ['.b32 halo  |  .b32 -d <hasil>', 'Encode / decode Base32'],
    ascii85: ['.ascii85 halo  |  .ascii85 -d <hasil>', 'Encode / decode Ascii85'], hex: ['.hex halo  |  .hex -d <hasil>', 'Encode / decode Hex'],
    bin: ['.bin halo  |  .bin -d <hasil>', 'Encode / decode Biner'], oct: ['.oct halo  |  .oct -d <hasil>', 'Encode / decode Oktal'],
    morse: ['.morse sos  |  .morse -d ... --- ...', 'Encode / decode Morse'], rot13: ['.rot13 Hello', 'Sandi ROT13'], atbash: ['.atbash abc', 'Sandi Atbash'],
    encode: ['.encode b64 halo', 'Encode (jenis: b64, b32, ascii85, hex, bin, oct, morse, rot13, atbash)'],
    decode: ['.decode b64 aGFsbw==', 'Decode (jenis sama dengan .encode)'],
    upper: ['.upper halo', 'Jadikan HURUF BESAR'], lower: ['.lower HALO', 'Jadikan huruf kecil'], reverse: ['.reverse halo', 'Balik urutan teks'],
    lorem: ['.lorem 30', 'Teks lorem ipsum (5-300 kata)'], url: ['.url halo dunia  |  .url -d halo%20dunia', 'Encode / decode URL'],
    jwt: ['.jwt <token>', 'Baca isi token JWT'], calc: ['.calc 12*(3+4)', 'Kalkulator (+ - * / % ^ dan kurung)'],
    color: ['.color #ff8800', 'Info warna (RGB/HSL) + gambar'], readmore: ['.readmore awal|tersembunyi', 'Teks dengan "baca selengkapnya"'],
    qr: ['.qr https://google.com', 'Buat QR Code'], ssweb: ['.ssweb google.com', 'Screenshot website'],
    tts: ['.tts halo  |  .tts en hello', 'Teks jadi suara (maks 200 karakter)'], jam: ['.jam  |  .jam Asia/Tokyo', 'Waktu sekarang'],
    blur: [IMG + '.blur 8', 'Buramkan gambar (1-50)'], pixelate: [IMG + '.pixelate 12', 'Efek pixel (2-64)'],
    flip: [IMG + '.flip  |  .flip v', 'Balik gambar horizontal / vertikal'], rotate: [IMG + '.rotate 90', 'Putar 90 / 180 / 270 derajat'],
    resize: [IMG + '.resize 800  |  .resize 800x600', 'Ubah ukuran gambar'], crop: [IMG + '.crop', 'Potong jadi persegi (bagian tengah)'],
    compress: [IMG + '.compress 30', 'Kecilkan ukuran file (kualitas 1-100)'], grayscale: [IMG + '.grayscale', 'Ubah jadi hitam putih'],
    sepia: [IMG + '.sepia', 'Efek sepia'], negate: [IMG + '.negate', 'Warna negatif'],
    upscale: [IMG + '.upscale', 'Perbesar 2x + pertajam (bukan AI)'], jadiburik: [IMG + '.jadiburik', 'Bikin gambar jadi burik'],
    dadu: ['.dadu', 'Lempar dadu'], koin: ['.koin', 'Lempar koin'], suit: ['.suit batu', 'Suit lawan bot'],
    cek: ['.cek ganteng', 'Cek persentase acak'], rate: ['.rate nasi goreng', 'Beri nilai 1-10'], apakah: ['.apakah aku ganteng', 'Jawaban ya / tidak'],
    kapan: ['.kapan aku kaya', 'Prediksi waktu'], pilih: ['.pilih makan|tidur|main', 'Bot memilihkan untukmu'], roast: ['.roast', 'Ledekan ringan'],
    fact: ['.fact', 'Fakta unik'], wouldyourather: ['.wyr', 'Pertanyaan pilih salah satu'], truthordare: ['.tod', 'Truth or Dare acak'],
    mostlikely: ['.mostlikely  (di grup)', 'Siapa yang paling mungkin...'], meme: ['.meme', 'Meme acak'],
    tebakbendera: ['.tebakbendera', 'Tebak negara dari bendera (+150 poin)'], tebakibukota: ['.tebakibukota', 'Tebak ibu kota negara (+150 poin)'],
    susunkata: ['.susunkata', 'Susun huruf acak jadi kata (+100 poin)'], tebakkata: ['.tebakkata', 'Lengkapi kata yang rumpang (+100 poin)'],
    math: ['.math', 'Soal hitung cepat (+120 poin)'], nyerah: ['.nyerah', 'Menyerah dan lihat jawaban'], leaderboard: ['.leaderboard', 'Top 10 pemilik poin terbanyak'],
    profile: ['.profile', 'Lihat level, XP, dan poinmu'], balance: ['.balance', 'Cek poinmu'], daily: ['.daily', 'Hadiah harian +500 poin'],
    waifu: ['.waifu', 'Gambar waifu acak'], neko: ['.neko', 'Gambar neko acak'], kitsune: ['.kitsune', 'Gambar kitsune acak'], husbu: ['.husbu', 'Gambar husbando acak'],
    maid: ['.maid', 'Gambar maid acak'], schoolgirl: ['.schoolgirl', 'Gambar seragam sekolah acak'], animewallpaper: ['.animewallpaper', 'Wallpaper anime acak'],
    wallhaven: ['.wallhaven mountain', 'Cari wallpaper'], gempa: ['.gempa', 'Info gempa terkini (BMKG)'], jadwalsholat: ['.jadwalsholat Jakarta', 'Jadwal sholat hari ini'],
    crypto: ['.crypto bitcoin', 'Harga kripto (USD & Rupiah)'], kurs: ['.kurs usd', 'Kurs mata uang ke Rupiah'], npm: ['.npm axios', 'Info package npm'],
    anime: ['.anime Naruto', 'Info anime (AniList)'], manga: ['.manga Naruto', 'Info manga (AniList)'], character: ['.character Naruto Uzumaki', 'Info karakter anime'],
    myanimelist: ['.mal One Piece', 'Info anime (MyAnimeList)'], jadwalanime: ['.jadwalanime senin', 'Jadwal tayang anime'],
    whatanime: ['Kirim/reply screenshot: .whatanime', 'Cari judul anime dari gambar'],
    hidetag: ['.hidetag pengumuman', 'Tag semua member tanpa terlihat (admin)'], add: ['.add 628**********', 'Tambah member (admin)'],
    open: ['.open', 'Buka grup, semua boleh chat (admin)'], close: ['.close', 'Tutup grup, hanya admin yang chat (admin)'],
    groupinfo: ['.groupinfo', 'Info grup'], linkgc: ['.linkgc', 'Link undangan grup (bot harus admin)'], revoke: ['.revoke', 'Cabut & buat link undangan baru (admin)'],
    setdesc: ['.setdesc deskripsi baru', 'Ubah deskripsi grup (admin)'], setsubject: ['.setsubject Nama Baru', 'Ubah nama grup (admin)'],
    leavegroup: ['.leavegroup', 'Bot keluar dari grup (owner)'], groupid: ['.groupid', 'Lihat ID grup'], cekbotadmin: ['.cekbotadmin', 'Cek apakah bot admin'],
    listadmin: ['.listadmin', 'Daftar admin grup'], welcome: ['.welcome on  |  .welcome off', 'Sapaan member masuk/keluar (admin)'],
    antilink: ['.antilink on  |  .antilink off', 'Hapus pesan berisi link grup (admin)'], badword: ['.badword add kata  |  del kata  |  list', 'Filter kata kasar (admin)'],
    warn: ['.warn @user', 'Beri peringatan, 3x dikeluarkan (admin)'], warnings: ['.warnings @user', 'Cek jumlah peringatan'],
    resetwarn: ['.resetwarn @user', 'Reset peringatan (admin)'], listwarning: ['.listwarning', 'Daftar member yang diperingatkan'],
    mutemember: ['.mute @user', 'Bisukan member, pesannya dihapus bot (admin)'], unmutemember: ['.unmute @user', 'Cabut bisu (admin)'], listmute: ['.listmute', 'Daftar member dibisukan'],
    banmember: ['.banmember @user', 'Larang member memakai bot di grup ini (admin)'], unbanmember: ['.unbanmember @user', 'Izinkan lagi (admin)'],
    listbanmember: ['.listban', 'Daftar member yang di-ban'], banchat: ['.banchat', 'Matikan bot di grup ini (admin)'], unbanchat: ['.unbanchat', 'Aktifkan bot lagi (admin)'],
    topactive: ['.topactive', 'Top 10 member paling aktif'], sider: ['.sider', 'Member yang tidak chat 7 hari (admin)'],
    whoami: ['.whoami', 'Cek ID kamu, status owner, dan nomor bot'], runtime: ['.runtime', 'Lama bot aktif'], botinfo: ['.botinfo', 'Info bot'], listgroup: ['.listgroup', 'Daftar grup bot (owner)'],
    setbotname: ['.setbotname Shiroine', 'Ubah nama bot (owner)'], setpp: [IMG + '.setpp', 'Ubah foto profil bot (owner)'],
    selfmode: ['.selfmode on  |  .selfmode off', 'Hanya owner yang bisa pakai bot (owner)'], autoread: ['.autoread on  |  .autoread off', 'Otomatis baca pesan (owner)'],
    anticall: ['.anticall on  |  .anticall off', 'Tolak telepon otomatis (owner)'], ban: ['.ban @user', 'Blokir dari bot di semua grup (owner)'], unban: ['.unban @user', 'Buka blokir (owner)'],
    menu: ['.menu  |  .menu tools', 'Daftar menu'],
    ai: ['.ai Halo', 'Tanya AI'], sticker: [IMG.replace('gambar', 'gambar/video') + '.sticker', 'Buat stiker'], brat: ['.brat teks', 'Stiker gaya brat'],
    qc: ['.qc halo', 'Stiker kutipan chat'], iqc: ['.iqc teks', 'Stiker chat gaya iPhone'], toimg: ['Reply stiker: .toimg', 'Stiker jadi gambar'],
    tomp3: ['Reply video/audio: .tomp3', 'Video/audio jadi MP3'], tovn: ['Reply video/audio: .tovn', 'Jadi voice note'],
    sa: ['Reply video: .sa', 'Ambil suara video dan kirim sebagai voice note WhatsApp'],
    cuaca: ['.cuaca Jakarta', 'Cuaca suatu kota'], ghstalk: ['.ghstalk torvalds', 'Info akun GitHub'], tagall: ['.tagall pesan', 'Tag semua member (admin)'],
    bc: ['.bc pesan', 'Broadcast ke semua grup (owner)'], selftest: ['.selftest', 'Tes fitur bot (owner)'], ping: ['.ping', 'Cek kecepatan respon'], stats: ['.stats', 'Statistik bot'],
};
INFO.help = ['.help calc', 'Cara pakai sebuah command'];
Object.assign(INFO, {
    truth: ['.truth', 'Pertanyaan truth acak'], dare: ['.dare', 'Tantangan dare acak'], quote: ['.quote', 'Kutipan acak'],
    ship: ['.ship @user', 'Cek kecocokan dengan seseorang'], kick: ['.kick @user', 'Keluarkan member (admin)'],
    promote: ['.promote @user', 'Jadikan admin (admin)'], demote: ['.demote @user', 'Turunkan dari admin (admin)'],
    wiki: ['.wiki Jakarta', 'Cari di Wikipedia'], translate: ['.translate Hello, how are you?', 'Terjemahkan teks'],
    setwelcome: ['.setwelcome Halo @user, selamat datang di @group!', 'Atur pesan sambutan (admin)'],
    setgoodbye: ['.setgoodbye Sampai jumpa @user!', 'Atur pesan perpisahan (admin)'],
    resetwelcome: ['.resetwelcome', 'Kembalikan pesan sambutan default (admin)'], resetgoodbye: ['.resetgoodbye', 'Kembalikan pesan perpisahan default (admin)'],
    smeme: [IMG + '.smeme Teks Atas | Teks Bawah', 'Buat meme dari gambar'], tourl: [IMG + '.tourl', 'Upload gambar jadi link'],
    tt: ['.tt https://vm.tiktok.com/...', 'Download video TikTok'], yt: ['.yt https://youtu.be/...', 'Download video YouTube'],
});

const norm = (s) => String(s || '').toLowerCase().replace(/[\s_-]/g, '');
const catOf = (name, c) => LEGACY[name] || c.category || 'OTHER';
const isOwner = (name, c) => !!c.owner || LEGACY_OWNER.has(name);
const infoOf = (name, c) => INFO[name] || INFO[c.name];

// Kumpulkan semua command yang tampil, dikelompokkan per kategori
function collect() {
    const cats = {};
    let total = 0;
    for (const [name, c] of global.commandRegistry) {
        if (HIDDEN.has(name)) continue;
        (cats[catOf(name, c)] ??= []).push({ name, c });
        total++;
    }
    for (const k of Object.keys(cats)) cats[k].sort((a, b) => a.name.localeCompare(b.name));
    const keys = [...ORDER.filter(k => cats[k]), ...Object.keys(cats).filter(k => !ORDER.includes(k))];
    return { cats, keys, total };
}

const title = (k, n) => { const [icon, label] = CAT[k] || ['📦', k]; return `╭─〔 ${icon} ${label} · ${n} 〕`; };
const END = '╰──────────';

// Bagi teks panjang jadi beberapa pesan (batas aman WhatsApp)
function chunk(lines, max = 3500) {
    const out = []; let cur = '';
    for (const l of lines) {
        if (cur && (cur + '\n' + l).length > max) { out.push(cur); cur = l; } else cur = cur ? cur + '\n' + l : l;
    }
    if (cur) out.push(cur);
    return out;
}

// Daftar lengkap: satu nama per baris (seperti menu bot pada umumnya)
function fullLines(cats, keys) {
    const lines = [];
    keys.forEach((k, i) => {
        if (i) lines.push('');
        lines.push(title(k, cats[k].length));
        for (const { name, c } of cats[k]) lines.push(`│ .${name}${isOwner(name, c) ? ' 🔒' : ''}`);
        lines.push(END);
    });
    return lines;
}

// Satu kategori: lengkap dengan alias, deskripsi, dan contoh
function detailLines(k, list) {
    const lines = [title(k, list.length)];
    const skip = new Set();
    for (const { name, c } of list) {
        if (skip.has(name)) continue;
        const aliases = (c.aliases || []).filter(a => list.some(x => x.name === a) && a !== name);
        aliases.forEach(a => skip.add(a));
        // alias yang induknya ikut tampil digabung ke baris induk
        if (c.name !== name && list.some(x => x.name === c.name)) continue;
        lines.push(`│ .${name}${aliases.length ? ' (' + aliases.map(a => '.' + a).join(' ') + ')' : ''}${isOwner(name, c) ? ' 🔒' : ''}`);
        const inf = infoOf(name, c);
        if (inf) { lines.push(`│   ↳ ${inf[1]}`); lines.push(`│   ✎ ${inf[0]}`); }
    }
    lines.push(END);
    return lines;
}

function helpText(name) {
    const c = global.commandRegistry.get(name);
    if (!c || HIDDEN.has(name)) return null;
    const inf = infoOf(name, c);
    const names = [c.name, ...(c.aliases || [])].filter(n => !HIDDEN.has(n) && n !== name);
    const [icon, label] = CAT[catOf(name, c)] || ['📦', 'LAINNYA'];
    return [`📖 *.${name}*${isOwner(name, c) ? ' 🔒' : ''}`, '', inf ? `Fungsi : ${inf[1]}` : null, `Kategori : ${icon} ${label}`, names.length ? `Alias : ${names.map(n => '.' + n).join(' ')}` : null, inf ? `Contoh : ${inf[0]}` : null].filter(x => x !== null).join('\n');
}

module.exports = {
    name: 'menu', aliases: ['help'], category: 'GENERAL',
    execute: async (sock, msg, args) => {
        const jid = msg.key.remoteJid;
        const send = (text, quoted = false) => sock.sendMessage(jid, { text }, quoted ? { quoted: msg } : undefined);
        const sub = norm(args[0]);
        const { cats, keys, total } = collect();

        // .help <command>  (atau .menu <command> kalau bukan nama kategori)
        const isCat = keys.some(k => norm(k) === sub) || ['group', 'grup'].includes(sub);
        if (sub && (msg.command === 'help' || !isCat)) {
            const h = helpText(args[0].toLowerCase().replace(/^\./, ''));
            if (h) return send(h, true);
            if (!isCat) return send(`❌ Kategori / command *${args[0]}* tidak ditemukan.\n\nKategori:\n${keys.map(k => '• ' + k.toLowerCase().replace('_', ' ')).join('\n')}`, true);
        }

        // .menu <kategori>
        if (sub) {
            const wanted = ['group', 'grup'].includes(sub) ? keys.filter(k => k.startsWith('GROUP')) : keys.filter(k => norm(k) === sub);
            const lines = wanted.flatMap((k, i) => (i ? [''] : []).concat(detailLines(k, cats[k])));
            const parts = chunk(lines);
            for (let i = 0; i < parts.length; i++) await send(parts[i], i === 0);
            return;
        }

        // .menu (lengkap)
    const pfx = global.PREFIX || '!';
    const botName = process.env.BOT_NAME || sock.user?.name || 'BOT';
    const readMore = String.fromCharCode(8206).repeat(4001);
    const head = [
        `╭━━〔 🤖 ${botName} 〕━━`,
        `┃ ⏱️ Runtime : ${runtime((Date.now() - global.botStart) / 1000)}`,
        `┃ 📦 Command : ${total}`,
        `┃ ⌨️ Prefix  : ${pfx}`,
        `┃ 🔰 Mode    : ${data.settings.self ? 'Self' : 'Public'}`,
        '╰━━━━━━━━━━━━━━',
        '',
        `📖 ${pfx}menu <kategori> → detail + contoh`,
        `📖 ${pfx}help <command> → cara pakai`,
    ].join('\n');
    const body = fullLines(cats, keys).join('\n').replace(/│ ./g, '│ ' + pfx);
    const foot = '\n\n🔒 = khusus owner\n💡 Contoh: ' + pfx + 'menu tools  |  ' + pfx + 'help calc';
    const fullText = head + '\n' + readMore + '\n' + body + foot;

    let thumbUrl = 'https://nekos.best/api/v2/waifu/0001.png';
    try { thumbUrl = await animeimg(); } catch (e) {}

    await sock.sendMessage(jid, {
        text: fullText,
        contextInfo: {
            externalAdReply: {
                title: botName,
                body: 'Aktif ' + runtime((Date.now() - global.botStart) / 1000) + ' • ' + total + ' Perintah',
                thumbnailUrl: thumbUrl,
                sourceUrl: 'https://github.com/Dzenarchv2/Wabot',
                mediaType: 1,
                renderLargerThumbnail: true
            }
        }
    }, { quoted: msg });
  }
};
