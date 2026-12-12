const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { reply, fetchBuffer } = require('../lib/util');

// ---------- encoder / decoder ----------
const A32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32enc(buf) {
    let bits = 0, val = 0, out = '';
    for (const b of buf) {
        val = (val << 8) | b; bits += 8;
        while (bits >= 5) { out += A32[(val >>> (bits - 5)) & 31]; bits -= 5; }
        val &= (1 << bits) - 1;
    }
    if (bits > 0) out += A32[(val << (5 - bits)) & 31];
    while (out.length % 8) out += '=';
    return out;
}
function b32dec(str) {
    str = str.replace(/=+$/, '').toUpperCase().replace(/\s/g, '');
    let bits = 0, val = 0; const out = [];
    for (const ch of str) {
        const i = A32.indexOf(ch);
        if (i < 0) throw new Error('bukan base32');
        val = (val << 5) | i; bits += 5;
        if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; val &= (1 << bits) - 1; }
    }
    return Buffer.from(out);
}
function a85enc(buf) {
    let out = '<~';
    for (let i = 0; i < buf.length; i += 4) {
        const chunk = buf.subarray(i, i + 4), n = chunk.length;
        let v = 0;
        for (let j = 0; j < 4; j++) v = v * 256 + (j < n ? chunk[j] : 0);
        if (n === 4 && v === 0) { out += 'z'; continue; }
        const c = [];
        for (let j = 0; j < 5; j++) { c.unshift(String.fromCharCode(v % 85 + 33)); v = Math.floor(v / 85); }
        out += c.join('').slice(0, n + 1);
    }
    return out + '~>';
}
function a85dec(str) {
    str = str.trim().replace(/^<~/, '').replace(/~>$/, '').replace(/\s/g, '');
    const out = []; let i = 0;
    while (i < str.length) {
        if (str[i] === 'z') { out.push(0, 0, 0, 0); i++; continue; }
        const chunk = str.slice(i, i + 5), n = chunk.length;
        let v = 0;
        for (let j = 0; j < 5; j++) v = v * 85 + ((j < n ? chunk.charCodeAt(j) : 117) - 33);
        out.push(...[(v / 16777216) & 255, (v / 65536) & 255, (v / 256) & 255, v & 255].slice(0, n - 1));
        i += 5;
    }
    return Buffer.from(out);
}
const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const MORSE_R = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const rot = (s, n) => s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + n) % 26 + b); });
const atbash = (s) => s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(b + 25 - (c.charCodeAt(0) - b)); });

const CODECS = [
    { names: ['b64', 'base64'], enc: s => Buffer.from(s).toString('base64'), dec: s => Buffer.from(s, 'base64').toString() },
    { names: ['b32', 'base32'], enc: s => b32enc(Buffer.from(s)), dec: s => b32dec(s).toString() },
    { names: ['ascii85', 'base85', 'b85'], enc: s => a85enc(Buffer.from(s)), dec: s => a85dec(s).toString() },
    { names: ['hex'], enc: s => Buffer.from(s).toString('hex'), dec: s => Buffer.from(s.replace(/\s/g, ''), 'hex').toString() },
    { names: ['bin', 'binary'], enc: s => [...Buffer.from(s)].map(b => b.toString(2).padStart(8, '0')).join(' '), dec: s => Buffer.from(s.trim().split(/\s+/).map(b => parseInt(b, 2))).toString() },
    { names: ['oct', 'octal'], enc: s => [...Buffer.from(s)].map(b => b.toString(8).padStart(3, '0')).join(' '), dec: s => Buffer.from(s.trim().split(/\s+/).map(b => parseInt(b, 8))).toString() },
    { names: ['morse'], enc: s => s.toLowerCase().split('').map(c => c === ' ' ? '/' : MORSE[c] || '').filter(Boolean).join(' '), dec: s => s.trim().split(/\s+/).map(c => c === '/' ? ' ' : MORSE_R[c] || '').join('') },
    { names: ['rot13'], enc: s => rot(s, 13), dec: s => rot(s, 13) },
    { names: ['atbash'], enc: atbash, dec: atbash },
];

