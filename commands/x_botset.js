const os = require('os');
const baileys = require('@whiskeysockets/baileys');
const data = require('../lib/data');
const { reply, runtime, mediaTarget, targetOf, jidNum } = require('../lib/util');

const onOff = (v) => /^(on|1|aktif|true)$/i.test(v || '') ? true : /^(off|0|mati|false)$/i.test(v || '') ? false : null;
const setting = (name, key, label) => ({
    name, owner: true, category: 'BOT',
    execute: async (sock, msg, args) => {
        const v = onOff(args[0]);
        if (v === null) return reply(sock, msg, `❌ Contoh: .${name} on  atau  .${name} off\nSekarang: ${data.settings[key] ? 'AKTIF' : 'MATI'}`);
        data.settings[key] = v; data.save();
        await reply(sock, msg, `✅ ${label}: *${v ? 'AKTIF' : 'MATI'}*`);
    }
});

module.exports = [
    {
        name: 'whoami', aliases: ['cekid'], category: 'BOT',
        execute: async (sock, msg) => reply(sock, msg, `🪪 *Info kamu*\nID: ${msg.ids.join(', ')}\nOwner: ${msg.isOwner ? 'ya ✅' : 'bukan ❌'}\n\n🤖 Nomor bot: ${jidNum(sock.user?.id)}\nPrefix: ${global.PREFIX}`)
    },
    { name: 'runtime', aliases: ['uptime'], category: 'BOT', execute: async (s, m) => reply(s, m, `⏱️ Bot sudah aktif: *${runtime((Date.now() - global.botStart) / 1000)}*`) },
    {
        name: 'botinfo', aliases: ['about'], category: 'BOT',
        execute: async (sock, msg) => {
            const mem = process.memoryUsage().rss / 1048576;
            await reply(sock, msg, `🤖 *INFO BOT*\n\nNama: ${sock.user?.name || '-'}\nRuntime: ${runtime((Date.now() - global.botStart) / 1000)}\nTotal command: ${global.commandRegistry.size}\nMode: ${data.settings.self ? 'Self (hanya owner)' : 'Public'}\nPengguna terdata: ${Object.keys(data.d.users).length}\nGrup terdata: ${Object.keys(data.d.groups).length}\nRAM bot: ${mem.toFixed(0)} MB\nNode: ${process.version}\nPlatform: ${os.platform()} ${os.arch()}\nLibrary: Baileys`);
        }
    },
    {
        name: 'listgroup', owner: true, category: 'BOT',
        execute: async (sock, msg) => {
            const gs = Object.values(await sock.groupFetchAllParticipating());
            await reply(sock, msg, `📋 *Grup bot (${gs.length})*\n\n${gs.map((g, i) => `${i + 1}. ${g.subject} (${g.participants.length} member)`).join('\n') || 'Belum ada grup.'}`);
        }
    },
    {
        name: 'setbotname', owner: true, category: 'BOT',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .setbotname Shiroine');
            await sock.updateProfileName(msg.q.slice(0, 25)); await reply(sock, msg, '✅ Nama bot diubah.');
        }
    },
    {
        name: 'setpp', owner: true, category: 'BOT',
        execute: async (sock, msg) => {
            const t = mediaTarget(msg, ['imageMessage']);
            if (!t) return reply(sock, msg, '❌ Kirim gambar dengan caption .setpp, atau reply gambarnya.');
            const buf = await sock.downloadMedia(t);
            await sock.updateProfilePicture(baileys.jidNormalizedUser(sock.user.id), buf);
            await reply(sock, msg, '✅ Foto profil bot diubah.');
        }
    },
    setting('selfmode', 'self', 'Mode self (hanya owner yang bisa pakai bot)'),
    setting('autoread', 'autoread', 'Auto baca pesan'),
    setting('anticall', 'anticall', 'Tolak telepon otomatis'),
    {
        name: 'ban', owner: true, category: 'BOT',
        execute: async (sock, msg, args) => {
            const t = targetOf(msg, args); if (!t) return reply(sock, msg, '❌ Tag/reply/tulis nomornya.');
            data.user(jidNum(t)).banned = true; data.save(); await reply(sock, msg, `🚫 ${jidNum(t)} tidak bisa memakai bot lagi.`);
        }
    },
    {
        name: 'unban', owner: true, category: 'BOT',
        execute: async (sock, msg, args) => {
            const t = targetOf(msg, args); if (!t) return reply(sock, msg, '❌ Tag/reply/tulis nomornya.');
            data.user(jidNum(t)).banned = false; data.save(); await reply(sock, msg, `✅ ${jidNum(t)} boleh memakai bot lagi.`);
        }
    },
];
