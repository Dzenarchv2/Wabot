#!/usr/bin/env node
/**
 * Wabot v2.0.0 - Multi-feature WhatsApp Bot
 * Entry point with graceful shutdown, health check, and process management.
 */

const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

// --- Graceful shutdown handlers ---
let isShuttingDown = false;
const servers = [];
const childProcesses = [];

function registerServer(server) {
  servers.push(server);
}

function registerChildProcess(cp) {
  childProcesses.push(cp);
}

async function gracefulShutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`\n🛑 Menerima sinyal ${signal}, mematikan Wabot dengan aman...`);

  // Hentikan semua server HTTP
  for (const server of servers) {
    try {
      await new Promise((resolve) => server.close(resolve));
    } catch (e) {
      console.error('Gagal menutup server:', e.message);
    }
  }

  // Bunuhi semua proses anak (misal server Python)
  for (const cp of childProcesses) {
    try {
      cp.kill('SIGTERM');
    } catch (e) {}
  }

  console.log('✅ Wabot telah dimatikan dengan aman.');
  process.exit(0);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('uncaughtException', (e) => {
  console.error('[uncaughtException]', e);
  gracefulShutdown('uncaughtException');
});
process.on('unhandledRejection', (e) => {
  console.error('[unhandledRejection]', e);
});

function start(name, file) {
  try {
    require(file);
    console.log(`▶️  ${name} dijalankan`);
  } catch (e) {
    console.error(`❌ ${name} gagal start:`, e.message);
  }
}

// Start API server
const apiModule = require('./api.js');
if (apiModule.server && typeof apiModule.server.listen === 'function') {
  registerServer(apiModule.server);
}

// Start Bot WhatsApp (optional via env)
if (process.env.WABOT_SKIP_BOT !== '1') {
  start('Bot WhatsApp', './bot.js');
}

// Start Python server (integrasi bidzen)
const pyPath = path.join(__dirname, 'integrasi bidzen', 'server.py');
if (require('fs').existsSync(pyPath)) {
  const pyServer = spawn('python3', [pyPath], { stdio: 'inherit' });
  registerChildProcess(pyServer);
  pyServer.on('exit', (code) => {
    if (code !== 0 && !isShuttingDown) {
      console.error(`❌ Server Python keluar dengan kode ${code}`);
    }
  });
  console.log('▶️  Server Python dijalankan');
} else {
  console.log('⚠️  Server Python tidak ditemukan, dilewati.');
}

// Health check endpoint sederhana (port 3001 atau env HEALTH_PORT)
const HEALTH_PORT = Number(process.env.HEALTH_PORT || 3001);
const healthServer = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/health' || url.pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      pid: process.pid
    }));
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

healthServer.listen(HEALTH_PORT, '127.0.0.1', () => {
  registerServer(healthServer);
  console.log(`💓 Health check di http://127.0.0.1:${HEALTH_PORT}/health`);
});

console.log('🔰 Wabot v2.0.0 siap.');
