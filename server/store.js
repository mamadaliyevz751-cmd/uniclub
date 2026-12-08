// Maʼlumotlar bazasi <-> ilova holati (frontend bilan bir xil shakl) oʻrtasidagi koʻprik.
// load(): barcha jadvallardan holat obyektini yigʻadi.
// save(): oʻzgarishlarni topib (diff), faqat oʻzgargan qatorlarni yozadi.
'use strict';

const num = v => (v === null || v === undefined ? v : Number(v));

async function load(db, opts = {}) {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const par = typeof db.totalCount === 'number'; // pool: parallel; bitta ulanish: ketma-ket
  const all = par ? (a => Promise.all(a.map(f => f()))) : (async a => { const r = []; for (const f of a) r.push(await f()); return r; });
  const [users, clubs, members, rooms, events, regs, att, wait, comments, apps, points, bookings, expenses, proposals, reports, feed, notifs, logs, tickets, settings] = await all([
    () => q('SELECT * FROM users ORDER BY created_at, id'), () => q('SELECT * FROM clubs ORDER BY id'), () => q('SELECT * FROM members ORDER BY club_id, since'),
    () => q('SELECT * FROM rooms ORDER BY name'), () => q('SELECT * FROM events ORDER BY date, h'), () => q('SELECT * FROM registrations'),
    () => q('SELECT event_id, user_id FROM attendance ORDER BY at'), () => q('SELECT * FROM waitlist ORDER BY pos'), () => q('SELECT * FROM comments ORDER BY date DESC'),
    () => q('SELECT * FROM applications ORDER BY date'), () => q('SELECT * FROM points ORDER BY id'), () => q('SELECT * FROM bookings'), () => q('SELECT * FROM expenses ORDER BY date'),
    () => q('SELECT * FROM proposals ORDER BY date'), () => q('SELECT * FROM reports ORDER BY date'), () => q('SELECT * FROM feed ORDER BY date DESC'),
    opts.notifsFor ? () => q('SELECT * FROM notifs WHERE to_user = $1 ORDER BY date DESC LIMIT 200', [opts.notifsFor]) : () => q('SELECT * FROM notifs ORDER BY date DESC'),
    () => q('SELECT * FROM logs ORDER BY id DESC LIMIT 300'), () => q('SELECT * FROM tickets ORDER BY date DESC'), () => q('SELECT * FROM settings')
  ]);
  const pw = {};
  const S = { v: 5, session: null };
  S.users = users.map(u => { pw[u.id] = u.pw_hash; return { id: u.id, role: u.role, name: u.name, email: u.email, fac: u.fac, year: u.year, status: u.status, interests: u.interests || [], leads: u.leads || undefined, ns: u.ns || {}, tg: u.tg, phone: u.phone, avatar: u.avatar, pts: u.pts, favs: u.favs || [], favEv: u.fav_ev || [], clubs: {}, history: [] }; });
  const U = Object.fromEntries(S.users.map(u => [u.id, u]));
  S.clubs = clubs.map(c => ({ id: c.id, n: c.n, cat: c.cat, fac: c.fac, mem: c.mem, open: c.open, day: c.day, time: c.time, room: c.room, lead: c.lead, cap: c.cap, capId: c.cap_id, act: c.act, goal: c.goal, cond: c.cond, tags: c.tags || [], rate: num(c.rate), budget: num(c.budget), status: c.status, gallery: c.gallery || [] }));
  S.members = {};
  for (const m of members) {
    (S.members[m.club_id] = S.members[m.club_id] || []).push({ uid: m.uid, name: m.name, pos: m.pos, since: m.since, events: m.events, att: m.att });
    if (U[m.uid]) U[m.uid].clubs[m.club_id] = { pos: m.pos, since: m.since };
  }
  for (const p of points) if (U[p.user_id]) U[p.user_id].history.push(clean({ id: num(p.id), kind: p.kind, pts: p.pts, date: p.date, ev: p.event_id, club: p.club_id, note: p.note, count: p.count }));
  S.rooms = rooms.map(r => ({ id: r.id, name: r.name, building: r.building, capacity: r.capacity, type: r.type, equipment: r.equipment, active: r.active }));
  const E = {};
  S.events = events.map(e => (E[e.id] = { id: e.id, club: e.club_id, n: e.n, type: e.type, date: e.date, h: e.h, end: e.end_t, place: e.place, seats: e.seats, taken: e.taken, dl: e.dl, rate: num(e.rate), pop: e.pop, status: e.status, attOthers: e.att_others === null ? undefined : e.att_others, waitOthers: e.wait_others, regs: [], att: [], wait: [], comments: [] }));
  for (const r of regs) E[r.event_id] && E[r.event_id].regs.push(r.user_id);
  for (const r of att) E[r.event_id] && E[r.event_id].att.push(r.user_id);
  for (const r of wait) E[r.event_id] && E[r.event_id].wait.push(r.user_id);
  for (const c of comments) E[c.event_id] && E[c.event_id].comments.push({ id: c.id, uid: c.user_id, name: c.name, stars: c.stars, text: c.text, date: c.date, status: c.status, reports: c.reports });
  S.apps = apps.map(a => ({ id: a.id, club: a.club_id, uid: a.user_id, name: a.name, info: a.info, note: a.note, date: a.date, status: a.status, hist: a.hist || [] }));
  S.bookings = bookings.map(b => ({ id: b.id, room: b.room, slot: b.slot, date: b.date, club: b.club_id, status: b.status }));
  S.expenses = expenses.map(x => ({ id: x.id, club: x.club_id, date: x.date, text: x.text, amount: num(x.amount), status: x.status, approver: x.approver }));
  S.proposals = proposals.map(p => ({ id: p.id, n: p.n, cat: p.cat, goal: p.goal, lead: p.lead, uid: p.user_id, name: p.name, members: p.members, date: p.date, status: p.status }));
  S.reports = reports.map(r => clean({ id: r.id, club: r.club_id, period: r.period, date: r.date, status: r.status, stats: r.stats || [], comment: r.comment, adminNote: r.admin_note }));
  S.feed = feed.map(f => clean({ id: f.id, who: f.who, club: f.club_id, date: f.date, txt: f.txt, pin: f.pin, reports: f.reports, status: f.status, aud: f.aud, ev: f.ev }));
  S.notifs = notifs.map(n => ({ id: n.id, to: n.to_user, type: n.type, title: n.title, text: n.text, link: n.link, date: n.date, read: n.read }));
  S.logs = logs.map(l => ({ id: num(l.id), t: l.t, who: l.who, what: l.what }));
  S.tickets = tickets.map(t => ({ id: t.id, uid: t.user_id, name: t.name, email: t.email, subject: t.subject, text: t.text, date: t.date, status: t.status, reply: t.reply }));
  const st = Object.fromEntries(settings.map(s => [s.key, s.value]));
  S.settings = st.general || {};
  S.rules = st.rules || { attend: 20, member: 50, organize: 80, win: 120, position: 60 };
  return { S, pw };
}
function clean(o) { for (const k of Object.keys(o)) if (o[k] === null || o[k] === undefined) delete o[k]; return o; }

