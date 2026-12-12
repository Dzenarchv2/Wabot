const { reply, fetchJson } = require('../lib/util');

const ZONES = [['WIB', 'Asia/Jakarta'], ['WITA', 'Asia/Makassar'], ['WIT', 'Asia/Jayapura']];
const fmt = (zone) => new Date().toLocaleString('id-ID', { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });

module.exports = [
    {
        name: 'gempa', aliases: ['bmkg'], category: 'SEARCH',
        execute: async (sock, msg) => {
            try {
                const g = (await fetchJson('https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json')).Infogempa.gempa;
                const cap = `🌋 *GEMPA TERKINI*\n\nTanggal: ${g.Tanggal}\nJam: ${g.Jam}\nMagnitudo: ${g.Magnitude}\nKedalaman: ${g.Kedalaman}\nWilayah: ${g.Wilayah}\nPotensi: ${g.Potensi}\n\nSumber: BMKG`;
                if (g.Shakemap) await sock.sendMessage(msg.key.remoteJid, { image: { url: `https://data.bmkg.go.id/DataMKG/TEWS/${g.Shakemap}` }, caption: cap }, { quoted: msg });
                else await reply(sock, msg, cap);
            } catch (e) { await reply(sock, msg, '❌ Gagal mengambil data BMKG.'); }
        }
    },
    {
        name: 'jadwalsholat', aliases: ['sholat'], category: 'SEARCH',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .jadwalsholat Jakarta');
            try {
                const kota = (await fetchJson(`https://api.myquran.com/v2/sholat/kota/cari/${encodeURIComponent(msg.q.trim())}`)).data?.[0];
                if (!kota) return reply(sock, msg, '❌ Kota tidak ditemukan.');
                const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
                const j = (await fetchJson(`https://api.myquran.com/v2/sholat/jadwal/${kota.id}/${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`)).data;
                const s = j.jadwal;
                await reply(sock, msg, `🕌 *Jadwal Sholat*\n${j.lokasi}, ${j.daerah}\n${s.tanggal}\n\nImsak: ${s.imsak}\nSubuh: ${s.subuh}\nTerbit: ${s.terbit}\nDhuha: ${s.dhuha}\nDzuhur: ${s.dzuhur}\nAshar: ${s.ashar}\nMaghrib: ${s.maghrib}\nIsya: ${s.isya}`);
            } catch (e) { await reply(sock, msg, '❌ Gagal mengambil jadwal sholat.'); }
        }
    },
    {
        name: 'crypto', aliases: ['kripto'], category: 'SEARCH',
        execute: async (sock, msg) => {
            const id = (msg.q || 'bitcoin').trim().toLowerCase();
            try {
                const j = (await fetchJson(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(id)}&vs_currencies=idr,usd&include_24hr_change=true`))[id];
                if (!j) return reply(sock, msg, '❌ Koin tidak ditemukan. Pakai nama lengkap, contoh: .crypto bitcoin');
                await reply(sock, msg, `🪙 *${id}*\nUSD: $${j.usd.toLocaleString('en-US')}\nIDR: Rp${j.idr.toLocaleString('id-ID')}\n24 jam: ${j.usd_24h_change?.toFixed(2)}%`);
            } catch (e) { await reply(sock, msg, '❌ Gagal mengambil harga.'); }
        }
    },
    {
        name: 'kurs', category: 'SEARCH',
        execute: async (sock, msg, args) => {
            const cur = (args[0] || 'usd').toUpperCase();
            try {
                const j = await fetchJson(`https://open.er-api.com/v6/latest/${cur}`);
                if (!j.rates?.IDR) return reply(sock, msg, '❌ Mata uang tidak ditemukan.');
                await reply(sock, msg, `💱 1 ${cur} = *Rp${j.rates.IDR.toLocaleString('id-ID')}*`);
            } catch (e) { await reply(sock, msg, '❌ Gagal mengambil kurs.'); }
        }
    },
    {
        name: 'npm', category: 'SEARCH',
        execute: async (sock, msg, args) => {
            if (!args[0]) return reply(sock, msg, '❌ Contoh: .npm axios');
            try {
                const p = await fetchJson(`https://registry.npmjs.org/${encodeURIComponent(args[0])}/latest`);
                await reply(sock, msg, `📦 *${p.name}* v${p.version}\n${p.description || ''}\n\nLisensi: ${p.license || '-'}\nInstall: npm i ${p.name}\nhttps://www.npmjs.com/package/${p.name}`);
            } catch (e) { await reply(sock, msg, '❌ Package tidak ditemukan.'); }
        }
    },
    {
        name: 'jam', aliases: ['waktu', 'tanggal'], category: 'TOOLS',
        execute: async (sock, msg) => {
            if (msg.q) {
                try { return await reply(sock, msg, `🕒 ${msg.q.trim()}\n${fmt(msg.q.trim())}`); }
                catch (e) { return reply(sock, msg, '❌ Zona waktu tidak valid. Contoh: .jam Asia/Tokyo'); }
            }
            await reply(sock, msg, '🕒 *Waktu Indonesia*\n\n' + ZONES.map(([n, z]) => `${n}: ${fmt(z)}`).join('\n'));
        }
    },
];
