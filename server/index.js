'use strict';
require('dotenv').config();
process.env.TZ = process.env.TZ || 'Asia/Tashkent';
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, tx, migrate } = require('./db');
const store = require('./store');
const { core } = require('./logic');
const { view } = require('./view');
const { seedDb } = require('./seed');

const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret-change-me';
const DEMO = process.env.DEMO_ACCOUNTS !== 'false';
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || !process.env.QR_SECRET)) console.warn('OGOHLANTIRISH: JWT_SECRET va QR_SECRET oʻrnatilmagan!');

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(compression());
app.use(express.json({ limit: '4mb' }));
if (process.env.CORS_ORIGIN) app.use((req, res, next) => { res.set('Access-Control-Allow-Origin', process.env.CORS_ORIGIN); res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization'); res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); if (req.method === 'OPTIONS') return res.sendStatus(204); next(); });

// ---------- autentifikatsiya ----------
function userId(req) {
  const h = req.get('authorization') || '';
  if (!h.startsWith('Bearer ')) return null;
  try { return jwt.verify(h.slice(7), JWT_SECRET).sub; } catch (e) { return null; }
}
const sign = (id, remember) => jwt.sign({ sub: id }, JWT_SECRET, { expiresIn: remember === false ? '12h' : '30d' });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { err: 'Juda koʻp urinish. 15 daqiqadan soʻng qayta urinib koʻring.' } });
const actLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false, message: { err: 'Juda koʻp soʻrov. Birozdan soʻng urinib koʻring.' } });

// ---------- kiruvchi maʼlumotlarni tozalash ----------
const IMG_MAX = 450000;
function sanitize(v, k) {
  if (typeof v === 'string') {
    if (k === 'img') { if (!/^data:image\/(jpeg|png|webp);base64,/.test(v) || v.length > IMG_MAX) throw new Error('Rasm formati yoki hajmi notoʻgʻri'); return v; }
    return v.trim().slice(0, 4000);
  }
  if (Array.isArray(v)) {
    if (k === 'imgs') { if (v.length > 9) throw new Error('Koʻpi bilan 9 ta rasm yuklash mumkin'); return v.map(x => sanitize(x, 'img')); }
    return v.slice(0, 50).map(x => sanitize(x));
  }
  if (v && typeof v === 'object') { const o = {}; for (const [kk, vv] of Object.entries(v)) { if (kk === '__proto__' || kk === 'constructor' || kk === 'prototype') continue; o[kk] = sanitize(vv, kk); } return o; }
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  return v;
}

// ---------- API ----------
app.get('/api/health', async (req, res) => {
  let db = false; try { await pool.query('SELECT 1'); db = true; } catch (e) {}
  res.json({ ok: true, app: 'uniclub', db, demo: DEMO, time: new Date().toISOString() });
});

app.get('/api/state', async (req, res, next) => {
  try {
    const uid = userId(req);
    const { S } = await store.load(pool);
    const u = uid && S.users.find(x => x.id === uid && x.status === 'active');
    res.set('Cache-Control', 'no-store').json(view(S, u ? uid : null));
  } catch (e) { next(e); }
});

app.get('/api/qr', async (req, res, next) => {
  try {
    const uid = userId(req); if (!uid) return res.status(401).json({ error: 'Bu amal uchun tizimga kiring' });
    const { S } = await store.load(pool);
    const api = core(S);
    const W = (S.settings && S.settings.qrWindow) || 30;
    res.set('Cache-Control', 'no-store').json({ token: api.makeToken(uid), ttl: W - Math.floor(Date.now() / 1000) % W });
  } catch (e) { next(e); }
});

const AUTH_ACTIONS = new Set(['login', 'register', 'password', 'forgot', 'logout']);
const BLOCKED = new Set(['reset']);

