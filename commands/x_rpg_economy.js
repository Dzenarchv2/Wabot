const { reply, pick, jidNum } = require('../lib/util');
const data = require('../lib/data');

const SHOP_ITEMS = {
  pancing: { name: '🎣 Pancingan Pro', price: 500, desc: 'Meningkatkan hasil tangkapan .mancing' },
  pickaxe: { name: '⛏️ Pickaxe Baja', price: 800, desc: 'Meningkatkan hasil tambang .mining' },
  senapan: { name: '🏹 Busur Pemburu', price: 1000, desc: 'Meningkatkan hasil .berburu' },
  perisai: { name: '🛡️ Perisai Anti-Rob', price: 600, desc: 'Melindungi poin dari pencurian (.rob)' },
  ramuan: { name: '🧪 Ramuan XP', price: 350, desc: 'Langsung menambah +250 XP saat dibeli' },
};

const CD = new Map();
function checkCd(uid, key, sec) {
  const k = `${uid}:${key}`;
  const now = Date.now();
  const exp = CD.get(k) || 0;
  if (now < exp) return Math.ceil((exp - now) / 1000);
  CD.set(k, now + sec * 1000);
  return 0;
}

function getRpg(uid) {
  const u = data.user(uid);
  if (!u.inv) u.inv = {};
  return u;
}

