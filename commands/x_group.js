const data = require('../lib/data');
const { reply, guard, targetOf, jidNum } = require('../lib/util');

const arr = (g, k) => (g[k] ??= []);
const nameOf = (id) => data.nameOf(id);
const onOff = (v) => /^(on|1|aktif|true)$/i.test(v || '') ? true : /^(off|0|mati|false)$/i.test(v || '') ? false : null;

// command toggle on/off per grup
const toggle = (name, aliases, label, onSet) => ({
    name, aliases, category: name === 'welcome' ? 'GROUP_ADMIN' : 'GROUP_SECURITY',
    execute: async (sock, msg, args) => {
        const info = await guard(sock, msg, { admin: true }); if (!info) return;
        const v = onOff(args[0]);
        if (v === null) return reply(sock, msg, `❌ Contoh: .${name} on  atau  .${name} off`);
        onSet(data.group(msg.key.remoteJid), v); data.save();
        await reply(sock, msg, `✅ ${label}: *${v ? 'AKTIF' : 'MATI'}*${v && name === 'antilink' ? '\n(Bot harus jadi admin agar bisa menghapus pesan)' : ''}`);
    }
});

// command yang butuh target (mention / reply / nomor)
async function withTarget(sock, msg, args, opts, fn) {
    const info = await guard(sock, msg, opts); if (!info) return;
    const t = targetOf(msg, args);
    if (!t) return reply(sock, msg, '❌ Tag orangnya, reply pesannya, atau tulis nomornya.');
    return fn(info, t, data.group(msg.key.remoteJid));
}
const listCmd = (name, aliases, key, title, cat = 'GROUP_SECURITY') => ({
    name, aliases, category: cat,
    execute: async (sock, msg) => {
        const info = await guard(sock, msg); if (!info) return;
        const l = arr(data.group(msg.key.remoteJid), key);
        await reply(sock, msg, l.length ? `${title}\n\n${l.map((id, i) => `${i + 1}. ${nameOf(id)} (${id})`).join('\n')}` : `${title}\n\nKosong.`);
    }
});
const addRemoveCmd = (name, aliases, key, add, label) => ({
    name, aliases, category: 'GROUP_SECURITY',
    execute: async (sock, msg, args) => withTarget(sock, msg, args, { admin: true }, async (info, t, g) => {
        const id = jidNum(t), l = arr(g, key), i = l.indexOf(id);
        if (add && i < 0) l.push(id); if (!add && i >= 0) l.splice(i, 1);
        data.save();
        await sock.sendMessage(msg.key.remoteJid, { text: `✅ @${id} ${label}`, mentions: [t] }, { quoted: msg });
    })
});

