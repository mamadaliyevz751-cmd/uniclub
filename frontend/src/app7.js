/* ================= amallar: demo (brauzer) rejimi ================= */
/* ================= amalni bajarish (demo yoki server) ================= */
let busy=false;
async function act(name,p,opt){opt=opt||{};let r;
 try{if(API.on){r=await api('/act/'+name,{method:'POST',body:p||{}});if(r.token){API.token=r.token;if(p&&p.remember===false)ls.del('uc5_token');else ls.set('uc5_token',r.token)}if(name==='logout'){API.token=null;ls.del('uc5_token');try{await reloadState()}catch(e){S.session=null}}if(r.state){S=r.state;S.v=5}}else{r=LOCAL[name](p||{})||{};save()}}
 catch(e){r={err:e.message,vars:e.vars}}
 if(!opt.silent){if(r.err)toast(L(r.err,r.vars),1);else if(r.msg)toast(L(r.msg,r.vars))}
 if(!opt.noRender)re();return r}
const val=(id,msg,cond)=>{const el=$('#'+id);const bad=!cond;el.setAttribute('aria-invalid',bad?'true':'false');return bad?msg:''};
function formErr(boxId,errs){const e=errs.filter(Boolean);$('#'+boxId).textContent=e.join(' ');if(e.length){const f=$('[aria-invalid=true]');f&&f.focus()}return !e.length}
let deferredPrompt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;showInstallBar()});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;$('#instbar').classList.remove('show');toast(L('Ilova oʻrnatildi'))});
function showInstallBar(){if(isStandalone()||ls.get('uc5_instHide',0)>Date.now())return;const b=$('#instbar');b.innerHTML=`${icon('dl')}<span class="fx sm">${L('UniClub’ni telefoningizga ilova sifatida oʻrnating')}</span><button class="btn g s" data-act="install">${L('Oʻrnatish')}</button><button class="xb" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.3)" data-act="instHide" aria-label="${L('Yopish')}">×</button>`;b.classList.add('show')}
function installFlow(){if(deferredPrompt){deferredPrompt.prompt();deferredPrompt.userChoice.finally(()=>{deferredPrompt=null;$('#instbar').classList.remove('show')})}else modal(L('Telefonga ilova sifatida oʻrnatish'),`<p style="margin-top:0">${L('UniClub’ni bosh ekranga qoʻshsangiz, u alohida ilova kabi ochiladi.')}</p>${installTable()}<p class="sm mut">${API.on?'':L('Eslatma: oʻrnatish sayt oʻz domeningizda (https) ochilganda ishlaydi.')}</p>`)}
let EXPROWS=null;
function myExport(){const u=me();exportModal(L('Faollik hisoboti'),[L('Sana'),L('Faoliyat'),L('Ball')],[...u.history].sort((a,b)=>b.date.localeCompare(a.date)).map(h=>[fmtD(h.date),L(KIND[h.kind])+(h.ev?': '+(ev(h.ev)?.n||''):h.club?': '+(club(h.club)?.n||''):''),h.pts]),'faollik-'+u.id)}

