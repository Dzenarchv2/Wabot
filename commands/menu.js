const animeimg = require('../animeimg.js');
const { runtime } = require('../lib/util');

const ORDER = ['AI', 'ANIMANGA', 'BOT', 'DOWNLOADER', 'FUN', 'GAME', 'GENERAL', 'GROUP_ADMIN', 'GROUP_SECURITY', 'PROFILE', 'SEARCH', 'STICKER', 'TOOLS', 'WAIFU', 'OWNER', 'OTHER'];

// Kategori untuk command lama (file tanpa properti "category")
const LEGACY = {
    ai: 'AI', ghstalk: 'SEARCH', wiki: 'SEARCH', cuaca: 'TOOLS', translate: 'TOOLS', iqc: 'TOOLS',
    tomp3: 'TOOLS', tovn: 'TOOLS', sa: 'STICKER', tourl: 'TOOLS', toimg: 'STICKER', sticker: 'STICKER', brat: 'STICKER',
    qc: 'STICKER', smeme: 'STICKER', truth: 'FUN', dare: 'FUN', quote: 'FUN', ship: 'FUN',
    ping: 'GENERAL', stats: 'BOT', menu: 'GENERAL', help: 'GENERAL', tt: 'DOWNLOADER', yt: 'DOWNLOADER',
    tagall: 'GROUP_ADMIN', kick: 'GROUP_ADMIN', promote: 'GROUP_ADMIN', demote: 'GROUP_ADMIN',
    setwelcome: 'GROUP_ADMIN', setgoodbye: 'GROUP_ADMIN', resetwelcome: 'GROUP_ADMIN', resetgoodbye: 'GROUP_ADMIN',
    bc: 'OWNER', selftest: 'OWNER',
};
// Nama command lama yang tidak berfungsi sendiri (cuma pembungkus alias)
const HIDDEN = new Set(['fun', 'grup', 'media', 'search', 'myid']);

function buildMenu(filter) {
    const cats = {};
    let total = 0;
    for (const [name, c] of global.commandRegistry) {
        if (HIDDEN.has(name)) continue;
        const cat = LEGACY[name] || c.category || 'OTHER';
        (cats[cat] ??= []).push(name);
        total++;
    }
    const keys = [...ORDER.filter(k => cats[k]), ...Object.keys(cats).filter(k => !ORDER.includes(k))];
    const show = filter ? keys.filter(k => k.toLowerCase() === filter) : keys;
    return { total, keys, text: show.map(k => `╭─〔 ${k} 〕\n${cats[k].sort().map(n => `│ .${n}`).join('\n')}\n╰──────────`).join('\n') };
}

module.exports = {
    name: 'menu', aliases: ['help'], category: 'GENERAL',
    execute: async (sock, msg, args) => {
        const jid = msg.key.remoteJid;
        const filter = (args[0] || '').toLowerCase();
        const { total, keys, text } = buildMenu(filter);
        if (filter && !text) {
            return sock.sendMessage(jid, { text: `❌ Kategori tidak ada.\nKategori: ${keys.map(k => k.toLowerCase()).join(', ')}` }, { quoted: msg });
        }
        const head = `╭─〔 BOT 〕\n│ User: ${msg.pushName || msg.senderNum}\n│ Runtime: ${runtime((Date.now() - global.botStart) / 1000)}\n│ Total Cmd: ${total}\n╰──────────\n`;
        const foot = filter ? '' : '\n\nKetik .menu <kategori> untuk melihat satu kategori saja.';
        const caption = head + text + foot;
        if (filter) return sock.sendMessage(jid, { text: caption }, { quoted: msg });
        try {
            const url = await animeimg();
            await sock.sendMessage(jid, { image: { url }, caption }, { quoted: msg });
        } catch (e) {
            await sock.sendMessage(jid, { text: caption }, { quoted: msg });
        }
    }
};
