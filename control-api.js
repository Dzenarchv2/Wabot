const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { readWebSettings, writeWebSettings } = require('./lib/web-settings');

const execFileAsync = promisify(execFile);
const PORT = Number(process.env.CONTROL_PORT || 3100);
const TOKEN = process.env.WABOT_CONTROL_TOKEN || '';
const SYSTEMCTL = process.env.SYSTEMCTL_PATH || '/usr/bin/systemctl';
const SUDO = process.env.SUDO_PATH || '/usr/bin/sudo';
const SESSION_ROOT = process.env.WABOT_SESSION_ROOT || '/var/lib/wabot/users';
const MAX_ACTIVE_SESSIONS = 2;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let sessionOperation = Promise.resolve();

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error('CONTROL_PORT harus berupa port yang valid.');
}
if (TOKEN.length < 32) {
    throw new Error('WABOT_CONTROL_TOKEN wajib diisi dengan token acak minimal 32 karakter.');
}

function sendJson(res, status, body) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
    });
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

function getSession(userId) {
    if (typeof userId !== 'string' || !UUID_PATTERN.test(userId)) {
        throw new Error('ID akun tidak valid.');
    }
    const directory = path.resolve(SESSION_ROOT, userId);
    if (!directory.startsWith(`${path.resolve(SESSION_ROOT)}${path.sep}`)) {
        throw new Error('ID akun tidak valid.');
    }
    return {
        directory,
        authDirectory: path.join(directory, 'auth_info'),
        settingsFile: path.join(directory, 'web-settings.json'),
        statusFile: path.join(directory, 'status.json'),
        envFile: path.join(directory, 'session.env'),
        unit: `wabot-user@${userId}.service`,
    };
}

async function systemctl(args, timeout = 10000) {
    return execFileAsync(SYSTEMCTL, args, { timeout, maxBuffer: 1024 * 1024 });
}

async function isActive(unit) {
    try {
        const { stdout } = await systemctl(['is-active', unit], 5000);
        return stdout.trim() === 'active';
    } catch (error) {
        if ([3, 4].includes(error.code)) return false;
        throw error;
    }
}

async function activeSessionCount() {
    try {
        const { stdout } = await systemctl([
            'list-units',
            '--type=service',
            '--state=active,activating',
            '--no-legend',
            '--plain',
            'wabot-user@*.service',
        ], 5000);
        return stdout.split('\n').filter((line) => /^wabot-user@[0-9a-f-]+\.service\s/.test(line.trim())).length;
    } catch (error) {
        if (error.code === 1 && !error.stdout) return 0;
        throw error;
    }
}

async function runAsRoot(args, timeout = 20000) {
    return execFileAsync(SUDO, [SYSTEMCTL, ...args], { timeout, maxBuffer: 1024 * 1024 });
}

function readJson(file, fallback) {
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
        if (error.code === 'ENOENT') return fallback;
        throw error;
    }
}

function writeJson(file, value) {
    const temporary = `${file}.tmp`;
    fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
    fs.chmodSync(temporary, 0o600);
    fs.renameSync(temporary, file);
}

function readSessionPhone(envFile) {
    try {
        const line = fs.readFileSync(envFile, 'utf8').split('\n').find((entry) => entry.startsWith('PAIRING_NUMBER='));
        return line?.slice('PAIRING_NUMBER='.length) || '';
    } catch (error) {
        if (error.code === 'ENOENT') return '';
        throw error;
    }
}

function writeSessionEnvironment(session, phone) {
    const entries = {
        OWNER_NUMBER: phone,
        OWNER_IDS: '',
        PAIRING_NUMBER: phone,
        WABOT_AUTH_DIR: session.authDirectory,
        WABOT_DATA_FILE: path.join(session.directory, 'data.json'),
        WABOT_DATABASE_FILE: path.join(session.directory, 'database.json'),
        WABOT_SETTINGS_FILE: session.settingsFile,
        WABOT_STATUS_FILE: session.statusFile,
    };
    const contents = Object.entries(entries).map(([key, value]) => `${key}=${value}`).join('\n');
    const temporary = `${session.envFile}.tmp`;
    fs.writeFileSync(temporary, `${contents}\n`, { mode: 0o600 });
    fs.chmodSync(temporary, 0o600);
    fs.renameSync(temporary, session.envFile);
}

function queueSessionOperation(operation) {
    const current = sessionOperation.then(operation, operation);
    sessionOperation = current.catch(() => {});
    return current;
}

async function sessionStatus(userId) {
    const session = getSession(userId);
    const running = await isActive(session.unit);
    const activeSessions = await activeSessionCount();
    const status = readJson(session.statusFile, { state: running ? 'starting' : 'disconnected' });
    const settings = readWebSettings({}, session.settingsFile);
    const qrIsFresh = status.qr && status.qrUpdatedAt &&
        Date.now() - status.qrUpdatedAt < 45000;

    return {
        state: running ? status.state || 'connecting' : 'disconnected',
        running,
        connected: Boolean(running && status.connected),
        phoneNumber: readSessionPhone(session.envFile),
        connectedNumber: running ? status.connectedNumber || null : null,
        pairingCode: running ? status.pairingCode || null : null,
        qr: running && qrIsFresh ? status.qr : null,
        qrUpdatedAt: status.qrUpdatedAt || null,
        updatedAt: status.updatedAt || null,
        activeSessions,
        maxActiveSessions: MAX_ACTIVE_SESSIONS,
        settings,
    };
}

