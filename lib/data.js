// Penyimpanan data bot (user, grup, pengaturan) di data.json
const fs = require('fs');
const FILE = process.env.WABOT_DATA_FILE || './data.json';
const d = { users: {}, groups: {}, settings: {} };
try { Object.assign(d, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch (e) {}
d.users ??= {}; d.groups ??= {}; d.settings ??= {}; d.alias ??= {};

let timer = null;
const save = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
        try { fs.writeFileSync(FILE, JSON.stringify(d)); } catch (e) { console.error('Gagal simpan data.json:', e.message); }
    }, 1000);
};

module.exports = {
    d, save,
    settings: d.settings,
    // nama tampilan dari ID mana pun (nomor biasa atau LID)
    nameOf: (id) => d.users[id]?.name || d.users[d.alias[id]]?.name || id,
    user: (id) => {
        const u = (d.users[id] ??= {});
        u.points ??= 0; u.xp ??= 0; u.wins ??= 0; u.daily ??= 0;
        return u;
    },
    group: (jid) => (d.groups[jid] ??= {}),
};
