// Namuna maʼlumotlarni bazaga yozish:  npm run seed   (bazani tozalab qayta toʻldirish: npm run seed -- --reset)
'use strict';
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool, tx, migrate } = require('./db');
const store = require('./store');
const { core } = require('./logic');

async function seedDb({ reset = false } = {}) {
  await migrate();
  return tx(async db => {
    const { rows } = await db.query('SELECT count(*)::int AS n FROM users');
    if (rows[0].n > 0 && !reset) { console.log('Bazada maʼlumot bor — seed oʻtkazib yuborildi.'); return false; }
    if (reset) await db.query('TRUNCATE users, clubs, members, rooms, events, registrations, attendance, waitlist, comments, applications, points, bookings, expenses, proposals, reports, feed, notifs, logs, tickets, settings RESTART IDENTITY CASCADE');
    const S = core().seed();
    const pw = {};
    for (const u of S.users) { if (u.pw) pw[u.id] = await bcrypt.hash(process.env.DEMO_PASSWORD || u.pw, 10); delete u.pw; }
    if (process.env.ADMIN_PASSWORD) { const a = S.users.find(u => u.role === 'admin'); pw[a.id] = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10); }
    S.logs = S.logs.map(l => ({ t: l.t, who: l.who, what: l.what }));
    const n = await store.save(db, store.empty(), S, pw);
    console.log('Seed tayyor:', n, 'ta yozuv.');
    return true;
  });
}
module.exports = { seedDb };
if (require.main === module) seedDb({ reset: process.argv.includes('--reset') }).then(() => pool.end()).catch(e => { console.error(e); process.exit(1); });
