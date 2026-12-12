// api.js - API anime thumbnail + (opsional) web statis dari folder ./website
// Tanpa dependency tambahan (pakai http bawaan Node).
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
// Isi dengan domain websitemu biar API cuma bisa dipanggil dari situ,
// contoh: ALLOWED_ORIGIN=https://websitemu.pages.dev
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const WEB_DIR = path.join(__dirname, 'website');

const MIME = {
    '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
    '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp'
};

function sendJson(res, code, data) {
    res.writeHead(code, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN
    });
    res.end(JSON.stringify(data));
}

// Cari anime via AniList (gratis, tanpa API key)
async function searchAnime(q) {
    const query = `query($s:String){Page(perPage:5){media(search:$s,type:ANIME){
        id title{romaji english} coverImage{extraLarge} bannerImage siteUrl}}}`;
    const r = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: { s: q } })
    });
    const d = await r.json();
    return d.data.Page.media.map(m => ({
        id: m.id,
        title: m.title.english || m.title.romaji,
        thumbnail: m.coverImage.extraLarge,
        banner: m.bannerImage,
        url: m.siteUrl
    }));
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
            'Access-Control-Allow-Methods': 'GET',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        return res.end();
    }

    try {
        // GET /api/anime/random  -> gambar anime acak
        if (url.pathname === '/api/anime/random') {
            const r = await fetch('https://api.waifu.pics/sfw/waifu');
            const d = await r.json();
            return sendJson(res, 200, { ok: true, url: d.url });
        }

        // GET /api/anime/search?q=naruto  -> thumbnail + info anime
        if (url.pathname === '/api/anime/search') {
            const q = url.searchParams.get('q');
            if (!q) return sendJson(res, 400, { ok: false, error: 'Parameter q wajib diisi' });
            return sendJson(res, 200, { ok: true, results: await searchAnime(q) });
        }

        if (url.pathname === '/api/ping') {
            return sendJson(res, 200, { ok: true, uptime: process.uptime() });
        }

        // Web statis (opsional): taruh file websitemu di folder ./website
        if (fs.existsSync(WEB_DIR)) {
            let file = path.normalize(path.join(WEB_DIR, url.pathname === '/' ? 'index.html' : url.pathname));
            if (file.startsWith(WEB_DIR) && fs.existsSync(file) && fs.statSync(file).isFile()) {
                res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
                return fs.createReadStream(file).pipe(res);
            }
        }

        sendJson(res, 404, { ok: false, error: 'Not found' });
    } catch (e) {
        console.error('[API] Error:', e.message);
        sendJson(res, 500, { ok: false, error: 'Server error' });
    }
});

server.listen(PORT, () => console.log(`🌐 API jalan di http://localhost:${PORT}`));
