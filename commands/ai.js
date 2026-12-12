const Groq = require("groq-sdk");

module.exports = {
    name: 'ai',
    execute: async (sock, msg, args, text) => {
        const jid = msg.key.remoteJid;
        if (!process.env.GROQ_API_KEY) {
            return await sock.sendMessage(jid, { text: '❌ GROQ_API_KEY belum diisi di file .env' }, { quoted: msg });
        }
        const prompt = text.slice(4).trim();
        if (!prompt) return await sock.sendMessage(jid, { text: '❌ Kirim pertanyaan! Contoh: .ai Halo' }, { quoted: msg });

        try {
            const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
            await sock.sendMessage(jid, { text: '🤖 AI sedang berpikir...' }, { quoted: msg });
            const chatCompletion = await groq.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                model: "llama-3.1-8b-instant",
            });
            const aiText = chatCompletion.choices[0]?.message?.content || "Maaf, AI tidak bisa menjawab.";
            await sock.sendMessage(jid, { text: aiText }, { quoted: msg });
        } catch (error) {
            console.error('Error AI:', error);
            await sock.sendMessage(jid, { text: '❌ Gagal memproses AI. Cek API Key atau limit.' }, { quoted: msg });
        }
    }
};
