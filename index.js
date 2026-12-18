const { spawn } = require('child_process');
const path = require('path');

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
if (process.env.WABOT_SKIP_BOT !== '1') start('Bot WhatsApp', './bot.js');

const pyPath = path.join(__dirname, 'integrasi bidzen', 'server.py');
const pyServer = spawn('python3', [pyPath], { stdio: 'inherit' });
console.log('▶️  Server Python dijalankan');

process.on('exit', () => pyServer.kill());
