const os = require('os');

module.exports = {
    name: 'stats',
    execute: async (sock, msg, args, text) => {
        const totalMem = (os.totalmem() / 1024 / 1024).toFixed(2);
        const freeMem = (os.freemem() / 1024 / 1024).toFixed(2);
        const usedMem = (totalMem - freeMem).toFixed(2);
        const uptime = process.uptime();
        
        const hours = Math.floor(uptime / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        const seconds = Math.floor(uptime % 60);

        const teks = `💻 *SERVER STATS*\n\n` +
                     `*OS:* ${os.platform()} (${os.arch()})\n` +
                     `*CPU:* ${(os.cpus()[0]?.model || 'Unknown')}\n` +
                     `*RAM Terpakai:* ${usedMem} MB / ${totalMem} MB\n` +
                     `*Bot Uptime:* ${hours}j ${minutes}m ${seconds}s\n` +
                     `*Library:* Baileys MD`;

        await sock.sendMessage(msg.key.remoteJid, { text: teks }, { quoted: msg });
    }
};
