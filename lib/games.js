const data = require('./data');
const active = new Map();
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();

function start(sock, msg, { question, answers, reward = 100, time = 60000 }) {
    const jid = msg.key.remoteJid;
    if (active.has(jid)) return false;
    const g = { answers: answers.filter(Boolean).map(norm), show: answers[0], reward };
    g.timer = setTimeout(() => {
        if (active.get(jid) === g) {
            active.delete(jid);
            sock.sendMessage(jid, { text: `⏰ Waktu habis! Jawabannya: *${g.show}*` }).catch(() => {});
        }
    }, time);
    active.set(jid, g);
    sock.sendMessage(jid, { text: `${question}\n\n⏳ Waktu ${time / 1000} detik. Jawab langsung di chat!` }, { quoted: msg }).catch(() => {});
    return true;
}

async function check(sock, msg, text) {
    const jid = msg.key.remoteJid;
    const g = active.get(jid);
    if (!g || !text) return false;
    if (!g.answers.includes(norm(text))) return false;
    clearTimeout(g.timer);
    active.delete(jid);
    const u = data.user(msg.senderNum);
    u.points += g.reward; u.xp += g.reward / 10; u.wins += 1;
    data.save();
    await sock.sendMessage(jid, { text: `🎉 Benar! +${g.reward} poin\nJawaban: *${g.show}*` }, { quoted: msg });
    return true;
}

function giveUp(sock, msg) {
    const jid = msg.key.remoteJid;
    const g = active.get(jid);
    if (!g) return false;
    clearTimeout(g.timer);
    active.delete(jid);
    sock.sendMessage(jid, { text: `🏳️ Menyerah! Jawabannya: *${g.show}*` }, { quoted: msg });
    return true;
}

module.exports = { start, check, giveUp, active };