module.exports = [
  {
    name: 'kerja',
    aliases: ['work'],
    category: 'RPG',
    execute: async (sock, msg) => {
      const wait = checkCd(msg.senderNum, 'kerja', 60);
      if (wait) return reply(sock, msg, `⏳ Kamu baru saja bekerja. Istirahat dulu *${wait} detik* lagi.`);
      const jobs = [
        ['Driver Ojol', 120, 250],
        ['Barista Kopi', 150, 280],
        ['Freelance Coding Bot', 200, 380],
        ['Kasir Minimarket', 110, 220],
        ['Editor Video TikTok', 170, 320],
      ];
      const [job, min, max] = pick(jobs);
      const gaji = Math.floor(Math.random() * (max - min + 1)) + min;
      const u = data.addWin(msg.senderNum, msg.pushName, gaji, 40);
      await reply(sock, msg, `💼 *Kerja Selesai!*\n\n• Profesi: *${job}*\n• Gaji: *+${gaji} poin* (+40 XP)\n• Total Poin: *${u.points}*`);
    },
  },
  {
    name: 'mancing',
    aliases: ['fish'],
    category: 'RPG',
    execute: async (sock, msg) => {
      const wait = checkCd(msg.senderNum, 'mancing', 45);
      if (wait) return reply(sock, msg, `⏳ Tunggu *${wait} detik* lagi sebelum melempar kail.`);
      const u = getRpg(msg.senderNum);
      const hasRod = (u.inv.pancing || 0) > 0;
      const catches = [
        ['🐟 Ikan Lele', 80],
        ['🐠 Ikan Nila', 110],
        ['🐡 Ikan Buntal', 140],
        ['🦑 Cumi-Cumi', 190],
        ['🦈 Hiu Putih Langka', 420],
        ['🥾 Sepatu Butut', 15],
      ];
      const [ikan, base] = pick(catches);
      const bonus = hasRod ? Math.round(base * 0.4) : 0;
      const total = base + bonus;
      const res = data.addWin(msg.senderNum, msg.pushName, total, 30);
      await reply(sock, msg, `🎣 *Hasil Memancing*\n\n• Tangkapan: *${ikan}*\n• Hadiah: *+${total} poin*${bonus ? ` (Bonus Pancingan +${bonus})` : ''}\n• Total Poin: *${res.points}*`);
    },
  },
  {
    name: 'berburu',
    aliases: ['hunt'],
    category: 'RPG',
    execute: async (sock, msg) => {
      const wait = checkCd(msg.senderNum, 'berburu', 60);
      if (wait) return reply(sock, msg, `⏳ Kamu masih kelelahan berburu. Tunggu *${wait} detik* lagi.`);
      const u = getRpg(msg.senderNum);
      const hasBow = (u.inv.senapan || 0) > 0;
      const preys = [
        ['🐇 Kelinci Hutan', 100],
        ['🦌 Rusa Liar', 180],
        ['🐗 Babi Hutan', 220],
        ['🐅 Harimau Rimba', 450],
        ['🍃 Zonk (Kabur)', 20],
      ];
      const [hewan, base] = pick(preys);
      const bonus = hasBow ? Math.round(base * 0.5) : 0;
      const total = base + bonus;
      const res = data.addWin(msg.senderNum, msg.pushName, total, 35);
      await reply(sock, msg, `🏹 *Hasil Berburu*\n\n• Buruan: *${hewan}*\n• Hadiah: *+${total} poin*${bonus ? ` (Bonus Busur +${bonus})` : ''}\n• Total Poin: *${res.points}*`);
    },
  },
  {
    name: 'mining',
    aliases: ['nambang'],
    category: 'RPG',
    execute: async (sock, msg) => {
      const wait = checkCd(msg.senderNum, 'mining', 60);
      if (wait) return reply(sock, msg, `⏳ Tambang masih dalam proses pemulihan. Tunggu *${wait} detik* lagi.`);
      const u = getRpg(msg.senderNum);
      const hasPick = (u.inv.pickaxe || 0) > 0;
      const ores = [
        ['🪨 Batu Bara', 90],
        ['🪙 Bijih Besi', 140],
        ['🥇 Bongkahan Emas', 260],
        ['💎 Berlian Murni', 500],
      ];
      const [ore, base] = pick(ores);
      const bonus = hasPick ? Math.round(base * 0.5) : 0;
      const total = base + bonus;
      const res = data.addWin(msg.senderNum, msg.pushName, total, 45);
      await reply(sock, msg, `⛏️ *Hasil Mining*\n\n• Tambang: *${ore}*\n• Nilai Jual: *+${total} poin*${bonus ? ` (Bonus Pickaxe +${bonus})` : ''}\n• Total Poin: *${res.points}*`);
    },
  },
  {
    name: 'shop',
    aliases: ['toko'],
    category: 'RPG',
    execute: async (sock, msg) => {
      const list = Object.entries(SHOP_ITEMS)
        .map(([id, it]) => `• *${it.name}* (\`${id}\`)\n  Harga: *${it.price} poin* — ${it.desc}`)
        .join('\n\n');
      await reply(sock, msg, `🏪 *WABOT RPG SHOP*\nKetik *.buy <kode_item>* untuk membeli.\n\n${list}`);
    },
  },
  {
    name: 'buy',
    aliases: ['beli'],
    category: 'RPG',
    execute: async (sock, msg, args) => {
      const id = (args[0] || '').toLowerCase();
      const item = SHOP_ITEMS[id];
      if (!item) return reply(sock, msg, `❌ Item tidak ditemukan. Cek daftar di *.shop*`);
      const u = getRpg(msg.senderNum);
      if (u.points < item.price) return reply(sock, msg, `❌ Poin tidak cukup! Butuh *${item.price} poin*, poinmu sekarang *${u.points}*.`);
      u.points -= item.price;
      if (id === 'ramuan') {
        u.xp += 250;
      } else {
        u.inv[id] = (u.inv[id] || 0) + 1;
      }
      data.save();
      await reply(sock, msg, `✅ Berhasil membeli *${item.name}* seharga *${item.price} poin*!\nSisa poinmu: *${u.points}*`);
    },
  },
  {
    name: 'inventory',
    aliases: ['inv', 'tas'],
    category: 'RPG',
    execute: async (sock, msg) => {
      const u = getRpg(msg.senderNum);
      const entries = Object.entries(u.inv).filter(([, qty]) => qty > 0);
      const itemsText = entries.length
        ? entries.map(([id, qty]) => `• ${SHOP_ITEMS[id]?.name || id}: *${qty}x*`).join('\n')
        : '_Tas masih kosong. Belanja dulu di .shop_';
      await reply(sock, msg, `🎒 *Inventory ${msg.pushName}*\n\n• Poin: *${u.points}*\n• XP: *${u.xp}*\n\n*Barang Milikmu:*\n${itemsText}`);
    },
  },
  {
    name: 'transfer',
    aliases: ['tf', 'pay'],
    category: 'RPG',
    execute: async (sock, msg, args) => {
      const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
      const quotedUser = msg.message?.extendedTextMessage?.contextInfo?.participant;
      const targetJid = mentioned || quotedUser;
      const amount = parseInt(args.find(a => /^\d+$/.test(a)));
      if (!targetJid || !amount || amount < 10) {
        return reply(sock, msg, '❌ Contoh: .transfer @user 200 (minimal 10 poin)');
      }
      const targetNum = jidNum(targetJid);
      if (targetNum === msg.senderNum) return reply(sock, msg, '❌ Tidak bisa transfer ke diri sendiri.');
      const sender = getRpg(msg.senderNum);
      if (sender.points < amount) return reply(sock, msg, `❌ Poinmu kurang (tersedia: *${sender.points}*).`);
      const receiver = getRpg(targetNum);
      sender.points -= amount;
      receiver.points += amount;
      data.save();
      await sock.sendMessage(msg.key.remoteJid, {
        text: `💸 *Transfer Berhasil!*\n\n• Pengirim: @${msg.senderNum}\n• Penerima: @${targetNum}\n• Jumlah: *${amount} poin*\n• Sisa Poinmu: *${sender.points}*`,
        mentions: [msg.sender, targetJid],
      }, { quoted: msg });
    },
  },
  {
    name: 'rob',
    aliases: ['rampok'],
    category: 'RPG',
    execute: async (sock, msg) => {
      const targetJid = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
        || msg.message?.extendedTextMessage?.contextInfo?.participant;
      if (!targetJid) return reply(sock, msg, '❌ Tag atau reply target yang mau di-rob! Contoh: .rob @user');
      const targetNum = jidNum(targetJid);
      if (targetNum === msg.senderNum) return reply(sock, msg, '❌ Masa mau merampok diri sendiri?');
      const wait = checkCd(msg.senderNum, 'rob', 120);
      if (wait) return reply(sock, msg, `⏳ Polisi masih berpatroli! Tunggu *${wait} detik* lagi.`);
      const thief = getRpg(msg.senderNum);
      const victim = getRpg(targetNum);
      if ((victim.inv.perisai || 0) > 0) {
        victim.inv.perisai -= 1;
        data.save();
        return sock.sendMessage(msg.key.remoteJid, {
          text: `🛡️ Gagal! @${targetNum} memakai *Perisai Anti-Rob* (1 perisai terpakai).`,
          mentions: [targetJid],
        }, { quoted: msg });
      }
      if (victim.points < 100) return reply(sock, msg, '❌ Target terlalu miskin (poin di bawah 100).');
      const success = Math.random() < 0.45;
      if (success) {
        const loot = Math.min(Math.floor(victim.points * 0.25), 400);
        victim.points -= loot;
        thief.points += loot;
        data.save();
        await sock.sendMessage(msg.key.remoteJid, {
          text: `🥷 *Berhasil!* @${msg.senderNum} mencuri *${loot} poin* dari @${targetNum}!`,
          mentions: [msg.sender, targetJid],
        }, { quoted: msg });
      } else {
        const fine = Math.min(thief.points, 120);
        thief.points -= fine;
        data.save();
        await reply(sock, msg, `🚔 Ketahuan warga! Kamu didenda *${fine} poin*.`);
      }
    },
  },
  {
    name: 'slot',
    category: 'RPG',
    execute: async (sock, msg, args) => {
      const bet = parseInt(args[0]) || 50;
      if (bet < 10) return reply(sock, msg, '❌ Minimal taruhan 10 poin. Contoh: .slot 100');
      const u = getRpg(msg.senderNum);
      if (u.points < bet) return reply(sock, msg, `❌ Poin tidak cukup! Poinmu sekarang: *${u.points}*`);
      const icons = ['🍒', '🍋', '🍇', '🍉', '⭐', '💎'];
      const r1 = pick(icons), r2 = pick(icons), r3 = pick(icons);
      let win = 0;
      if (r1 === r2 && r2 === r3) win = bet * 4;
      else if (r1 === r2 || r2 === r3 || r1 === r3) win = Math.floor(bet * 1.5);
      u.points = u.points - bet + win;
      data.save();
      const status = win > 0 ? `🎉 *MENANG +${win} poin!*` : `💀 *KALAH -${bet} poin!*`;
      await reply(sock, msg, `🎰 *MESIN SLOT*\n\n[ ${r1} | ${r2} | ${r3} ]\n\n${status}\nSaldo Poin: *${u.points}*`);
    },
  },
];