async function handleControl(body) {
    const session = getSession(body.userId);

    if (body.action === 'pair' || body.action === 'start') {
        return queueSessionOperation(async () => {
            const phone = typeof body.phoneNumber === 'string'
                ? body.phoneNumber.replace(/[\s()+-]/g, '')
                : '';
            const currentPhone = readSessionPhone(session.envFile);
            const existingAuth = fs.existsSync(session.authDirectory) &&
                fs.readdirSync(session.authDirectory).length > 0;
            if (!/^[1-9]\d{9,14}$/.test(phone) && !currentPhone) {
                throw new Error('Masukkan nomor WhatsApp dengan kode negara, hanya angka.');
            }
            const targetPhone = phone || currentPhone;
            if (!/^[1-9]\d{9,14}$/.test(targetPhone)) {
                throw new Error('Nomor WhatsApp tidak valid.');
            }
            if (currentPhone && currentPhone !== targetPhone && existingAuth) {
                throw new Error('Putuskan sesi WhatsApp lama sebelum mengganti nomor.');
            }

            const active = await isActive(session.unit);
            if (!active && await activeSessionCount() >= MAX_ACTIVE_SESSIONS) {
                throw new Error('Batas dua bot WhatsApp yang berjalan bersamaan sudah tercapai.');
            }

            fs.mkdirSync(SESSION_ROOT, { recursive: true, mode: 0o700 });
            fs.chmodSync(SESSION_ROOT, 0o700);
            fs.mkdirSync(session.directory, { recursive: true, mode: 0o700 });
            fs.chmodSync(session.directory, 0o700);
            writeSessionEnvironment(session, targetPhone);
            const settings = readWebSettings({}, session.settingsFile);
            writeJson(session.settingsFile, settings);
            writeJson(session.statusFile, {
                state: existingAuth ? 'starting' : 'pairing',
                connected: false,
                qr: null,
                pairingCode: null,
                updatedAt: new Date().toISOString(),
            });
            await runAsRoot(['enable', '--now', session.unit]);
            return { ok: true, ...(await sessionStatus(body.userId)) };
        });
    }

    if (body.action === 'stop') {
        return queueSessionOperation(async () => {
            await runAsRoot(['disable', '--now', session.unit]);
            writeJson(session.statusFile, { state: 'disconnected', connected: false, qr: null, pairingCode: null });
            return { ok: true, ...(await sessionStatus(body.userId)) };
        });
    }

    if (body.action === 'restart') {
        return queueSessionOperation(async () => {
            if (!fs.existsSync(session.envFile)) {
                throw new Error('Hubungkan nomor WhatsApp terlebih dahulu.');
            }
            await runAsRoot(['restart', session.unit]);
            return { ok: true, ...(await sessionStatus(body.userId)) };
        });
    }

    if (body.action === 'disconnect') {
        return queueSessionOperation(async () => {
            await runAsRoot(['disable', '--now', session.unit]);
            fs.rmSync(session.authDirectory, { recursive: true, force: true });
            fs.rmSync(session.envFile, { force: true });
            writeJson(session.statusFile, { state: 'disconnected', connected: false, qr: null, pairingCode: null });
            return { ok: true, ...(await sessionStatus(body.userId)) };
        });
    }

    if (body.action === 'settings') {
        return queueSessionOperation(async () => {
            const settings = writeWebSettings(
                { prefix: body.prefix, self: body.self },
                session.settingsFile
            );
            if (await isActive(session.unit)) await runAsRoot(['restart', session.unit]);
            return { ok: true, settings, ...(await sessionStatus(body.userId)) };
        });
    }

    throw new Error('Aksi tidak diizinkan.');
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (!authorized(req)) return sendJson(res, 401, { error: 'Tidak diizinkan.' });

    try {
        if (req.method === 'GET' && url.pathname === '/api/status') {
            const userId = url.searchParams.get('userId');
            return sendJson(res, 200, await sessionStatus(userId));
        }

        if (req.method === 'POST' && url.pathname === '/api/control') {
            const body = await readBody(req);
            if (!body || typeof body !== 'object' || Array.isArray(body)) {
                return sendJson(res, 400, { error: 'Format permintaan tidak valid.' });
            }
            const result = await handleControl(body);
            return sendJson(res, 200, result);
        }

        return sendJson(res, 404, { error: 'Endpoint tidak ditemukan.' });
    } catch (error) {
        console.error('[control-api]', error);
        const knownClientError = [
            'ID akun tidak valid.',
            'Permintaan terlalu besar.',
            'Format JSON tidak valid.',
            'Masukkan nomor WhatsApp dengan kode negara, hanya angka.',
            'Nomor WhatsApp tidak valid.',
            'Putuskan sesi WhatsApp lama sebelum mengganti nomor.',
            'Batas dua bot WhatsApp yang berjalan bersamaan sudah tercapai.',
            'Hubungkan nomor WhatsApp terlebih dahulu.',
            'Aksi tidak diizinkan.',
            'Prefix bot di web-settings.json tidak valid.',
            'Pengaturan bot tidak valid.',
        ].includes(error.message);
        const status = knownClientError ? (
            error.message.startsWith('Batas dua') || error.message.startsWith('Putuskan sesi') ? 409 : 400
        ) : 500;
        return sendJson(res, status, {
            error: knownClientError ? error.message : 'Kontrol Wabot gagal.',
        });
    }
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`Wabot control API berjalan di 127.0.0.1:${PORT}`);
});