const codecCommands = CODECS.map(c => ({
    name: c.names[0], aliases: c.names.slice(1), category: 'TOOLS',
    execute: async (sock, msg) => {
        let t = msg.q.trim(), decode = false;
        if (/^-d\s/i.test(t)) { decode = true; t = t.slice(3).trim(); }
        if (!t) return reply(sock, msg, `❌ Contoh:\n.${c.names[0]} halo dunia\n.${c.names[0]} -d <hasil encode>`);
        try { await reply(sock, msg, decode ? c.dec(t) : c.enc(t)); }
        catch (e) { await reply(sock, msg, '❌ Input tidak valid untuk decode.'); }
    }
}));

const findCodec = (n) => CODECS.find(c => c.names.includes((n || '').toLowerCase()));
const list = CODECS.map(c => c.names[0]).join(', ');

// ---------- util lain ----------
function safeCalc(expr) {
    expr = expr.replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**').replace(/\s+/g, '');
    if (!/^[0-9+\-*/%().]+$/.test(expr) || expr.length > 100) throw new Error('invalid');
    if (/\*\*\*|\/\/|\.\./.test(expr)) throw new Error('invalid');
    const r = Function(`"use strict"; return (${expr})`)();
    if (typeof r !== 'number' || !isFinite(r)) throw new Error('invalid');
    return r;
}
function hexToHsl(hex) {
    let r = parseInt(hex.slice(0, 2), 16) / 255, g = parseInt(hex.slice(2, 4), 16) / 255, b = parseInt(hex.slice(4, 6), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) {
        const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
    }
    return `${Math.round(h)}°, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`;
}
const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur'.split(' ');

