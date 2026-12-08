{
/* ================= yordamchilar ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};

/* ================= tarjima ================= */
const TR={};DICT.trim().split('\n').forEach(l=>{const p=l.split('|');if(p.length>=3)TR[p[0].trim()]=[p[1].trim(),p[2].trim()]});
const PREF=ls.get('uc5_pref',{lang:'uz',theme:null,zoom:1,contrast:false});
let lang=PREF.lang;
const L=(s,v)=>{let r=s;if(lang!=='uz'){const x=TR[s];if(x)r=x[lang==='ru'?0:1]}if(v)for(const k in v)r=r.split('{'+k+'}').join(v[k]);return r};
const savePref=()=>ls.set('uc5_pref',PREF);
