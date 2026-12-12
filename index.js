// index.js - jalankan API (+ web statis) dan bot WhatsApp sekaligus
// Pakai: node index.js

// Biar satu error nggak mematikan semuanya
process.on('uncaughtException', (e) => console.error('[uncaughtException]', e));
process.on('unhandledRejection', (e) => console.error('[unhandledRejection]', e));

function start(name, file) {
    try {
        require(file);
        console.log(`▶️  ${name} dijalankan`);
    } catch (e) {
        console.error(`❌ ${name} gagal start:`, e.message);
    }
}

start('API', './api.js');
start('Bot WhatsApp', './bot.js');