app.post('/api/act/:name', actLimiter, async (req, res, next) => {
  const name = req.params.name;
  let p;
  try { p = sanitize(req.body || {}); } catch (e) { return res.json({ err: e.message }); }
  try {
    if (BLOCKED.has(name)) return res.status(403).json({ err: 'Ruxsat berilmagan' });
    if (name === 'login') return loginLimiter(req, res, () => doLogin(p, res).catch(next));
    if (name === 'logout') return res.json({ ok: true, msg: 'Tizimdan chiqdingiz' });
    if (name === 'forgot') return res.json({ ok: true, msg: 'Agar bu email roʻyxatdan oʻtgan boʻlsa, parolni tiklash havolasi yuborildi.' });
    const uid = userId(req);
    const out = await tx(async db => {
      const { S, pw } = await store.load(db);
      const me = uid ? S.users.find(u => u.id === uid) : null;
      if (uid && (!me || me.status !== 'active')) return { status: 401, body: { err: 'Hisobingiz bloklangan. Yoshlar bilan ishlash boʻlimiga murojaat qiling.' } };
      S.session = me ? me.id : null;
      const before = structuredClone(S);
      const api = core(S);
      let pwSet = null, token = null, r;
      if (name === 'register') {
        if (!p.pw || String(p.pw).length < 8) return { body: { err: 'Parol kamida 8 belgidan iborat boʻlsin.' } };
        if (!/^U\d{7}$/.test(String(p.id || '').toUpperCase())) return { body: { err: 'ID raqami U va 7 ta raqamdan iborat boʻlishi kerak.' } };
        p.id = String(p.id).toUpperCase();
        r = api.LOCAL.register(p);
        if (!r.err) { const nu = S.users.find(u => u.id === p.id); delete nu.pw; pwSet = { [p.id]: await bcrypt.hash(p.pw, 10) }; token = sign(p.id, true); }
      } else if (name === 'password') {
        if (!me) return { status: 401, body: { err: 'Bu amal uchun tizimga kiring' } };
        if (!pw[me.id] || !(await bcrypt.compare(String(p.old || ''), pw[me.id]))) return { body: { err: 'Joriy parol notoʻgʻri.' } };
        if (String(p.pw || '').length < 8) return { body: { err: 'Parol kamida 8 belgidan iborat boʻlsin.' } };
        pwSet = { [me.id]: await bcrypt.hash(p.pw, 10) };
        S.logs.unshift({ t: stampNow(), who: me.name, what: 'Parol oʻzgartirildi' });
        r = { ok: true, msg: 'Parol yangilandi' };
      } else {
        const fn = api.LOCAL[name];
        if (!fn || AUTH_ACTIONS.has(name)) return { status: 404, body: { err: 'Nomaʼlum amal' } };
        r = fn(p) || {};
      }
      if (r.err) return { body: { err: r.err, vars: r.vars, line: r.line } };
      const after = api.get();
      for (const u of after.users) delete u.pw;
      await store.save(db, before, after, pwSet);
      const viewer = token ? p.id : (after.session || null);
      return { body: { ok: true, msg: r.msg, vars: r.vars, line: r.line, token, state: view(after, viewer) } };
    });
    res.status(out.status || 200).json(out.body);
  } catch (e) {
    if (e.code === '23505') return res.json({ err: 'Bu vaqt allaqachon band' });
    next(e);
  }
});
const stampNow = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

async function doLogin(p, res) {
  const v = String(p.id || '').trim().toLowerCase();
  const { rows } = await pool.query('SELECT id, pw_hash, status, name FROM users WHERE lower(id)=$1 OR lower(email)=$1 LIMIT 1', [v]);
  const u = rows[0];
  if (!u || !u.pw_hash || !(await bcrypt.compare(String(p.pw || ''), u.pw_hash))) return res.json({ err: 'Login yoki parol notoʻgʻri.' });
  if (u.status !== 'active') return res.json({ err: 'Hisobingiz bloklangan. Yoshlar bilan ishlash boʻlimiga murojaat qiling.' });
  await pool.query('INSERT INTO logs (t,who,what) VALUES ($1,$2,$3)', [stampNow(), u.name, 'Tizimga kirdi']);
  const { S } = await store.load(pool);
  res.json({ ok: true, msg: 'Xush kelibsiz, {n}!', vars: { n: u.name.split(' ')[0] }, token: sign(u.id, p.remember), state: view(S, u.id) });
}

app.use('/api', (req, res) => res.status(404).json({ error: 'Topilmadi' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Server xatosi. Birozdan soʻng qayta urinib koʻring.' }); });

// ---------- frontend ----------
const PUB = path.join(__dirname, '..', 'public');
app.use(express.static(PUB, { setHeaders: (res, f) => { if (/index\.html$|sw\.js$|manifest\.json$/.test(f)) res.set('Cache-Control', 'no-cache'); } }));
app.get('*', (req, res) => res.sendFile(path.join(PUB, 'index.html')));

(async () => {
  try {
    await migrate();
    if (process.env.AUTO_SEED !== 'false') await seedDb();
  } catch (e) { console.error('Bazani tayyorlashda xato:', e.message); }
  app.listen(PORT, () => console.log(`UniClub ishga tushdi: http://localhost:${PORT}`));
})();
