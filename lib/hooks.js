// Dijalankan untuk SETIAP pesan: statistik, antilink, badword, mute
const data = require('./data');
const util = require('./util');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function del(sock, msg) {
    try { await sock.sendMessage(msg.key.remoteJid, { delete: msg.key }); } catch (e) {}
}

async function run(sock, msg, text) {
    const jid = msg.key.remoteJid;
    const u = data.user(msg.senderNum);
    if (msg.pushName) u.name = msg.pushName;
    for (const id of msg.ids) if (id !== msg.senderNum) data.d.alias[id] = msg.senderNum;
    u.xp += 1; u.msgs = (u.msgs || 0) + 1;

    if (!msg.isGroup) { data.save(); return false; }

    const g = data.group(jid);
    g.stats ??= {};
    const s = (g.stats[msg.senderNum] ??= { n: 0, last: 0 });
    s.n++; s.last = Date.now();
    data.save();

    if (msg.isOwner) return false;
    if (!(g.antilink || g.badwords?.length || g.muted?.length)) return false;

    const info = await util.groupInfo(sock, msg);
    if (info.isAdmin) return false;

    if (g.muted?.some(id => msg.ids.includes(id))) {
        if (info.isBotAdmin) await del(sock, msg);
        return true;
    }
    if (g.antilink && /chat\.whatsapp\.com\/[A-Za-z0-9]+/i.test(text)) {
        if (info.isBotAdmin) {
            await del(sock, msg);
            await sock.sendMessage(jid, { text: '🚫 Link grup tidak diizinkan di sini.' });
        }
        return true;
    }
    if (g.badwords?.length && text) {
        const hit = g.badwords.find(w => new RegExp(`(^|[^a-z0-9])${esc(w)}([^a-z0-9]|$)`, 'i').test(text));
        if (hit) {
            if (info.isBotAdmin) {
                await del(sock, msg);
                await sock.sendMessage(jid, { text: '🚫 Jaga bahasa ya!' });
            }
            return true;
        }
    }
    return false;
}

module.exports = { run };
