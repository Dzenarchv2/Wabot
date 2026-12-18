const fs = require('fs');
const path = require('path');

const DEFAULT_FILE = process.env.WABOT_SETTINGS_FILE || path.join(__dirname, '..', 'web-settings.json');

function readWebSettings(fallback = {}, file = DEFAULT_FILE) {
    let saved = {};
    try {
        saved = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }

    const prefix = saved.prefix ?? process.env.BOT_PREFIX ?? '.';
    const self = saved.self ?? fallback.self ?? false;
    if (typeof prefix !== 'string' || !prefix.trim() || prefix.length > 3 || /\s/.test(prefix)) {
        throw new Error('Prefix bot di web-settings.json tidak valid.');
    }
    if (typeof self !== 'boolean') {
        throw new Error('Mode bot di web-settings.json tidak valid.');
    }

    return { prefix, self };
}

function writeWebSettings(settings, file = DEFAULT_FILE) {
    if (
        !settings ||
        typeof settings.prefix !== 'string' ||
        !settings.prefix.trim() ||
        settings.prefix.length > 3 ||
        /\s/.test(settings.prefix) ||
        typeof settings.self !== 'boolean'
    ) {
        throw new Error('Pengaturan bot tidak valid.');
    }

    const temporaryFile = `${file}.tmp`;
    fs.writeFileSync(temporaryFile, `${JSON.stringify(settings, null, 2)}\n`, { mode: 0o600 });
    fs.chmodSync(temporaryFile, 0o600);
    fs.renameSync(temporaryFile, file);
    return settings;
}

module.exports = { readWebSettings, writeWebSettings };
