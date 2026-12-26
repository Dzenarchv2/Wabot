// api.js - Wabot v2.0.0 - Anime API + Static Web Server
// Optimasi: caching, rate limiting, error handling yang lebih baik, timeout

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const WEB_DIR = path.join(__dirname, 'website');
const CACHE_TTL = Number(process.env.API_CACHE_TTL || 60000); // 1 menit default
const RATE_LIMIT_WINDOW = Number(process.env.API_RATE_LIMIT_WINDOW || 60000); // 1 menit
const RATE_LIMIT_MAX = Number(process.env.API_RATE_LIMIT_MAX || 60); // 60 request per menit

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
};

// Simple in-memory cache
const cache = new Map();
function cacheGet(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}
function cacheSet(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
  if (cache.size > 500) {
    // Hapus entri terlama sederhana
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
}

// Rate limiter sederhana per IP
const rateLimit = new Map();
function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimit.get(ip) || { count: 0, reset: now + RATE_LIMIT_WINDOW };
  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + RATE_LIMIT_WINDOW;
  }
  entry.count++;
  rateLimit.set(ip, entry);
  return entry.count <= RATE_LIMIT_MAX;
}

function sendJson(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

async function searchAnime(q) {
  const cacheKey = `anime:search:${q.toLowerCase()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const query = `query($s:String){Page(perPage:5){media(search:$s,type:ANIME){id title{romaji english} coverImage{extraLarge} bannerImage siteUrl}}}`;
  const r = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { s: q } }),
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`AniList API error: ${r.status}`);
  const d = await r.json();
  const results = d.data.Page.media.map((m) => ({
    id: m.id,
    title: m.title.english || m.title.romaji,
    thumbnail: m.coverImage?.extraLarge || null,
    banner: m.bannerImage || null,
    url: m.siteUrl,
  }));
  cacheSet(cacheKey, results);
  return results;
}

const server = http.createServer(async (req, res) => {
  const ip = req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return sendJson(res, 429, { ok: false, error: 'Terlalu banyak request, coba lagi nanti.' });
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    // GET /api/anime/random
    if (url.pathname === '/api/anime/random') {
      const cacheKey = 'anime:random';
      const cached = cacheGet(cacheKey);
      if (cached) return sendJson(res, 200, cached);

      const r = await fetch('https://api.waifu.pics/sfw/waifu', {
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw new Error(`Waifu.pics error: ${r.status}`);
      const d = await r.json();
      const result = { ok: true, url: d.url };
      cacheSet(cacheKey, result);
      return sendJson(res, 200, result);
    }

    // GET /api/anime/search?q=naruto
    if (url.pathname === '/api/anime/search') {
      const q = url.searchParams.get('q');
      if (!q) return sendJson(res, 400, { ok: false, error: 'Parameter q wajib diisi' });
      const results = await searchAnime(q);
      return sendJson(res, 200, { ok: true, results });
    }

    // GET /api/ping
    if (url.pathname === '/api/ping') {
      return sendJson(res, 200, { ok: true, uptime: process.uptime() });
    }

    // GET /api/health
    if (url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, uptime: process.uptime() });
    }

    // Web statis (opsional): taruh file di folder ./website
    if (fs.existsSync(WEB_DIR)) {
      let filePath = path.normalize(
        path.join(WEB_DIR, url.pathname === '/' ? 'index.html' : url.pathname)
      );
      if (
        filePath.startsWith(WEB_DIR + path.sep) &&
        fs.existsSync(filePath) &&
        fs.statSync(filePath).isFile()
      ) {
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
        });
        return fs.createReadStream(filePath).pipe(res);
      }
    }

    sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (e) {
    console.error('[API] Error:', e.message);
    sendJson(res, 500, { ok: false, error: 'Server error' });
  }
});

server.listen(PORT, () => {
  console.log(`🌐 API Wabot jalan di http://localhost:${PORT}`);
});

module.exports = { server };