// ---------- holat -> jadval qatorlari ----------
const TABLES = {
  users: { pk: ['id'], json: ['ns'] },
  clubs: { pk: ['id'], json: ['gallery'] },
  rooms: { pk: ['id'] },
  members: { pk: ['club_id', 'uid'] },
  events: { pk: ['id'] },
  registrations: { pk: ['event_id', 'user_id'] },
  attendance: { pk: ['event_id', 'user_id'] },
  waitlist: { pk: ['event_id', 'user_id'] },
  comments: { pk: ['id'] },
  applications: { pk: ['id'], json: ['hist'] },
  bookings: { pk: ['id'] },
  expenses: { pk: ['id'] },
  proposals: { pk: ['id'] },
  reports: { pk: ['id'], json: ['stats'] },
  feed: { pk: ['id'] },
  notifs: { pk: ['id'] },
  tickets: { pk: ['id'] },
  settings: { pk: ['key'], json: ['value'] }
};
const ORDER = ['users', 'clubs', 'rooms', 'members', 'events', 'registrations', 'attendance', 'waitlist', 'comments', 'applications', 'bookings', 'expenses', 'proposals', 'reports', 'feed', 'notifs', 'tickets', 'settings'];

function rows(S) {
  const R = {};
  R.users = S.users.map(u => ({ id: u.id, role: u.role, name: u.name, email: u.email, fac: u.fac || '', year: u.year || 0, status: u.status, interests: u.interests || [], leads: u.leads || null, ns: u.ns || {}, tg: !!u.tg, phone: u.phone || '', avatar: u.avatar || null, pts: u.pts || 0, favs: u.favs || [], fav_ev: u.favEv || [] }));
  R.clubs = S.clubs.map(c => ({ id: c.id, n: c.n, cat: c.cat, fac: c.fac || '', mem: c.mem || 0, open: !!c.open, day: c.day || '', time: c.time || '', room: c.room || '', lead: c.lead || '', cap: c.cap || '', cap_id: c.capId || null, act: c.act || 0, goal: c.goal || '', cond: c.cond || '', tags: c.tags || [], rate: c.rate || 0, budget: c.budget || 0, status: c.status || 'active', gallery: c.gallery || [] }));
  R.rooms = (S.rooms || []).map(r => ({ id: r.id, name: r.name, building: r.building, capacity: r.capacity, type: r.type || '', equipment: r.equipment || '', active: r.active !== false }));
  const mem = new Map();
  for (const [cid, list] of Object.entries(S.members || {})) for (const m of list) mem.set(cid + '|' + m.uid, { club_id: cid, uid: m.uid, name: m.name, pos: m.pos, since: m.since, events: m.events || 0, att: m.att ?? 100 });
  for (const u of S.users) for (const [cid, v] of Object.entries(u.clubs || {})) { const k = cid + '|' + u.id; if (!mem.has(k)) mem.set(k, { club_id: cid, uid: u.id, name: u.name, pos: v.pos, since: v.since, events: 0, att: 100 }); else mem.get(k).pos = v.pos; }
  R.members = [...mem.values()].filter(m => S.clubs.some(c => c.id === m.club_id));
  R.events = []; R.registrations = []; R.attendance = []; R.waitlist = []; R.comments = [];
  for (const e of S.events) {
    R.events.push({ id: e.id, club_id: e.club, n: e.n, type: e.type, date: e.date, h: e.h, end_t: e.end, place: e.place, seats: e.seats, taken: e.taken, dl: e.dl, rate: e.rate || 0, pop: e.pop || 0, status: e.status, att_others: e.attOthers ?? null, wait_others: e.waitOthers || 0 });
    for (const id of new Set(e.regs)) R.registrations.push({ event_id: e.id, user_id: id });
    for (const id of new Set(e.att)) R.attendance.push({ event_id: e.id, user_id: id });
    e.wait.forEach((id, i) => R.waitlist.push({ event_id: e.id, user_id: id, pos: i }));
    for (const c of e.comments) R.comments.push({ id: c.id, event_id: e.id, user_id: c.uid || null, name: c.name, stars: c.stars, text: c.text, date: c.date, status: c.status, reports: c.reports || 0 });
  }
  R.applications = S.apps.map(a => ({ id: a.id, club_id: a.club, user_id: a.uid, name: a.name, info: a.info || '', note: a.note || '', date: a.date, status: a.status, hist: a.hist || [] }));
  R.bookings = S.bookings.map(b => ({ id: b.id, room: b.room, slot: b.slot, date: b.date, club_id: b.club, status: b.status }));
  R.expenses = S.expenses.map(x => ({ id: x.id, club_id: x.club, date: x.date, text: x.text, amount: x.amount, status: x.status, approver: x.approver || '' }));
  R.proposals = S.proposals.map(p => ({ id: p.id, n: p.n, cat: p.cat, goal: p.goal, lead: p.lead || '', user_id: p.uid, name: p.name, members: p.members || 10, date: p.date, status: p.status }));
  R.reports = S.reports.map(r => ({ id: r.id, club_id: r.club, period: r.period, date: r.date, status: r.status, stats: r.stats || [], comment: r.comment || '', admin_note: r.adminNote || null }));
  R.feed = S.feed.map(f => ({ id: f.id, who: f.who, club_id: f.club || null, date: f.date, txt: f.txt, pin: !!f.pin, reports: f.reports || 0, status: f.status || 'ok', aud: f.aud || 'all', ev: f.ev || null }));
  R.notifs = S.notifs.map(n => ({ id: n.id, to_user: n.to, type: n.type, title: n.title, text: n.text, link: n.link || '', date: n.date, read: !!n.read }));
  R.tickets = (S.tickets || []).map(t => ({ id: t.id, user_id: t.uid || null, name: t.name, email: t.email, subject: t.subject, text: t.text, date: t.date, status: t.status, reply: t.reply || '' }));
  R.settings = [{ key: 'general', value: S.settings || {} }, { key: 'rules', value: S.rules || {} }];
  return R;
}
const key = (t, r) => TABLES[t].pk.map(k => r[k]).join('\u0001');

