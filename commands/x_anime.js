const { reply, fetchJson, fetchBuffer, mediaTarget } = require('../lib/util');

const clean = (s = '', n = 450) => {
    const t = s.replace(/<[^>]+>/g, ' ').replace(/~!.*?!~/gs, '').replace(/\s+/g, ' ').trim();
    return t.length > n ? t.slice(0, n) + '...' : t;
};
const sendImg = (sock, msg, url, caption) => sock.sendMessage(msg.key.remoteJid, { image: { url }, caption }, { quoted: msg });
const fail = (sock, msg) => reply(sock, msg, '❌ Gagal mengambil data. Coba lagi nanti.');

// --- gambar acak ---
const nekos = (name, aliases, cat, label) => ({
    name, aliases, category: 'WAIFU',
    execute: async (sock, msg) => {
        try {
            const r = (await fetchJson(`https://nekos.best/api/v2/${cat}`)).results[0];
            await sendImg(sock, msg, r.url, `${label}${r.artist_name ? '\n🎨 ' + r.artist_name : ''}`);
        } catch (e) { await fail(sock, msg); }
    }
});
const waifuim = (name, aliases, tag, label) => ({
    name, aliases, category: 'WAIFU',
    execute: async (sock, msg) => {
        try {
            const j = await fetchJson(`https://api.waifu.im/search?included_tags=${tag}&is_nsfw=false`);
            await sendImg(sock, msg, j.images[0].url, label);
        } catch (e) { await fail(sock, msg); }
    }
});
const wallhaven = async (sock, msg, q) => {
    try {
        const j = await fetchJson(`https://wallhaven.cc/api/v1/search?q=${encodeURIComponent(q)}&purity=100&categories=010&sorting=random`);
        if (!j.data?.length) return reply(sock, msg, '❌ Tidak ada hasil.');
        await sendImg(sock, msg, j.data[0].path, `🖼️ ${q}\n${j.data[0].url}`);
    } catch (e) { await fail(sock, msg); }
};

// --- AniList ---
async function anilist(query, variables) {
    const r = await fetch('https://graphql.anilist.co', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(15000),
    });
    const j = await r.json();
    if (j.errors) throw new Error(j.errors[0].message);
    return j.data;
}
const MEDIA_Q = `query($s:String,$t:MediaType){Media(search:$s,type:$t){title{romaji english native} format status episodes chapters averageScore genres seasonYear description(asHtml:false) coverImage{extraLarge} siteUrl}}`;
const mediaCmd = (name, aliases, type) => ({
    name, aliases, category: 'ANIMANGA',
    execute: async (sock, msg) => {
        if (!msg.q) return reply(sock, msg, `❌ Contoh: .${name} Naruto`);
        try {
            const m = (await anilist(MEDIA_Q, { s: msg.q, t: type })).Media;
            const cap = `📺 *${m.title.english || m.title.romaji}*\n${m.title.native || ''}\n\nTipe: ${m.format || '-'} | Status: ${m.status || '-'}\n${type === 'ANIME' ? 'Episode: ' + (m.episodes || '?') : 'Chapter: ' + (m.chapters || '?')} | Tahun: ${m.seasonYear || '-'}\nSkor: ${m.averageScore ? m.averageScore + '/100' : '-'}\nGenre: ${m.genres.join(', ') || '-'}\n\n${clean(m.description)}\n\n${m.siteUrl}`;
            await sendImg(sock, msg, m.coverImage.extraLarge, cap);
        } catch (e) { await reply(sock, msg, '❌ Tidak ditemukan.'); }
    }
});

const DAYS = { senin: 'monday', selasa: 'tuesday', rabu: 'wednesday', kamis: 'thursday', jumat: 'friday', sabtu: 'saturday', minggu: 'sunday' };