module.exports = [
    {
        name: 'hidetag', aliases: ['ht'], category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true }); if (!info) return;
            await sock.sendMessage(msg.key.remoteJid, { text: msg.q || '📢', mentions: info.participants.map(p => p.id) });
        }
    },
    {
        name: 'add', category: 'GROUP_ADMIN',
        execute: async (sock, msg, args) => {
            const info = await guard(sock, msg, { admin: true, botAdmin: true }); if (!info) return;
            const n = (args[0] || '').replace(/\D/g, '');
            if (n.length < 8) return reply(sock, msg, '❌ Contoh: .add 628**********');
            const r = (await sock.groupParticipantsUpdate(msg.key.remoteJid, [n + '@s.whatsapp.net'], 'add'))[0];
            const st = String(r?.status);
            await reply(sock, msg, st === '200' ? '✅ Berhasil ditambahkan.' : st === '409' ? 'ℹ️ Orangnya sudah ada di grup.' : st === '403' ? '❌ Privasinya membatasi. Kirim link undangan saja (.linkgc).' : `❌ Gagal menambahkan (kode ${st}).`);
        }
    },
    {
        name: 'open', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true, botAdmin: true }); if (!info) return;
            await sock.groupSettingUpdate(msg.key.remoteJid, 'not_announcement'); await reply(sock, msg, '🔓 Grup dibuka, semua member bisa chat.');
        }
    },
    {
        name: 'close', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true, botAdmin: true }); if (!info) return;
            await sock.groupSettingUpdate(msg.key.remoteJid, 'announcement'); await reply(sock, msg, '🔒 Grup ditutup, hanya admin yang bisa chat.');
        }
    },
    {
        name: 'groupinfo', aliases: ['info'], category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg); if (!info) return;
            const md = info.md, adm = info.participants.filter(p => p.admin).length;
            await reply(sock, msg, `ℹ️ *${md.subject}*\n\nID: ${md.id}\nMember: ${info.participants.length}\nAdmin: ${adm}\nDibuat: ${md.creation ? new Date(md.creation * 1000).toLocaleDateString('id-ID') : '-'}\n\n${md.desc || 'Tanpa deskripsi'}`);
        }
    },
    {
        name: 'linkgc', aliases: ['linkgrup'], category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { botAdmin: true }); if (!info) return;
            await reply(sock, msg, `🔗 https://chat.whatsapp.com/${await sock.groupInviteCode(msg.key.remoteJid)}`);
        }
    },
    {
        name: 'revoke', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true, botAdmin: true }); if (!info) return;
            const c = await sock.groupRevokeInvite(msg.key.remoteJid);
            await reply(sock, msg, `✅ Link lama dicabut.\nLink baru: https://chat.whatsapp.com/${c}`);
        }
    },
    {
        name: 'setdesc', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true, botAdmin: true }); if (!info) return;
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .setdesc Grup santai');
            await sock.groupUpdateDescription(msg.key.remoteJid, msg.q); await reply(sock, msg, '✅ Deskripsi diubah.');
        }
    },
    {
        name: 'setsubject', aliases: ['setnamegc'], category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true, botAdmin: true }); if (!info) return;
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .setsubject Nama Baru');
            await sock.groupUpdateSubject(msg.key.remoteJid, msg.q.slice(0, 100)); await reply(sock, msg, '✅ Nama grup diubah.');
        }
    },
    {
        name: 'leavegroup', owner: true, category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            if (!msg.isGroup) return reply(sock, msg, '❌ Khusus di grup!');
            await reply(sock, msg, '👋 Bot keluar dari grup. Sampai jumpa!'); await sock.groupLeave(msg.key.remoteJid);
        }
    },
    { name: 'groupid', aliases: ['idgc'], category: 'GROUP_ADMIN', execute: async (s, m) => m.isGroup ? reply(s, m, `🆔 ${m.key.remoteJid}`) : reply(s, m, '❌ Khusus di grup!') },
    {
        name: 'cekbotadmin', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => { const i = await guard(sock, msg); if (i) await reply(sock, msg, i.isBotAdmin ? '✅ Bot adalah admin di grup ini.' : '❌ Bot bukan admin di grup ini.'); }
    },
    {
        name: 'listadmin', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg); if (!info) return;
            const ad = info.participants.filter(p => p.admin);
            await sock.sendMessage(msg.key.remoteJid, { text: `👑 *Admin grup (${ad.length})*\n\n${ad.map((p, i) => `${i + 1}. @${jidNum(p.id)}`).join('\n')}`, mentions: ad.map(p => p.id) }, { quoted: msg });
        }
    },
    toggle('welcome', [], 'Welcome & goodbye', (g, v) => { g.welcomeOff = !v; }),
    toggle('antilink', [], 'Anti link grup', (g, v) => { g.antilink = v; }),
    {
        name: 'badword', category: 'GROUP_SECURITY',
        execute: async (sock, msg, args) => {
            const info = await guard(sock, msg, { admin: true }); if (!info) return;
            const g = data.group(msg.key.remoteJid), l = arr(g, 'badwords');
            const act = (args[0] || '').toLowerCase(), w = args.slice(1).join(' ').toLowerCase().trim();
            if (act === 'add' && w) { if (!l.includes(w)) l.push(w); data.save(); return reply(sock, msg, `✅ "${w}" ditambahkan.`); }
            if (act === 'del' && w) { const i = l.indexOf(w); if (i >= 0) l.splice(i, 1); data.save(); return reply(sock, msg, `✅ "${w}" dihapus.`); }
            if (act === 'list') return reply(sock, msg, l.length ? `🤬 *Badword*\n${l.map((x, i) => `${i + 1}. ${x}`).join('\n')}` : 'Daftar badword kosong.');
            await reply(sock, msg, '❌ Contoh:\n.badword add kata\n.badword del kata\n.badword list');
        }
    },
    {
        name: 'warn', category: 'GROUP_SECURITY',
        execute: async (sock, msg, args) => withTarget(sock, msg, args, { admin: true }, async (info, t, g) => {
            const id = jidNum(t); g.warns ??= {}; g.warns[id] = (g.warns[id] || 0) + 1; data.save();
            let text = `⚠️ @${id} diperingatkan (${g.warns[id]}/3)`;
            if (g.warns[id] >= 3) {
                if (info.isBotAdmin) { await sock.groupParticipantsUpdate(msg.key.remoteJid, [t], 'remove'); g.warns[id] = 0; data.save(); text += '\n🚪 Sudah 3x, dikeluarkan dari grup.'; }
                else text += '\n(Bot bukan admin, tidak bisa mengeluarkan)';
            }
            await sock.sendMessage(msg.key.remoteJid, { text, mentions: [t] }, { quoted: msg });
        })
    },
    {
        name: 'warnings', category: 'GROUP_SECURITY',
        execute: async (sock, msg, args) => {
            const info = await guard(sock, msg); if (!info) return;
            const t = targetOf(msg, args) || msg.key.participant, id = jidNum(t), g = data.group(msg.key.remoteJid);
            await sock.sendMessage(msg.key.remoteJid, { text: `⚠️ Peringatan @${id}: *${g.warns?.[id] || 0}/3*`, mentions: [t] }, { quoted: msg });
        }
    },
    {
        name: 'resetwarn', category: 'GROUP_SECURITY',
        execute: async (sock, msg, args) => withTarget(sock, msg, args, { admin: true }, async (info, t, g) => {
            g.warns ??= {}; delete g.warns[jidNum(t)]; data.save();
            await sock.sendMessage(msg.key.remoteJid, { text: `✅ Peringatan @${jidNum(t)} direset.`, mentions: [t] }, { quoted: msg });
        })
    },
    {
        name: 'listwarning', category: 'GROUP_SECURITY',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg); if (!info) return;
            const w = Object.entries(data.group(msg.key.remoteJid).warns || {}).filter(([, n]) => n > 0);
            await reply(sock, msg, w.length ? `⚠️ *Daftar peringatan*\n\n${w.map(([id, n], i) => `${i + 1}. ${nameOf(id)} (${id}) — ${n}/3`).join('\n')}` : '⚠️ Belum ada yang diperingatkan.');
        }
    },
    addRemoveCmd('mutemember', ['mute'], 'muted', true, 'dibisukan (pesannya akan dihapus bot)'),
    addRemoveCmd('unmutemember', ['unmute'], 'muted', false, 'tidak dibisukan lagi'),
    listCmd('listmute', [], 'muted', '🔇 *Member dibisukan*'),
    addRemoveCmd('banmember', [], 'bannedMembers', true, 'dilarang memakai bot di grup ini'),
    addRemoveCmd('unbanmember', [], 'bannedMembers', false, 'boleh memakai bot lagi'),
    listCmd('listbanmember', ['listban'], 'bannedMembers', '🚫 *Member di-ban*'),
    {
        name: 'banchat', category: 'GROUP_SECURITY',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true }); if (!info) return;
            data.group(msg.key.remoteJid).banned = true; data.save();
            await reply(sock, msg, '🚫 Bot dimatikan di grup ini. Admin bisa aktifkan lagi dengan .unbanchat');
        }
    },
    {
        name: 'unbanchat', category: 'GROUP_SECURITY',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true }); if (!info) return;
            data.group(msg.key.remoteJid).banned = false; data.save();
            await reply(sock, msg, '✅ Bot aktif lagi di grup ini.');
        }
    },
    {
        name: 'topactive', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg); if (!info) return;
            const top = Object.entries(data.group(msg.key.remoteJid).stats || {}).sort((a, b) => b[1].n - a[1].n).slice(0, 10);
            if (!top.length) return reply(sock, msg, '📊 Belum ada data aktivitas.');
            await reply(sock, msg, '📊 *Member paling aktif*\n\n' + top.map(([id, s], i) => `${i + 1}. ${nameOf(id)} — ${s.n} pesan`).join('\n') + '\n\n(dihitung sejak bot aktif di grup ini)');
        }
    },
    {
        name: 'sider', category: 'GROUP_ADMIN',
        execute: async (sock, msg) => {
            const info = await guard(sock, msg, { admin: true }); if (!info) return;
            const stats = data.group(msg.key.remoteJid).stats || {}, week = Date.now() - 7 * 86400000;
            const silent = info.participants.filter(p => !info.ids(p).some(i => stats[i] && stats[i].last > week));
            await sock.sendMessage(msg.key.remoteJid, { text: `👻 *Sider (tidak chat 7 hari terakhir)*\nTotal: ${silent.length}\n\n${silent.slice(0, 40).map((p, i) => `${i + 1}. @${jidNum(p.id)}`).join('\n')}\n\n(dihitung sejak bot aktif di grup ini)`, mentions: silent.slice(0, 40).map(p => p.id) }, { quoted: msg });
        }
    },
];
