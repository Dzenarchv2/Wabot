module.exports = {
    name: 'ping',
    execute: async (sock, msg, args, text) => {
        const start = Date.now();
        await sock.sendMessage(msg.key.remoteJid, { text: 'Pong! 🏓' }, { quoted: msg });
        const end = Date.now();
        await sock.sendMessage(msg.key.remoteJid, { text: `Kecepatan Respon: ${end - start}ms` }, { quoted: msg });
    }
};