/* ================= hodisalar ================= */
document.addEventListener('click',async e=>{
 const el=e.target.closest('button,a,[data-nread],[data-close-drawer]');if(!el)return;const d=el.dataset;
 if(d.closeDrawer!==undefined){closeDrawer();return}
 if(el.id==='skipLink'){e.preventDefault();$('#app').focus();return}
 if(!e.target.closest('#userBox'))$('#umPop')?.classList.remove('show');
 if(d.close!==undefined){closeModal();return}
 if(d.confirm!==undefined){closeModal();confirmCb&&confirmCb();confirmCb=null;return}
 if(el.id==='umBtn'){const p=$('#umPop');p.classList.toggle('show');el.setAttribute('aria-expanded',p.classList.contains('show'));return}
 if(el.id==='burger'){$('#drawer').classList.contains('open')?closeDrawer():openDrawer();return}
 if(el.closest('#drawerPn')&&el.tagName==='A')closeDrawer(true);
 if(d.act==='logout'){await act('logout',{},{noRender:true});location.hash='#home';route();return}
 if(d.act==='pwshow'){const i=$('#'+d.for);i.type=i.type==='password'?'text':'password';el.textContent=i.type==='password'?L('Koʻrsatish'):L('Yashirish');return}
 if(d.demo){$('#lid').value=d.demo;$('#lpw').value='demo1234';$('#lpw').focus();return}
 if(d.gocat){F={...F,cats:[d.gocat],page:1}}
 if(d.act==='freset'){F={q:'',cats:[],fac:'',day:'',type:'',size:'',act:'',sort:'pop',page:1};re()}
 if(d.act==='ereset'){EF={q:'',club:'',type:'',place:'',free:false,from:'',to:'',sort:'date'};re()}
 if(d.act==='more'){F.page++;renderClubs()}
 if(d.act==='newclub'){if(!me())return needLogin();modal(L('Yangi klub ochish taklifi'),`<form id="ncForm" novalidate><div class="fld"><label for="ncn" class="req">${L('Klub nomi')}</label><input class="in" id="ncn" required maxlength="80"></div><div class="fld"><label for="ncc">${L('Yoʻnalish')}</label><select class="in" id="ncc">${CATS.map(k=>`<option value="${k}">${catN(k)}</option>`).join('')}</select></div><div class="fld"><label for="ncg" class="req">${L('Maqsadi')}</label><textarea class="in" id="ncg" required maxlength="500"></textarea></div><div class="grid g2" style="gap:0 14px"><div class="fld"><label for="ncl">${L('Taklif etilayotgan ilmiy rahbar')}</label><input class="in" id="ncl"></div><div class="fld"><label for="ncm" class="req">${L('Tashabbuskor talabalar soni')}</label><input class="in" id="ncm" type="number" min="10" value="10" required></div></div><div class="err" id="ncerr" role="alert"></div><button class="btn">${L('Ariza yuborish')}</button></form>`)}
 if(d.fav){if(!me())return needLogin();act('fav',{cid:d.fav})}
 if(d.favev){if(!me())return needLogin();act('favEv',{eid:d.favev})}
 if(d.join){if(!me())return needLogin();act('join',{cid:d.join})}
 if(d.leave){const c=club(d.leave);confirmBox(L('{c} klubidan chiqmoqchimisiz?',{c:esc(c.n)}),()=>act('leave',{cid:d.leave}),L('Ha, chiqish'))}
 if(d.reg){if(!me())return needLogin();act('reg',{eid:d.reg})}
 if(d.unreg){const x=ev(d.unreg);confirmBox(L('“{e}” tadbiridan roʻyxatdan chiqmoqchimisiz?',{e:esc(x.n)}),()=>act('unreg',{eid:d.unreg}),L('Ha, chiqish'))}
 if(d.wait){if(!me())return needLogin();act('wait',{eid:d.wait})}
 if(d.unwait)act('unwait',{eid:d.unwait});
 if(d.star){$$('#stars button').forEach(b=>{const on=+b.dataset.star<=+d.star;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(+b.dataset.star===+d.star))});$('#stars').dataset.v=d.star}
 if(d.repp){el.disabled=true;act('reportPost',{pid:d.repp},{noRender:true})}
 if(d.repc){el.disabled=true;const [eid,cid]=d.repc.split('|');act('reportComment',{eid,cid},{noRender:true})}
 if(d.ics){const x=ev(d.ics);const ok=download(x.id+'.ics',icsFor(x),'text/calendar');if(ok!=='async')toast(ok?L('Taqvim fayli yuklab olindi'):L('Yuklab olish bloklandi'))}
 if(d.feed){feedF=d.feed;re()}
 if(d.rt){rtab=d.rt;re()}
 if(d.pt){ptab=d.pt;if(el.tagName==='BUTTON')re()}
 if(d.nf){nF=d.nf;re()}
 if(d.nread){const n=S.notifs.find(x=>x.id===d.nread);if(n&&!n.read){n.read=true;act('readNotif',{nid:n.id},{silent:true,noRender:true})}if((n?.link||'#notifications')==='#notifications'){e.preventDefault();re()}}
 if(d.act==='readall')act('readAll',{});
 if(d.cv){calView=d.cv;$$('[data-cv]').forEach(b=>{b.classList.toggle('on',b.dataset.cv===calView);b.setAttribute('aria-selected',b.dataset.cv===calView)});renderCal()}
 if(d.day){selDay=d.day;renderCal()}
 if(d.mon){let [y,m]=calM;m+=+d.mon;if(m<0){m=11;y--}if(m>11){m=0;y++}calM=[y,m];selDay=y+'-'+pad(m+1)+'-01';if(TODAY.slice(0,7)===selDay.slice(0,7))selDay=TODAY;renderCal()}
 if(d.shift){const x=pd(selDay);x.setDate(x.getDate()+ +d.shift);selDay=iso(x);calM=[x.getFullYear(),x.getMonth()];renderCal()}
 if(d.copytok){const t=$('#qrTok').textContent;try{navigator.clipboard.writeText(t).then(()=>toast(L('Kod nusxalandi')),()=>toast(L('Nusxalab boʻlmadi'),1))}catch(x){toast(L('Nusxalab boʻlmadi'),1)}}
 if(d.app)act('appDecide',{aid:d.app,ok:!!d.ok});
 if(d.kick){const m=(S.members[myClub().id]||[]).find(x=>x.uid===d.kick);confirmBox(L('{n} klubdan chiqarilsinmi?',{n:esc(m.name)}),()=>act('kick',{uid:d.kick}),L('Ha, chiqarish'))}
 if(d.delimg!==undefined)act('galleryDel',{i:+d.delimg},{silent:true});
 if(d.expev){const x=ev(d.expev);const names=[...x.regs.map(i=>findU(i)?.name||i)];for(let i=0;names.length<x.taken;i++)names.push(SAMPLE[i%SAMPLE.length]+(i>=SAMPLE.length?' '+(i+1):''));const attSet=new Set(x.att.map(i=>findU(i)?.name));const c0=came(x);exportModal(L('Ishtirokchilar roʻyxati')+': '+esc(x.n),['№',L('F.I.Sh.'),L('Holat')],names.map((n,i)=>[i+1,n,(attSet.has(n)||(x.date<=TODAY&&i<c0&&!x.regs.includes(n)))?L('Keldi'):L('Roʻyxatdan oʻtgan')]),'ishtirokchilar-'+x.id)}
 if(d.act==='expMembers'){const c=myClub();exportModal(L('Aʼzolar roʻyxati'),['№',L('F.I.Sh.'),L('Lavozim'),L('Aʼzo boʻlgan sana'),L('Qatnashuv')],(S.members[c.id]||[]).map((m,i)=>[i+1,m.name,L(m.pos),fmtD(m.since),m.att+'%']),'azolar-'+c.id)}
 if(d.act==='expBudget'){const c=myClub();exportModal(L('Byudjet'),[L('Sana'),L('Izoh'),L('Summa'),L('Holat'),L('Tasdiqlovchi')],S.expenses.filter(x=>x.club===c.id).map(x=>[fmtD(x.date),x.text,x.amount,L(x.status==='approved'?'Tasdiqlangan':x.status==='pending'?'Kutilmoqda':'Rad etildi'),x.approver||'—']),'byudjet-'+c.id)}
 if(d.act==='expLeadStats'){const c=myClub();exportModal(L('Statistika'),[L('Tadbir'),L('Sana'),L('Yozilgan'),L('Kelgan')],S.events.filter(x=>x.club===c.id&&x.date<=TODAY).map(x=>[x.n,fmtD(x.date),x.taken,came(x)]),'statistika-'+c.id)}
 if(d.act==='expAdminStats')exportModal(L('Klublar statistikasi'),[L('Klub'),L('Yoʻnalish'),L('Aʼzolar'),L('Faollik'),L('Byudjet'),L('Sarf')],S.clubs.map(c=>[c.n,catN(c.cat),c.mem,c.act,c.budget,sum(S.expenses.filter(x=>x.club===c.id&&x.status==='approved').map(x=>x.amount))]),'statistika');
 if(d.act==='expLog')exportModal(L('Harakatlar jurnali'),[L('Vaqt'),L('Kim'),L('Amal')],S.logs.map(l=>[fmtDT(l.t),l.who,l.what]),'jurnal');
 if(d.act==='expClubs')exportModal(L('Klublar roʻyxati'),[L('Klub'),L('Yoʻnalish'),L('Fakultet'),L('Sardor'),L('Aʼzolar'),L('Holat')],S.clubs.map(c=>[c.n,catN(c.cat),L(c.fac),c.cap,c.mem,c.status==='active'?L('Faol'):L('Toʻxtatilgan')]),'klublar');
 if(d.act==='expUsers')exportModal(L('Foydalanuvchilar'),['ID',L('F.I.Sh.'),'Email',L('Rol'),L('Fakultet'),L('Ball'),L('Holat')],S.users.map(x=>[x.id,x.name,x.email,L(ROLEN[x.role]),L(x.fac),x.pts,x.status==='active'?L('Faol'):L('Bloklangan')]),'foydalanuvchilar');
 if(d.act==='expEvents')exportModal(L('Tadbirlar va qatnashuv'),[L('Tadbir'),L('Klub'),L('Sana'),L('Joy'),L('Oʻrinlar'),L('Yozilgan'),L('Kelgan')],S.events.map(x=>[x.n,club(x.club).n,fmtD(x.date),L(x.place),x.seats,x.taken,x.date<=TODAY?came(x):'—']),'tadbirlar');
 if(d.act==='expRank')exportModal(L('Faollik reytingi'),[L('Oʻrin'),L('Talaba'),L('Fakultet'),L('Kurs'),L('Ball')],ranking().map((x,i)=>[i+1,x.name,L(x.fac),x.year,x.pts]),'reyting');
 if(d.act==='expMy')myExport();
 if(d.exp)doExport(d.exp);
 if(d.book)act('book',{room:d.book.split('|')[0],slot:d.book.split('|')[1],date:d.book.split('|')[2]});
 if(d.act==='cam')startCam();if(d.act==='camoff')stopCam();
 if(d.act==='simscan'){const r=await act('simscan',{eid:scanEv},{noRender:true,silent:true});if(r.err)toast(L(r.err),1);else{scanLine(r.line);updateLive()}}
 if(d.dec){const [k,id,ok]=d.dec.split('|');act('decide',{kind:k,id,ok:ok==='1'})}
 if(d.setcap){const c=club(d.setcap),ms=S.members[c.id];modal(L('Sardorni belgilash')+': '+esc(c.n),`<form id="capForm" data-cid="${c.id}"><div class="fld"><label for="capIn">${L('Yangi sardor')}</label>${ms?`<select class="in" id="capIn">${ms.map(m=>`<option ${m.name===c.cap?'selected':''}>${esc(m.name)}</option>`).join('')}</select>`:`<input class="in" id="capIn" value="${esc(c.cap)}" required>`}</div><button class="btn">${L('Saqlash')}</button></form>`)}
 if(d.susp){const c=club(d.susp);c.status==='active'?confirmBox(L('{c} klubi faoliyati toʻxtatilsinmi? Yangi aʼzolik va tadbirlar yopiladi.',{c:esc(c.n)}),()=>act('suspend',{cid:c.id}),L('Ha, toʻxtatish')):act('suspend',{cid:c.id})}
 if(d.blk)act('block',{uid:d.blk});
 if(d.editroom){S._editRoom=d.editroom;re();$('#rmn')?.focus()}
 if(d.act==='roomcancel'){S._editRoom=null;re()}
 if(d.roomtoggle)act('roomToggle',{id:d.roomtoggle});
 if(d.act==='tgon'||d.act==='tgoff')act('tg',{on:d.act==='tgon'});
 if(d.act==='avdel')act('avatar',{img:null});
 if(d.act==='print'){try{window.print()}catch(x){toast(L('Chop etish bloklandi. Faylni yuklab olib brauzerda oching.'),1)}}
 if(d.act==='install')installFlow();
 if(d.act==='instHide'){ls.set('uc5_instHide',Date.now()+7*864e5);$('#instbar').classList.remove('show')}
 if(d.act==='reset')confirmBox(L('Barcha namuna maʼlumotlar boshlangʻich holatga qaytariladi, siz kiritgan oʻzgarishlar oʻchadi.'),()=>{const sess=S.session;S=seed();S.session=findU(sess)?sess:null;save();toast(L('Namuna maʼlumotlar tiklandi'));route()},L('Ha, tiklash'));
 if(d.zoom){PREF.zoom=+d.zoom;savePref();applyPref();re()}
 if(d.act==='contrast'){PREF.contrast=!PREF.contrast;savePref();applyPref();re()}
 if(d.act==='theme'){PREF.theme=isDark()?'light':'dark';savePref();applyPref();re()}
});
document.addEventListener('input',e=>{const t=e.target,id=t.id;
 if(id==='fq'){F.q=t.value;F.page=1;renderClubs()}
 if(id==='eq'){EF.q=t.value;renderCal()}
 if(id==='aq'){S._aq=t.value;adminSearch()}
 if(id==='acq'){S._acq=t.value;const q=t.value.toLowerCase();$$('#aclubs tbody tr').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q)?'':'none')}
});
document.addEventListener('change',async e=>{const t=e.target,id=t.id,v=t.value,ds=t.dataset;
 if(ds.fcat){F.cats=$$('[data-fcat]:checked').map(x=>x.dataset.fcat);F.page=1;renderClubs()}
 const fm={ffac:'fac',fday:'day',ftype:'type',fsize:'size',fact:'act',fsort:'sort'};if(fm[id]){F[fm[id]]=v;F.page=1;renderClubs()}
 const em={et:'type',ec:'club',ep:'place',es:'sort',ef:'from',eto:'to'};if(em[id]){EF[em[id]]=v;if(id==='ef'&&v){selDay=v;const x=pd(v);calM=[x.getFullYear(),x.getMonth()]}renderCal()}if(id==='efr'){EF.free=t.checked;renderCal()}
 if(id==='aqt'){S._aqt=v;adminSearch()}
 if(id==='perSel'){period=v;re()}
 if(id==='rbf'){S._rbf=v;re()}
 if(id==='roomDate'){S._roomDate=v;re()}if(id==='roomDateA'){S._roomDateA=v;re()}
 if(id==='scanSel'){scanEv=v;re()}
 if(ds.mrole)act('memberRole',{uid:ds.mrole,pos:v});
 if(ds.urole){const r=await act('userRole',{uid:ds.urole,role:v});if(r.err)re()}
 if(id==='pimg'){const files=[...t.files].filter(f=>f.type.startsWith('image/')).slice(0,9);if(!files.length)return;const imgs=[];for(const f of files){try{imgs.push(await shrinkImage(f,640))}catch(x){toast(L('Rasmni oʻqib boʻlmadi'),1)}}act('galleryAdd',{imgs})}
 if(id==='avIn'){const f=t.files[0];if(!f||!f.type.startsWith('image/'))return toast(L('Rasmni oʻqib boʻlmadi'),1);try{const img=await shrinkImage(f,256,true);act('avatar',{img})}catch(x){toast(L('Rasmni oʻqib boʻlmadi'),1)}}
 if(id==='langSel'||id==='lng2'||id==='langSel2'){lang=v;PREF.lang=v;savePref();re()}
 if(t.name==='thm'){PREF.theme=v||null;savePref();applyPref();re()}
 if(id==='ctrIn'){PREF.contrast=t.checked;savePref();applyPref();re()}
});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,id=f.id;
 if(id==='hsForm'||id==='msForm'||id==='sForm'){SQ=(f.querySelector('input').value||'').trim();closeDrawer(true);if(location.hash==='#search')re();else location.hash='#search'}
 if(id==='homeSearch'){const q=$('#hq').value.trim(),c=$('#hcat').value;if(c){F={q,cats:[c],fac:'',day:'',type:'',size:'',act:'',sort:'pop',page:1};location.hash='#clubs'}else{SQ=q;location.hash='#search'}}
 if(id==='loginForm'){const idv=$('#lid').value.trim(),pw=$('#lpw').value;if(!formErr('lerr',[val('lid',L('Login yoki emailni kiriting.'),idv),val('lpw',L('Parolni kiriting.'),pw)]))return;const r=await act('login',{id:idv,pw,remember:$('#lrem').checked},{noRender:true,silent:true});if(r.err){$('#lerr').textContent=L(r.err,r.vars);$('#lpw').setAttribute('aria-invalid','true');return}toast(L(r.msg,r.vars));const go=S._after||'#home';S._after=null;location.hash=go;route()}
 if(id==='regForm'){const n=$('#rn').value.trim(),rid=$('#rid').value.trim().toUpperCase(),em=$('#re').value.trim(),pw=$('#rp').value;
  if(!formErr('rerr',[val('rn',L('Familiya va ismni kiriting.'),n.split(/\s+/).length>=2),val('rid',L('ID raqami U va 7 ta raqamdan iborat boʻlishi kerak.'),/^U\d{7}$/.test(rid)),val('re',L('Email notoʻgʻri yoki band.'),/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)),val('rp',L('Parol kamida 8 belgidan iborat boʻlsin.'),pw.length>=8),val('rp2',L('Parollar mos kelmadi.'),$('#rp2').value===pw),val('ragree',L('Maxfiylik siyosatiga rozilik bering.'),$('#ragree').checked)]))return;
  const r=await act('register',{name:n,id:rid,email:em,fac:$('#rf').value,year:+$('#rk').value,pw},{noRender:true,silent:true});if(r.err){$('#rerr').textContent=L(r.err,r.vars);return}toast(L(r.msg));stab='interests';location.hash='#settings-interests';route()}
 if(id==='forgotForm'){const em=$('#fe').value.trim();if(!formErr('ferr',[val('fe',L('Email notoʻgʻri yoki band.'),/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))]))return;const r=await act('forgot',{email:em},{noRender:true,silent:true});$('#ferr').textContent='';f.innerHTML=`<div class="note">${esc(L(r.msg||r.err))}</div><p style="text-align:center;margin-top:16px"><a href="#login">${L('Kirish sahifasiga qaytish')}</a></p>`}
 if(id==='ncForm'){const n=$('#ncn').value.trim(),g=$('#ncg').value.trim(),m=+$('#ncm').value;if(!formErr('ncerr',[val('ncn',L('Klub nomini kiriting.'),n.length>=3),val('ncg',L('Maqsadni yozing.'),g.length>=10),val('ncm',L('Kamida 10 nafar talaba kerak.'),m>=10)]))return;closeModal();act('newClub',{n,cat:$('#ncc').value,goal:g,lead:$('#ncl').value.trim(),members:m})}
 if(id==='cmtForm'){const st=+($('#stars').dataset.v||0),tx=$('#cmt').value.trim();if(!st){$('#cerr').textContent=L('Baho tanlang.');return}if(tx.length<3){$('#cerr').textContent=L('Fikr matnini kiriting.');return}act('comment',{eid:curId,stars:st,text:tx})}
 if(id==='postForm'||id==='annForm'||id==='aannForm'){const tx=(f.querySelector('textarea').value||'').trim();if(tx.length<5){toast(L('Eʼlon matnini kiriting'),1);return}act('post',{text:tx,aud:id==='aannForm'?'all':(f.querySelector('select')?.value||'all'),pin:id==='aannForm'?$('#apin').checked:true})}
 if(id==='pageForm'){if(!$('#pd').value.trim()){toast(L('Tavsifni kiriting'),1);return}act('clubPage',{goal:$('#pd').value.trim(),day:$('#pt1').value.trim(),time:$('#pt2').value.trim(),room:$('#pt3').value.trim(),open:$('#pt4').value==='1',cond:$('#pc').value.trim()})}
 if(id==='evForm'){const n=$('#en').value.trim(),d=$('#ed').value,h=$('#eh').value||'16:00',en=$('#ee').value||'18:00',seats=+$('#esn').value,dl=$('#edl').value;
  if(!formErr('everr',[val('en',L('Nomini kiriting.'),n.length>=3),val('ed',L('Sana bugundan oldin boʻlmasin.'),d&&d>=TODAY),val('esn',L('Oʻrinlar soni 1 dan katta boʻlsin.'),seats>=1),val('edl',L('Roʻyxatdan oʻtish muddati tadbir boshlanishidan oldin boʻlsin.'),!dl||dl<=d+'T'+h)]))return;
  const r=await act('createEvent',{n,type:$('#et2').value,date:d,h,end:en,place:$('#epl').value,seats,dl:dl||d+'T'+h});if(r.err)$('#everr').textContent=L(r.err,r.vars)}
 if(id==='expForm'){const t=$('#xn').value.trim(),a=+$('#xs').value;if(!formErr('xerr',[val('xn',L('Izohni kiriting.'),t.length>=3),val('xs',L('Summa kamida 1000 soʻm boʻlsin.'),a>=1000)]))return;act('expense',{text:t,amount:a})}
 if(id==='repForm')act('report',{period:$('#rp').value,comment:$('#rc').value.trim()});
 if(id==='tokForm'){const t=$('#tokIn').value.trim();if(!t)return;$('#tokIn').value='';processScan(t)}
 if(id==='capForm'){const nm=$('#capIn').value.trim();if(!nm)return;closeModal();act('setCap',{cid:f.dataset.cid,name:nm})}
 if(id==='allocForm'){const a=+$('#as').value;if(!formErr('aerr',[val('as',L('Summa kamida 1000 soʻm boʻlsin.'),a>=1000)]))return;act('alloc',{cid:$('#ac').value,amount:a})}
 if(id==='rulesForm'){const p={};Object.keys(RULEN).forEach(k=>p[k]=+f.querySelector(`[name=${k}]`).value);act('rules',p)}
 if(id==='roomForm'){const nm=$('#rmn').value.trim(),b=$('#rmb').value.trim(),cap=+$('#rmc').value;if(!formErr('rmerr',[val('rmn',L('Xona nomini kiriting.'),nm.length>=1),val('rmb',L('Binoni kiriting.'),b.length>=2),val('rmc',L('Sigʻim 1 dan katta boʻlsin.'),cap>=1)]))return;const r=await act('roomSave',{id:f.dataset.rid||null,name:nm,building:b,capacity:cap,type:$('#rmt').value,equipment:$('#rme').value.trim()},{noRender:true});if(!r.err){S._editRoom=null;re()}else $('#rmerr').textContent=L(r.err,r.vars)}
 if(id==='sysForm'){act('sysSettings',{uniName:$('#s1').value.trim(),semStart:$('#s2').value,semEnd:$('#s3').value,emailDomain:$('#s4').value.trim().replace(/^@/,''),maxClubs:+$('#s5').value||5,qrWindow:Math.min(300,Math.max(15,+$('#s6').value||30)),regOpen:$('#s7').checked,autoApproveEvents:$('#s8').checked})}
 if(id==='profForm'){const n=$('#pn').value.trim(),em=$('#pe').value.trim();if(!formErr('perr',[val('pn',L('Familiya va ismni kiriting.'),n.split(/\s+/).length>=2),val('pe',L('Email notoʻgʻri yoki band.'),/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))]))return;const p={name:n,email:em,phone:$('#pph').value.trim()};if($('#pf')){p.fac=$('#pf').value;p.year=+$('#pk').value}act('profile',p)}
 if(id==='pwForm'){const o=$('#pw0').value,a=$('#pw1').value;if(!formErr('pwerr',[val('pw0',L('Parolni kiriting.'),o),val('pw1',L('Parol kamida 8 belgidan iborat boʻlsin.'),a.length>=8),val('pw2',L('Parollar mos kelmadi.'),$('#pw2').value===a)]))return;const r=await act('password',{old:o,pw:a},{noRender:true});if(!r.err)f.reset();else $('#pwerr').textContent=L(r.err)}
 if(id==='notifForm'){const ns={};['nEv','nApp','nRem','nAnn','nTg'].forEach(k=>ns[k]=f.querySelector(`[name=${k}]`).checked);act('notifPrefs',{ns})}
 if(id==='intForm')act('interests',{list:$$('#intForm input[name=int]:checked').map(x=>x.value)});
 if(id==='ticketForm'){const u=me(),tx=$('#tt').value.trim();const errs=[val('tt',L('Xabar matnini kiriting.'),tx.length>=10)];if(!u){errs.push(val('tn',L('Familiya va ismni kiriting.'),$('#tn').value.trim().length>=3));errs.push(val('te',L('Email notoʻgʻri yoki band.'),/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('#te').value.trim())))}if(!formErr('terr',errs))return;act('ticket',{name:u?'':$('#tn').value.trim(),email:u?'':$('#te').value.trim(),subject:$('#ts').value,text:tx})}
 if(f.classList.contains('tkForm')){const tx=f.querySelector('textarea').value.trim();if(tx.length<2)return;act('ticketReply',{tid:f.dataset.tid,reply:tx})}
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeDrawer();$('#umPop')?.classList.remove('show')}});