module.exports = [
    ...codecCommands,
    {
        name: 'encode', category: 'TOOLS',
        execute: async (sock, msg, args) => {
            const c = findCodec(args[0]); const t = args.slice(1).join(' ');
            if (!c || !t) return reply(sock, msg, `❌ Contoh: .encode b64 halo\nJenis: ${list}`);
            await reply(sock, msg, c.enc(t));
        }
    },
    {
        name: 'decode', category: 'TOOLS',
        execute: async (sock, msg, args) => {
            const c = findCodec(args[0]); const t = args.slice(1).join(' ');
            if (!c || !t) return reply(sock, msg, `❌ Contoh: .decode b64 aGFsbw==\nJenis: ${list}`);
            try { await reply(sock, msg, c.dec(t)); } catch (e) { await reply(sock, msg, '❌ Input tidak valid.'); }
        }
    },
    { name: 'upper', category: 'TOOLS', execute: async (s, m) => m.q ? reply(s, m, m.q.toUpperCase()) : reply(s, m, '❌ Contoh: .upper halo') },
    { name: 'lower', category: 'TOOLS', execute: async (s, m) => m.q ? reply(s, m, m.q.toLowerCase()) : reply(s, m, '❌ Contoh: .lower HALO') },
    { name: 'reverse', category: 'TOOLS', execute: async (s, m) => m.q ? reply(s, m, [...m.q].reverse().join('')) : reply(s, m, '❌ Contoh: .reverse halo') },
    {
        name: 'lorem', category: 'TOOLS',
        execute: async (sock, msg, args) => {
            const n = Math.min(Math.max(parseInt(args[0]) || 30, 5), 300);
            const w = Array.from({ length: n }, () => LOREM[Math.floor(Math.random() * LOREM.length)]);
            await reply(sock, msg, w.join(' ').replace(/^./, c => c.toUpperCase()) + '.');
        }
    },
    {
        name: 'url', category: 'TOOLS',
        execute: async (sock, msg) => {
            let t = msg.q.trim(); if (!t) return reply(sock, msg, '❌ Contoh: .url halo dunia\n.url -d halo%20dunia');
            try {
                if (/^-d\s/i.test(t)) return await reply(sock, msg, decodeURIComponent(t.slice(3).trim()));
                await reply(sock, msg, encodeURIComponent(t));
            } catch (e) { await reply(sock, msg, '❌ Input tidak valid.'); }
        }
    },
    {
        name: 'jwt', category: 'TOOLS',
        execute: async (sock, msg) => {
            const parts = msg.q.trim().split('.');
            if (parts.length < 2) return reply(sock, msg, '❌ Contoh: .jwt <token>');
            try {
                const dec = (p) => JSON.stringify(JSON.parse(Buffer.from(p, 'base64url').toString()), null, 2);
                await reply(sock, msg, `*HEADER*\n${dec(parts[0])}\n\n*PAYLOAD*\n${dec(parts[1])}`);
            } catch (e) { await reply(sock, msg, '❌ Token JWT tidak valid.'); }
        }
    },
    {
        name: 'calc', aliases: ['calculator', 'hitung'], category: 'TOOLS',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .calc 12*(3+4)');
            try { await reply(sock, msg, `🧮 ${msg.q.trim()} = *${+safeCalc(msg.q).toFixed(10)}*`); }
            catch (e) { await reply(sock, msg, '❌ Ekspresi tidak valid. Boleh: angka dan + - * / % ^ ( )'); }
        }
    },
    {
        name: 'color', aliases: ['warna'], category: 'TOOLS',
        execute: async (sock, msg) => {
            let hex = msg.q.trim().replace('#', '').toLowerCase();
            if (/^[0-9a-f]{3}$/.test(hex)) hex = hex.split('').map(c => c + c).join('');
            if (!/^[0-9a-f]{6}$/.test(hex)) return reply(sock, msg, '❌ Contoh: .color #ff8800');
            const out = path.join(os.tmpdir(), `c_${Date.now()}.png`);
            try {
                execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `color=c=0x${hex}:s=300x300`, '-frames:v', '1', out]);
                const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
                await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(out), caption: `🎨 *#${hex.toUpperCase()}*\nRGB: ${rgb.join(', ')}\nHSL: ${hexToHsl(hex)}` }, { quoted: msg });
            } catch (e) { await reply(sock, msg, '❌ Gagal membuat gambar warna.'); }
            finally { fs.rmSync(out, { force: true }); }
        }
    },
    {
        name: 'readmore', category: 'TOOLS',
        execute: async (sock, msg) => {
            const [a, ...b] = msg.q.split('|');
            if (!b.length) return reply(sock, msg, '❌ Contoh: .readmore teks awal|teks tersembunyi');
            await reply(sock, msg, a.trim() + String.fromCharCode(8206).repeat(4001) + b.join('|').trim());
        }
    },
    {
        name: 'qr', category: 'TOOLS',
        execute: async (sock, msg) => {
            if (!msg.q) return reply(sock, msg, '❌ Contoh: .qr https://google.com');
            await sock.sendMessage(msg.key.remoteJid, { image: { url: `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(msg.q)}` }, caption: '✅ QR Code jadi!' }, { quoted: msg });
        }
    },
    {
        name: 'ssweb', aliases: ['ss'], category: 'TOOLS',
        execute: async (sock, msg) => {
            let u = msg.q.trim(); if (!u) return reply(sock, msg, '❌ Contoh: .ssweb https://google.com');
            if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
            await sock.sendMessage(msg.key.remoteJid, { image: { url: `https://image.thum.io/get/width/1280/crop/720/${u}` }, caption: `🖼️ ${u}` }, { quoted: msg });
        }
    },
    {
        name: 'tts', category: 'TOOLS',
        execute: async (sock, msg, args) => {
            let lang = 'id', t = msg.q.trim();
            if (/^[a-z]{2}$/i.test(args[0] || '') && args.length > 1) { lang = args[0].toLowerCase(); t = args.slice(1).join(' '); }
            if (!t) return reply(sock, msg, '❌ Contoh: .tts halo semua\n.tts en hello everyone');
            if (t.length > 200) return reply(sock, msg, '❌ Maksimal 200 karakter.');
            const base = path.join(os.tmpdir(), `tts_${Date.now()}`);
            try {
                const mp3 = await fetchBuffer(`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(t)}`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
                fs.writeFileSync(`${base}.mp3`, mp3);
                execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.mp3`, '-c:a', 'libopus', '-b:a', '48k', `${base}.ogg`]);
                await sock.sendMessage(msg.key.remoteJid, { audio: fs.readFileSync(`${base}.ogg`), mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: msg });
            } catch (e) { await reply(sock, msg, '❌ Gagal membuat suara. Cek koneksi atau kode bahasa.'); }
            finally { for (const x of ['mp3', 'ogg']) fs.rmSync(`${base}.${x}`, { force: true }); }
        }
    },
];
