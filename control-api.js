const http = require('http');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { readWebSettings, writeWebSettings } = require('./lib/web-settings');

const execFileAsync = promisify(execFile);
const PORT = Number(process.env.CONTROL_PORT || 3100);
const TOKEN = process.env.WABOT_CONTROL_TOKEN || '';
const SYSTEMCTL = process.env.SYSTEMCTL_PATH || '/usr/bin/systemctl';
const SUDO = process.env.SUDO_PATH || '/usr/bin/sudo';
const SERVICE = 'wabot.service';

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error('CONTROL_PORT harus berupa port yang valid.');
}
if (TOKEN.length < 32) {
    throw new Error('WABOT_CONTROL_TOKEN wajib diisi dengan token acak minimal 32 karakter.');
}

function sendJson(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
}

function authorized(req) {
    const provided = req.headers.authorization?.replace(/^Bearer\s+/i, '') || '';
    const expectedBuffer = Buffer.from(TOKEN);
    const providedBuffer = Buffer.from(provided);
    return expectedBuffer.length === providedBuffer.length &&
        crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        let tooLarge = false;
        req.on('data', (chunk) => {
            if (tooLarge) return;
            body += chunk;
            if (body.length > 4096) {
                tooLarge = true;
                body = '';
            }
        });
        req.on('end', () => {
            if (tooLarge) return reject(new Error('Permintaan terlalu besar.'));
            try {
                resolve(JSON.parse(body || '{}'));
            } catch {
                reject(new Error('Format JSON tidak valid.'));
            }
        });
        req.on('error', reject);
    });
}

async function serviceState() {
    try {
        const { stdout } = await execFileAsync(SYSTEMCTL, ['is-active', SERVICE], { timeout: 5000 });
        return stdout.trim();
    } catch (error) {
        if (error.code === 3 || error.code === 4) return (error.stdout || '').trim() || 'inactive';
        throw error;
    }
}

async function runServiceAction(action) {
    if (!['start', 'stop', 'restart'].includes(action)) {
        throw new Error('Aksi tidak diizinkan.');
    }
    await execFileAsync(SUDO, [SYSTEMCTL, action, SERVICE], { timeout: 15000 });
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (!authorized(req)) return sendJson(res, 401, { error: 'Tidak diizinkan.' });

    try {
        if (req.method === 'GET' && url.pathname === '/api/status') {
            const state = await serviceState();
            return sendJson(res, 200, { state, running: state === 'active', settings: readWebSettings() });
        }

        if (req.method === 'POST' && url.pathname === '/api/control') {
            const body = await readBody(req);
            if (!body || typeof body !== 'object' || Array.isArray(body)) {
                return sendJson(res, 400, { error: 'Format permintaan tidak valid.' });
            }
            if (body.action === 'settings') {
                const settings = writeWebSettings({ prefix: body.prefix, self: body.self });
                const state = await serviceState();
                if (state === 'active') await runServiceAction('restart');
                return sendJson(res, 200, { ok: true, settings, restarted: state === 'active' });
            }

            await runServiceAction(body.action);
            const state = await serviceState();
            return sendJson(res, 200, { ok: true, state, running: state === 'active' });
        }

        return sendJson(res, 404, { error: 'Endpoint tidak ditemukan.' });
    } catch (error) {
        console.error('[control-api]', error);
        const status = error.message === 'Format JSON tidak valid.' ||
            error.message === 'Permintaan terlalu besar.' ||
            error.message === 'Aksi tidak diizinkan.' ? 400 : 500;
        return sendJson(res, status, { error: status === 400 ? error.message : 'Kontrol Wabot gagal.' });
    }
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`Wabot control API berjalan di 127.0.0.1:${PORT}`);
});