/* ================= QR skaner ================= */
function scanLine(l){const out=$('#scanLog');if(!out||!l)return;out.insertAdjacentHTML('afterbegin',`<li class="row"><span class="st ${l[0]}">${esc(L(l[1]))}</span><span class="fx">${esc(l[2])}</span><span class="sm mut">${stamp().slice(11)}</span></li>`)}
async function processScan(tok){const r=await act('scan',{eid:scanEv,token:tok},{noRender:true});scanLine(r.line||(r.err?['rd','Rad etildi',L(r.err,r.vars)]:null));updateLive()}
function updateLive(){const e=ev(scanEv)||S.events.find(x=>x.club===myClub()?.id&&x.date===TODAY);if(!e)return;const a=$('#liveCnt'),b=$('#liveBar');if(a)a.textContent=came(e);if(b)b.style.width=Math.min(100,came(e)/Math.max(1,e.taken)*100)+'%'}
async function startCam(){const box=$('#camBox');if(!('BarcodeDetector' in window)||!navigator.mediaDevices){toast(L('Bu brauzerda kamera orqali skanerlash qoʻllab-quvvatlanmaydi. Kodni qoʻlda kiriting.'),1);return}
 try{camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const v=document.createElement('video');v.setAttribute('playsinline','');v.muted=true;v.srcObject=camStream;v.style.width='100%';box.innerHTML='';box.append(v);await v.play();const det=new BarcodeDetector({formats:['qr_code']});let last='';
  const loop=async()=>{if(!camStream)return;try{const r=await det.detect(v);if(r[0]&&r[0].rawValue!==last){last=r[0].rawValue;processScan(last);setTimeout(()=>last='',4000)}}catch(e){}setTimeout(loop,400)};loop()}catch(e){toast(L('Kameraga ruxsat berilmadi. Kodni qoʻlda kiriting.'),1)}}
