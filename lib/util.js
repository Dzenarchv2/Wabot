const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const jidNum = (j) => (j || '').split('@')[0].split(':')[0];
const reply = (sock, msg, text, extra = {}) => sock.sendMessage(msg.key.remoteJid, { text, ...extra }, { quoted: msg });

async function fetchJson(url, opts = {}) {
    const r = await fetch(url, { signal: AbortSignal.timeout(opts.timeout || 15000), ...opts });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
}
async function fetchBuffer(url, opts = {}) {
    const r = await fetch(url, { signal: AbortSignal.timeout(opts.timeout || 30000), ...opts });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return Buffer.from(await r.arrayBuffer());
}

function runtime(sec) {
    sec = Math.floor(sec);
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return [d && d + 'h', h && h + 'j', m && m + 'm', s + 'd'].filter(Boolean).join(' ');
}

// Ambil media dari pesan itu sendiri (caption) atau dari pesan yang di-reply
function mediaTarget(msg, kinds) {
    for (const k of kinds) if (msg.message?.[k]) return msg;
    const q = msg.ctx?.quotedMessage;
    if (q) for (const k of kinds) if (q[k]) {
        return { key: { remoteJid: msg.key.remoteJid, id: msg.ctx.stanzaId, participant: msg.ctx.participant }, message: q };
    }
    return null;
}

// Target: mention > reply > nomor di teks
function targetOf(msg, args = []) {
    const m = msg.ctx?.mentionedJid?.[0] || msg.ctx?.participant;
    if (m) return m;
    const n = (args[0] || '').replace(/\D/g, '');
    return n.length >= 8 ? n + '@s.whatsapp.net' : null;
}

// Info grup + cek admin (cache 30 detik)
const cache = new Map();
async function groupInfo(sock, msg, fresh = false) {
    const jid = msg.key.remoteJid;
    let c = cache.get(jid);
    if (!c || fresh || Date.now() - c.t > 30000) {
        c = { t: Date.now(), md: await sock.groupMetadata(jid) };
        cache.set(jid, c);
    }
    const md = c.md;
    const ids = (p) => [p.id, p.phoneNumber, p.lid].filter(Boolean).map(jidNum);
    const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(jidNum);
    const isAdm = (p) => p && (p.admin === 'admin' || p.admin === 'superadmin');
    const senderP = md.participants.find(p => ids(p).some(i => msg.ids.includes(i)));
    const botP = md.participants.find(p => ids(p).some(i => me.includes(i)));
    return {
        md, participants: md.participants, ids,
        isAdmin: !!msg.isOwner || isAdm(senderP),
        isBotAdmin: isAdm(botP),
    };
}

async function guard(sock, msg, { admin = false, botAdmin = false } = {}) {
    if (!msg.isGroup) { await reply(sock, msg, '❌ Khusus di grup!'); return null; }
    const info = await groupInfo(sock, msg, true);
    if (admin && !info.isAdmin) { await reply(sock, msg, '❌ Khusus admin grup!'); return null; }
    if (botAdmin && !info.isBotAdmin) { await reply(sock, msg, '❌ Jadikan bot admin dulu!'); return null; }
    return info;
}

module.exports = { sleep, pick, jidNum, reply, fetchJson, fetchBuffer, runtime, mediaTarget, targetOf, groupInfo, guard };
