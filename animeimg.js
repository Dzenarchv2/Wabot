// Ambil gambar anime acak dari beberapa sumber (kalau satu gagal, coba berikutnya)
const t = () => ({ signal: AbortSignal.timeout(8000) });
const sources = [
    async () => (await (await fetch('https://nekos.best/api/v2/waifu', t())).json()).results[0].url,
    async () => (await (await fetch('https://api.waifu.im/search?included_tags=waifu&is_nsfw=false', t())).json()).images[0].url,
    async () => (await (await fetch('https://api.waifu.pics/sfw/waifu', t())).json()).url,
];
module.exports = async () => {
    for (const s of sources) {
        try { const u = await s(); if (u) return u; } catch (e) {}
    }
    throw new Error('Semua sumber gambar gagal');
};
