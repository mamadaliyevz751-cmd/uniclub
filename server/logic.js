// Umumiy biznes mantigʻi (core.js) — brauzerdagi namoyish rejimi bilan bir xil fayl.
// Har bir soʻrov uchun alohida, toza kontekstda ishga tushiriladi (sana/vaqt har doim yangi).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const QR_SECRET = process.env.QR_SECRET || 'dev-qr-secret-change-me';
const CODE = fs.readFileSync(path.join(__dirname, 'core.js'), 'utf8');
const PRELUDE = "let lang='uz';const TR={};const L=(s,v)=>{let r=String(s);if(v)for(const k in v)r=r.split('{'+k+'}').join(v[k]);return r};let S=null;\n";
const script = new vm.Script(PRELUDE + CODE + '\n;({LOCAL,decideLocal,seed,makeToken,checkToken,ranking,set:(x)=>{S=x},get:()=>S});', { filename: 'core.js' });
const hmacSig = s => crypto.createHmac('sha256', QR_SECRET).update(String(s)).digest('base64url').slice(0, 16);

function core(S) {
  const ctx = vm.createContext({ console, QR_SECRET_ENV: QR_SECRET, SIG_IMPL: hmacSig, Intl, Date, Math, JSON });
  const api = script.runInContext(ctx, { timeout: 2000 });
  if (S) api.set(S);
  return api;
}
module.exports = { core };
