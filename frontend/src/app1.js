let S=ls.get('uc5_state',null);
if(!S||S.v!==5)S=seed();
const API={on:false,token:ls.get('uc5_token',null)};
async function api(path,opt){opt=opt||{};const h={'Content-Type':'application/json'};if(API.token)h.Authorization='Bearer '+API.token;const r=await fetch('api'+path,{method:opt.method||'GET',headers:h,body:opt.body!==undefined?JSON.stringify(opt.body):undefined});let j={};try{j=await r.json()}catch(e){}if(!r.ok){const e=new Error(j.error||('HTTP '+r.status));e.status=r.status;e.vars=j.vars;throw e}return j}
async function reloadState(){const st=await api('/state');S=st;S.v=5}
let saveWarned=false;
const save=()=>{if(API.on)return;if(!ls.set('uc5_state',S)&&!saveWarned){saveWarned=true;toast(L('Brauzer xotirasi toʻldi: oxirgi oʻzgarishlar saqlanmasligi mumkin'),1)}};

const toast=(m,err)=>{const d=document.createElement('div');d.className='toast'+(err?' e':'');d.textContent=m;$('#toasts').append(d);setTimeout(()=>d.remove(),3800)};
const modal=(title,body)=>{$('#mbox').innerHTML=`<div class="mhd"><h3 class="fx" id="mTitle">${title}</h3><button class="xb" data-close aria-label="${L('Yopish')}">×</button></div><div class="mbd">${body}</div>`;$('#modal').classList.add('show');setTimeout(()=>{const f=$('#mbox .mbd input,#mbox .mbd select,#mbox .mbd textarea,#mbox .mbd button');f&&f.focus()},30)};
const closeModal=()=>$('#modal').classList.remove('show');
let confirmCb=null;
const confirmBox=(text,cb,yes)=>{confirmCb=cb;modal(L('Tasdiqlang'),`<p style="margin-top:0">${text}</p><div class="row"><button class="btn" data-confirm>${yes||L('Ha, davom etish')}</button><button class="btn o" data-close>${L('Bekor qilish')}</button></div>`)};
