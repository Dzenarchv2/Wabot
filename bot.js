const baileys = require("@whiskeysockets/baileys");
const makeWASocket = baileys.default;
const { useMultiFileAuthState, DisconnectReason, downloadMediaMessage, normalizeMessageContent, fetchLatestBaileysVersion } = baileys;
const pino = require("pino");
const fs = require('fs');
const qrcode = require('qrcode-terminal');
const { jidNum } = require('./lib/util');
const games = require('./lib/games');
const hooks = require('./lib/hooks');
const { readWebSettings } = require('./lib/web-settings');

const data = require('./lib/data');
const webSettings = readWebSettings({ self: data.settings.self });
data.settings.self = webSettings.self;
const PREFIX = webSettings.prefix;
global.PREFIX = PREFIX;
const OWNER_NUMBER = process.env.OWNER_NUMBER || "628**********";
const OWNER_IDS = (process.env.OWNER_IDS || "").split(",").map(s => s.trim()).filter(Boolean);
const OWNERS = [OWNER_NUMBER, ...OWNER_IDS];
const PAIRING_NUMBER = process.env.PAIRING_NUMBER || OWNER_NUMBER;
const STATUS_FILE = process.env.WABOT_STATUS_FILE;
global.botStart = Date.now();

function updateSessionStatus(update) {
    if (!STATUS_FILE) return;
    try {
        fs.mkdirSync(require('path').dirname(STATUS_FILE), { recursive: true, mode: 0o700 });
        const previous = (() => {
            try { return JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8')); } catch { return {}; }
        })();
        const next = { ...previous, ...update, updatedAt: new Date().toISOString() };
        const temporary = `${STATUS_FILE}.tmp`;
        fs.writeFileSync(temporary, `${JSON.stringify(next)}\n`, { mode: 0o600 });
        fs.renameSync(temporary, STATUS_FILE);
    } catch (error) {
        console.error('Gagal memperbarui status sesi:', error.message);
    }
}

// Database lama (teks welcome/goodbye dari .setwelcome)
function loadDB() {
    try { return JSON.parse(fs.readFileSync(process.env.WABOT_DATABASE_FILE || './database.json', 'utf-8')); } catch (e) { return {}; }
}

// --- LOAD COMMAND ---
// 1 file boleh berisi 1 command (object) atau banyak command (array). Alias didukung.
const commands = new Map();
for (const file of fs.readdirSync('./commands').filter(f => f.endsWith('.js'))) {
    try {
        const mod = require(`./commands/${file}`);
        for (const c of (Array.isArray(mod) ? mod : [mod])) {
            if (!c || !c.name || typeof c.execute !== 'function') continue;
            for (const n of [c.name, ...(c.aliases || [])]) {
                if (commands.has(n)) console.warn(`⚠️  .${n} ganda, ditimpa oleh commands/${file}`);
                commands.set(n, c);
            }
        }
    } catch (e) {
        console.error(`❌ Gagal memuat commands/${file}: ${e.message}`);
    }
}
global.commandRegistry = commands;
console.log(`✅ Berhasil memuat ${commands.size} command.`);

// Kalau PREFIX bukan '.', tulisan ".namacommand" di semua balasan otomatis ikut berubah
const rewrite = (str) => str.replace(/(^|[\s(|*_`])\.([a-z0-9]+)/gi, (m, pre, n) => commands.has(n.toLowerCase()) ? pre + PREFIX + n : m);
const withPrefix = (c) => {
    if (!c || typeof c !== 'object') return c;
    const o = { ...c };
    if (typeof o.text === 'string') o.text = rewrite(o.text);
    if (typeof o.caption === 'string') o.caption = rewrite(o.caption);
    return o;
};
console.log(`🔰 Prefix: ${PREFIX} | Owner terdaftar: ${OWNERS.join(', ')}`);

function getText(msg) {
    const m = msg.message;
    return m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || '';
}

// Tambah info bantu ke tiap pesan (diambil SEBELUM bot membalas, karena Baileys menghapus contextInfo saat quoted dipakai)
function decorate(msg) {
    const k = msg.key;
    msg.isGroup = k.remoteJid.endsWith('@g.us');
    msg.ids = [...new Set([k.participant, k.participantAlt, msg.isGroup ? null : k.remoteJid, msg.isGroup ? null : k.remoteJidAlt].filter(Boolean).map(jidNum))];
    msg.senderNum = jidNum(k.participantAlt || k.participant || k.remoteJidAlt || k.remoteJid);
    msg.isOwner = !!k.fromMe || msg.ids.some(i => OWNERS.includes(i));
    const inner = Object.values(msg.message).find(v => v && typeof v === 'object' && v.contextInfo);
    const ci = inner?.contextInfo;
    msg.ctx = {
        stanzaId: ci?.stanzaId,
        participant: ci?.participant,
        quotedMessage: ci?.quotedMessage ? (normalizeMessageContent(ci.quotedMessage) || ci.quotedMessage) : null,
        mentionedJid: ci?.mentionedJid || [],
    };
}

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState(process.env.WABOT_AUTH_DIR || './auth_info');

    const { version } = await fetchLatestBaileysVersion();
const sock = makeWASocket({
    version,
        auth: state,
        logger: pino({ level: 'silent' }),
    });

    sock.downloadMedia = (m) => downloadMediaMessage(m, 'buffer', {}, {
        logger: pino({ level: 'silent' }),
        reuploadRequest: sock.updateMediaMessage
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            if (!STATUS_FILE) qrcode.generate(qr, { small: true });
            updateSessionStatus({
                state: 'pairing',
                connected: false,
                qr,
                qrUpdatedAt: Date.now(),
                pairingCode: null,
            });
        }
        if (qr && !sock.authState.creds.registered && !global.reqPairing) {
            global.reqPairing = true;
            try {
                const code = await sock.requestPairingCode(PAIRING_NUMBER);
                updateSessionStatus({ state: 'pairing', pairingCode: code });
                if (!STATUS_FILE) {
                    console.log(`\n=================================`);
                    console.log(`🔑 PAIRING CODE: ${code}`);
                    console.log(`=================================\n`);
                }
            } catch (err) {
                global.reqPairing = false;
                console.log("Gagal minta pairing code:", err);
                updateSessionStatus({ state: 'error', connected: false, error: 'Gagal meminta kode pairing.' });
            }
        }

        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            console.log(`❌ Koneksi terputus. Kode Status: ${statusCode ?? 'Unknown'}`);
            global.reqPairing = false;
            if (statusCode === DisconnectReason.loggedOut) {
                console.log('🚪 Sesi logout. Hapus folder auth_info lalu jalankan ulang untuk pairing baru.');
                updateSessionStatus({ state: 'logged_out', connected: false, qr: null, pairingCode: null });
            } else {
                updateSessionStatus({ state: 'reconnecting', connected: false, qr: null, pairingCode: null });
                setTimeout(startBot, 3000);
            }
        } else if (connection === 'open') {
            const connectedNumber = jidNum(sock.user?.id);
            console.log(`✅ Bot connected to WhatsApp! Nomor bot: ${connectedNumber}`);
            updateSessionStatus({
                state: 'connected',
                connected: true,
                connectedNumber,
                qr: null,
                pairingCode: null,
            });
        } else if (connection === 'connecting') {
            updateSessionStatus({ state: 'connecting', connected: false, error: null });
        }
    });

    // Anti telepon (diatur lewat .anticall)
    sock.ev.on('call', async (calls) => {
        if (!data.settings.anticall) return;
        for (const c of calls) {
            if (c.status === 'offer') { try { await sock.rejectCall(c.id, c.from); } catch (e) {} }
        }
    });

    // --- WELCOME & GOODBYE ---
    sock.ev.on('group-participants.update', async (anu) => {
        try {
            if (data.group(anu.id).welcomeOff) return;
            const metadata = await sock.groupMetadata(anu.id);
            const db = loadDB();
            const currentWelcome = db[anu.id]?.welcome || "👋 Selamat datang @user di grup *@group*!\n\nJangan lupa baca deskripsi ya.";
            const currentGoodbye = db[anu.id]?.goodbye || "👋 Selamat tinggal @user...\n\nSemoga sukses di luar sana.";

            for (const p of anu.participants) {
                const jid = typeof p === 'string' ? p : p.id;
                const userName = jid.split('@')[0];
                const tpl = anu.action === 'add' ? currentWelcome : anu.action === 'remove' ? currentGoodbye : null;
                if (!tpl) continue;
                const teks = tpl.replace(/@user/g, `@${userName}`).replace(/@group/g, metadata.subject);
                await sock.sendMessage(anu.id, { text: teks, mentions: [jid] });
            }
        } catch (err) {
            console.log('Error di event Welcome/Goodbye:', err);
        }
    });

    // --- MESSAGE HANDLER ---
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        for (const msg of messages) {
            try {
                if (!msg.message || msg.key.remoteJid === 'status@broadcast') continue;
                msg.message = normalizeMessageContent(msg.message) || msg.message;
                decorate(msg);
                const text = getText(msg);

                if (data.settings.autoread) sock.readMessages([msg.key]).catch(() => {});

                if (!msg.key.fromMe) {
                    if (await hooks.run(sock, msg, text)) continue;   // antilink, badword, mute, statistik
                    if (!text.startsWith(PREFIX)) { await games.check(sock, msg, text); continue; }
                } else if (!text.startsWith(PREFIX)) continue;

                const args = text.slice(PREFIX.length).trim().split(/ +/);
                const commandName = args.shift().toLowerCase();
                const command = commands.get(commandName);
                if (!command) continue;

                if (!msg.isOwner) {
                    if (data.settings.self) continue;                                                  // mode self
                    if (msg.ids.some(i => data.d.users[i]?.banned)) continue;                          // di-ban owner (.ban)
                    if (msg.isGroup) {
                        const g = data.group(msg.key.remoteJid);
                        if (g.bannedMembers?.some(i => msg.ids.includes(i))) continue;                 // di-ban admin grup
                        if (g.banned && commandName !== 'unbanchat') continue;                         // chat di-ban
                    }
                }
                if (command.owner && !msg.isOwner) {
                    await sock.sendMessage(msg.key.remoteJid, { text: '❌ Khusus owner!' }, { quoted: msg });
                    continue;
                }

                console.log(`📩 ${PREFIX}${commandName} ← ${msg.senderNum} (${msg.isGroup ? 'grup' : 'pribadi'}) owner=${msg.isOwner}`);
                msg.q = text.replace(/^\S+\s*/, '');
                msg.command = commandName;

                let failed = false;
                const proxied = new Proxy(sock, {
                    get(t, p) {
                        if (p === 'sendMessage') return async (jid, content, opts) => {
                            if (typeof content?.text === 'string' && content.text.startsWith('❌')) failed = true;
                            if (PREFIX !== '.') content = withPrefix(content);
                            return t.sendMessage(jid, content, opts);
                        };
                        const v = t[p];
                        return typeof v === 'function' ? v.bind(t) : v;
                    }
                });
                try {
                    await command.execute(proxied, msg, args, text);
                    await sock.sendMessage(msg.key.remoteJid, { react: { text: failed ? '😢' : '👍', key: msg.key } });
                } catch (error) {
                    console.error(`Error di command ${commandName}:`, error);
                    await sock.sendMessage(msg.key.remoteJid, { text: '❌ Terjadi error saat menjalankan command.' }, { quoted: msg });
                    await sock.sendMessage(msg.key.remoteJid, { react: { text: '😢', key: msg.key } });
                }
            } catch (e) {
                console.error('Error handler pesan:', e);
            }
        }
    });
}

updateSessionStatus({ state: 'starting', connected: false, qr: null, pairingCode: null });
startBot();