function stopCam(){if(camStream){camStream.getTracks().forEach(t=>t.stop());camStream=null}const b=$('#camBox');if(b)b.innerHTML=`<span>${L('Kamera oʻchiq')}</span>`}

/* ================= marshrutlash ================= */
let curView='home',curId='',curHash='#home';
const PROTECT={qr:1,profile:1,notifications:1,transcript:1,leader:1,admin:1,reports:1,settings:1};
function route(){const h=(location.hash||'#home').slice(1);let [v,...r]=h.split('-');const id=r.join('-');
 if(v==='app'||v==='')v='home';if(!V[v])v='nf';
 if(curView==='leader'&&!(v==='leader'&&id==='scan'))stopCam();
 if(PROTECT[v]&&!me())S._after='#'+h;
 const changed=v!==curView||id!==curId;curView=v;curId=id;curHash='#'+h;
 if(gro){gro.disconnect();gro=null}
 $('#app').innerHTML=V[v](id);shell(curHash);
 const t=v==='club'?club(id)?.n:v==='event'?ev(id)?.n:L(PN[v]);document.title=(t?t+' — ':'')+'UniClub';
 if(v==='clubs')renderClubs();if(v==='events')renderCal();if($('#aqr'))adminSearch();
 const s=$('#growth');if(s){gro=new ResizeObserver(drawGrowth);gro.observe(s)}
 if(v==='qr')refreshQR(true);
 if(changed){window.scrollTo(0,0);if(started)$('#app').focus({preventScroll:true})}}