module.exports = [
    nekos('waifu', [], 'waifu', '💖 Waifu'),
    nekos('neko', [], 'neko', '🐱 Neko'),
    nekos('kitsune', [], 'kitsune', '🦊 Kitsune'),
    nekos('husbu', ['husbando'], 'husbando', '💙 Husbando'),
    waifuim('maid', [], 'maid', '🧹 Maid'),
    waifuim('schoolgirl', ['uniform'], 'uniform', '🎒 Seragam'),
    {
        name: 'animewallpaper', aliases: ['animewall'], category: 'WAIFU',
        execute: async (sock, msg) => wallhaven(sock, msg, 'anime')
    },
    {
        name: 'wallhaven', category: 'SEARCH',
        execute: async (sock, msg) => msg.q ? wallhaven(sock, msg, msg.q) : reply(sock, msg, '❌ Contoh: .wallhaven mountain')
    },
    mediaCmd('anime', ['anilist'], 'ANIME'),
    mediaCmd('manga', [], 'MANGA'),
    {
        name: 'character', aliases: ['chara', 'karakter'], category: 'ANIMANGA',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .character Naruto Uzumaki');
            try {
                const c = (await anilist(`query($s:String){Character(search:$s){name{full native} gender age description(asHtml:false) image{large} favourites siteUrl}}`, { s: msg.q })).Character;
                await sendImg(sock, msg, c.image.large, `👤 *${c.name.full}*\n${c.name.native || ''}\n\nGender: ${c.gender || '-'} | Umur: ${c.age || '-'}\nFavorit: ${c.favourites}\n\n${clean(c.description)}\n\n${c.siteUrl}`);
            } catch (e) { await reply(sock, msg, '❌ Karakter tidak ditemukan.'); }
        }
    },
    {
        name: 'myanimelist', aliases: ['mal'], category: 'ANIMANGA',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .mal One Piece');
            try {
                const a = (await fetchJson(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(msg.q)}&limit=1&sfw=true`)).data[0];
                if (!a) return reply(sock, msg, '❌ Tidak ditemukan.');
                await sendImg(sock, msg, a.images.jpg.large_image_url, `📺 *${a.title}*\n${a.title_japanese || ''}\n\nSkor: ${a.score || '-'} | Rank: #${a.rank || '-'}\nEpisode: ${a.episodes || '?'} | Status: ${a.status}\nGenre: ${a.genres.map(g => g.name).join(', ') || '-'}\n\n${clean(a.synopsis)}\n\n${a.url}`);
            } catch (e) { await fail(sock, msg); }
        }
    },
    {
        name: 'jadwalanime', category: 'ANIMANGA',
        execute: async (sock, msg, args) => {
            const today = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Jakarta' }).toLowerCase();
            const day = DAYS[(args[0] || '').toLowerCase()] || today;
            try {
                const j = await fetchJson(`https://api.jikan.moe/v4/schedules?filter=${day}&limit=15&sfw=true`);
                const list = j.data.map((a, i) => `${i + 1}. ${a.title}${a.broadcast?.time ? ' (' + a.broadcast.time + ' JST)' : ''}`);
                await reply(sock, msg, `📅 *Jadwal anime (${day})*\n\n${list.join('\n') || 'Tidak ada data.'}`);
            } catch (e) { await fail(sock, msg); }
        }
    },
    {
        name: 'whatanime', aliases: ['wait'], category: 'ANIMANGA',
        execute: async (sock, msg) => {
            const target = mediaTarget(msg, ['imageMessage']);
            if (!target) return reply(sock, msg, '❌ Kirim screenshot anime dengan caption .whatanime, atau reply gambarnya.');
            try {
                const buf = await sock.downloadMedia(target);
                const r = await fetch('https://api.trace.moe/search?anilistInfo', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: buf, signal: AbortSignal.timeout(30000) });
                const best = (await r.json()).result?.[0];
                if (!best) return reply(sock, msg, '❌ Anime tidak ditemukan.');
                const t = best.anilist?.title || {};
                const sec = Math.floor(best.from), mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(sec % 60).padStart(2, '0');
                const sim = (best.similarity * 100).toFixed(1);
                const cap = `🔎 *${t.romaji || t.native || 'Tidak diketahui'}*\nEpisode: ${best.episode ?? '?'}\nWaktu: ${mm}:${ss}\nKemiripan: ${sim}%${best.similarity < 0.85 ? '\n⚠️ Kemiripan rendah, hasil mungkin salah.' : ''}`;
                if (best.video) await sock.sendMessage(msg.key.remoteJid, { video: { url: best.video }, caption: cap }, { quoted: msg });
                else await reply(sock, msg, cap);
            } catch (e) { await fail(sock, msg); }
        }
    },
];