// ---------- faqat oʻzgarishlarni yozish ----------
async function save(db, before, after, pwSet) {
  const A = rows(before), B = rows(after);
  let n = 0;
  const dels = [];
  for (const t of ORDER) {
    const spec = TABLES[t], old = new Map(A[t].map(r => [key(t, r), r]));
    const now = new Map(B[t].map(r => [key(t, r), r]));
    for (const [k, r] of now) {
      const o = old.get(k);
      if (o && JSON.stringify(o) === JSON.stringify(r)) continue;
      const cols = Object.keys(r);
      const vals = cols.map(c => (spec.json || []).includes(c) ? JSON.stringify(r[c]) : r[c]);
      const upd = cols.filter(c => !spec.pk.includes(c));
      await db.query(`INSERT INTO ${t} (${cols.join(',')}) VALUES (${cols.map((_, i) => '$' + (i + 1)).join(',')}) ON CONFLICT (${spec.pk.join(',')}) DO ${upd.length ? 'UPDATE SET ' + upd.map(c => `${c}=EXCLUDED.${c}`).join(',') : 'NOTHING'}`, vals);
      n++;
    }
    if (t === 'notifs' && before._notifsPartial) continue;
    for (const [k, r] of old) if (!now.has(k)) dels.push([t, spec.pk, spec.pk.map(c => r[c])]);
  }
  for (const [t, pk, v] of dels.reverse()) { await db.query(`DELETE FROM ${t} WHERE ${pk.map((c, i) => `${c}=$${i + 1}`).join(' AND ')}`, v); n++; }
  // ballar tarixi va jurnal: faqat yangi yozuvlar (id siz) qoʻshiladi
  for (const u of after.users) for (const h of u.history) if (!h.id) { await db.query('INSERT INTO points (user_id,kind,pts,date,event_id,club_id,note,count) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [u.id, h.kind, h.pts, h.date, h.ev || null, h.club || null, h.note || null, h.count || null]); n++; }
  for (const l of [...after.logs].reverse()) if (!l.id) { await db.query('INSERT INTO logs (t,who,what) VALUES ($1,$2,$3)', [l.t, l.who, l.what]); n++; }
  if (pwSet) for (const [id, hash] of Object.entries(pwSet)) await db.query('UPDATE users SET pw_hash=$2 WHERE id=$1', [id, hash]);
  return n;
}

function empty() { return { v: 5, users: [], clubs: [], rooms: [], members: {}, events: [], apps: [], bookings: [], expenses: [], proposals: [], reports: [], feed: [], notifs: [], logs: [], tickets: [], settings: {}, rules: {} }; }

module.exports = { load, save, rows, empty };