function re(){const y=scrollY,a=document.activeElement,aid=a&&a.id,pos=a&&a.selectionStart;route();window.scrollTo(0,y);if(aid){const n=document.getElementById(aid);if(n&&n.tagName!=='BUTTON'){n.focus({preventScroll:true});try{if(pos!=null)n.setSelectionRange(pos,pos)}catch(x){}}}}

/* ================= QR yangilash va real vaqt ================= */
let lastWin=0,started=false,qrTok='';
async function refreshQR(force){const u=me();if(!u)return;const W=S.settings?.qrWindow||QR_WIN;const w=Math.floor(Date.now()/1000/W);if(!force&&w===lastWin)return;lastWin=w;
 if(API.on){try{const r=await api('/qr');qrTok=r.token}catch(e){return}}else qrTok=makeToken(u.id);
 const b=$('#qrBox'),tt=$('#qrTok');if(b)b.innerHTML=qrMarkup(qrTok);if(tt)tt.textContent=qrTok}
let lastPoll=0;
async function heartbeat(){
 if(curView==='qr'){const W=S.settings?.qrWindow||QR_WIN;const l=$('#qrLeft');if(l)l.textContent=W-Math.floor(Date.now()/1000)%W;refreshQR(false)}
 if(API.on){const fast=(curView==='leader'&&curId==='scan')||curView==='event'||curView==='home';if(Date.now()-lastPoll>(fast?6000:20000)&&!document.hidden&&!$('#modal').classList.contains('show')){lastPoll=Date.now();try{const before=JSON.stringify([S.notifs?.length,S.events?.map(e=>e.taken+'/'+(e.attOthers||0)+'/'+e.att.length)]);await reloadState();const after=JSON.stringify([S.notifs?.length,S.events?.map(e=>e.taken+'/'+(e.attOthers||0)+'/'+e.att.length)]);if(before!==after){const ae=document.activeElement;if(!ae||!/INPUT|TEXTAREA|SELECT/.test(ae.tagName))re()}}catch(e){}}return}
 if(Date.now()%4000<1000){let dirty=false;
  S.events.forEach(e=>{if(e.status!=='approved'||e.date<TODAY)return;
   if(left(e)>3&&Math.random()<.04){e.taken++;dirty=true}
   if(e.wait.length&&Math.random()<.05){const before=e.waitOthers;const p=promote(e);if(p){dirty=true;if(me()&&p===me().id)toast(L('Oʻrin boʻshadi: “{e}” tadbiriga roʻyxatga olindingiz',{e:e.n}))}else if(before!==e.waitOthers)dirty=true}
   if(e.date===TODAY&&e.attOthers!=null&&came(e)<e.taken&&Math.random()<.12){e.attOthers++;dirty=true}});
  if(dirty){save();if(curView==='event'){const e=ev(curId);if(e){const a=$('#seatTxt'),b=$('#seatBar'),c=$('#seatLeft');if(a)a.textContent=e.taken+' / '+e.seats;if(b)b.style.width=Math.min(100,e.taken/e.seats*100)+'%';if(c)c.textContent=Math.max(0,left(e))}}if(curView==='leader'||curView==='home')updateLive();const u=me();if(u){const n=S.notifs.filter(x=>x.to===u.id&&!x.read).length;$('#bellCnt').hidden=!n;$('#bellCnt').textContent=n}}}
}
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{if(!API.on&&e.key==='uc5_state'){const n=ls.get('uc5_state',null);if(n){S=n;re()}}});
window.addEventListener('online',()=>toast(L('Internet aloqasi tiklandi')));window.addEventListener('offline',()=>toast(L('Internet aloqasi yoʻq — oxirgi saqlangan maʼlumotlar koʻrsatilmoqda'),1));
try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
async function boot(){applyPref();
 try{if(/^https?:$/.test(location.protocol)){const c=new AbortController();setTimeout(()=>c.abort(),2500);const r=await fetch('api/health',{signal:c.signal});if(r.ok){const j=await r.json();if(j&&j.app==='uniclub'){API.on=true;API.demoAccounts=!!j.demo;await reloadState()}}}}catch(e){API.on=false}
 route();started=true;setInterval(heartbeat,1000);if(!isStandalone()&&/iphone|ipad/i.test(navigator.userAgent)&&!ls.get('uc5_iosHint',0)){ls.set('uc5_iosHint',1);setTimeout(()=>toast(L('iPhone’da: “Ulashish” → “Bosh ekranga qoʻshish” orqali ilova sifatida oʻrnating')),4000)}}
boot();
}
