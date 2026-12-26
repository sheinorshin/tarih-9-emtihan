/* The owner's page. The lists open only for the owner's Google account: the database rules check that, not this page. */
const $=document.getElementById('app'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC={ok:'<path d="M5 12.500l4.500 4.500L19 7"/>',no:'<path d="M6 6l12 12M18 6L6 18"/>',out:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',link:'<path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/>',lock:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
let token=null,signIn,signOut,who='',D={},cur=CONF.sites[0].id,find='',timer=null,busy=false,note='';
try{const c=sessionStorage.getItem('acc.tab');if(CONF.sites.some(s=>s.id===c))cur=c}catch{}
const TZ={timeZone:'Asia/Almaty'},yr=t=>new Date(t).toLocaleDateString('en-GB',{...TZ,year:'numeric'});
const when=t=>t?new Date(t).toLocaleString('en-GB',{...TZ,day:'numeric',month:'short',...(yr(t)===yr(Date.now())?{hour:'2-digit',minute:'2-digit'}:{year:'numeric'})}):'';
let db=async function(m,p,v){
  const r=await fetch(`${CONF.db}/sites/${p}.json?${CONF.ns?'ns='+CONF.ns+'&':''}auth=${encodeURIComponent(await token())}`,{method:m,body:v===undefined?undefined:JSON.stringify(v)});
  if(!r.ok)throw Object.assign(new Error('database '+r.status),{s:r.status});return r.json();
}
let read=async id=>{const [u,k]=await Promise.all([db('GET',id+'/users'),db('GET',id+'/ok')]);D[id]=Object.entries(u||{}).map(([uid,x])=>({uid,...x,s:(k||{})[uid]||'w'}))}
async function all(quiet){
  clearTimeout(timer);const before=JSON.stringify(D);
  try{await Promise.all(CONF.sites.map(s=>read(s.id)));note=''}catch(e){if(e.s===401||e.s===403)return gate('This Google account can’t open the lists. Sign in with the owner’s account.');note='No connection to the database. The lists may be old.'}
  if(!quiet||before!==JSON.stringify(D)||note)draw();timer=setTimeout(()=>{if(!document.hidden)all(true)},45000);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token)all(true)});
const part=(id,s)=>(D[id]||[]).filter(x=>x.s===s);
function row(x,acts,visit){return `<div class="r"><b>${esc(x.f)}</b><span class="l" data-h="login">${esc(x.n)}</span><span class="k">${esc(x.c)}</span><span class="d" data-h="registered">${when(x.r)}</span><span class="d" ${visit?'data-h="last visit"':''}>${visit?when(x.v):''}</span><div class="a">${acts.map(a=>`<button class="btn ${a[3]||''}" data-u="${esc(x.uid)}" data-s="${a[0]}">${ic(a[1])}${a[2]}</button>`).join('')}</div></div>`}
const head=v=>`<div class="r th"><span>Name</span><span>Login</span><span>Class</span><span>Registered</span><span>${v?'Last visit':''}</span><span></span></div>`;
function draw(){
  const S=CONF.sites.find(s=>s.id===cur),q=find.trim().toLowerCase(),hit=x=>!q||(x.f+' '+x.n+' '+x.c).toLowerCase().includes(q);
  const w=part(cur,'w').sort((a,b)=>a.r-b.r),y=part(cur,'y').sort((a,b)=>a.c.localeCompare(b.c,'kk',{numeric:true})||a.f.localeCompare(b.f,'kk')),n=part(cur,'n').sort((a,b)=>b.r-a.r),f=document.activeElement?.id==='find';
  $.innerHTML=`${CONF.demo?'<p class="demo">Preview with invented names. Nothing here is saved.</p>':''}<div class="top"><h1>Accounts</h1><button class="btn" id="so">${ic('out')}Sign out</button></div>
  <div class="tabs" role="tablist">${CONF.sites.map(s=>{const k=part(s.id,'w').length;return `<button role="tab" data-t="${s.id}" aria-selected="${s.id===cur}">${s.g}${k?`<i aria-label="${k} waiting">${k}</i>`:''}</button>`}).join('')}</div>
  <h2>${esc(S.name)}</h2>${S.url?`<p class="sub"><a href="${S.url}" target="_blank" rel="noopener">${S.url.replace(/^https:../,"")}</a></p>`:`<p class="sub">The address comes when the site is ready.</p>`}<p class="msg" role="status">${note}</p>
  <div class="hd"><h2 class="${w.length?'w':''}">Requests<em>${w.length}</em></h2>${w.length>1?`<button class="btn go" id="allok">${ic('ok')}Approve all ${w.length}</button>`:''}</div>
  <div class="list">${w.length?head()+w.map(x=>row(x,[['n','no','Decline'],['y','ok','Approve','go']])).join(''):'<p class="empty">Nobody is waiting.</p>'}</div>
  <div class="hd"><h2>Accounts<em>${y.length}</em></h2>${y.length+n.length>8?`<input class="find" id="find" type="search" placeholder="Find by name, login or class" value="${esc(find)}">`:''}</div>
  <div class="list">${y.length?(y.filter(hit).length?head(1)+y.filter(hit).map(x=>row(x,[['n','lock','Take access away']],1)).join(''):'<p class="empty">No account like that.</p>'):'<p class="empty">No approved accounts yet.</p>'}</div>
  ${n.length?`<div class="hd"><h2>No access<em>${n.length}</em></h2></div><div class="list">${head(1)+n.filter(hit).map(x=>row(x,[['y','ok','Approve']],1)).join('')}</div>`:''}`;
  $.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{cur=b.dataset.t;find='';try{sessionStorage.setItem('acc.tab',cur)}catch{}draw()});
  $.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>set({[b.dataset.u]:b.dataset.s}));
  const a=document.getElementById('allok');if(a)a.onclick=()=>set(Object.fromEntries(w.map(x=>[x.uid,'y'])));
  const i=document.getElementById('find');if(i){i.oninput=()=>{find=i.value;draw()};if(f){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
  document.getElementById('so').onclick=async()=>{clearTimeout(timer);await signOut();token=null;D={};gate()};
}
async function set(m){
  if(busy)return;busy=true;const id=cur;$.querySelectorAll('.a .btn,#allok').forEach(b=>b.disabled=true);
  try{await db('PATCH',id+'/ok',m);D[id].forEach(x=>{if(m[x.uid])x.s=m[x.uid]});note=''}catch(e){note='Not saved. Check the connection and press again.'}
  busy=false;draw();
}
function gate(m=''){
  clearTimeout(timer);$.innerHTML=`<div class="in"><h1>Accounts</h1><p class="sub">The lists open only for the owner’s Google account.</p><p><button class="btn go" id="si">${ic('lock')}Sign in with Google</button></p><p class="msg" role="alert">${m}</p></div>`;
  document.getElementById('si').onclick=async()=>{const g=document.querySelector('.msg');g.textContent='';try{await signIn();$.innerHTML='<p class="sub">Loading…</p>';await all()}catch(e){g.textContent=/popup-closed|cancelled/.test(e.code||'')?'The Google window was closed before signing in.':/popup-blocked/.test(e.code||'')?'The browser blocked the Google window. Allow pop-ups for this page and press again.':'Signing in didn’t work: '+(e.code||e.message)}};
}
if(CONF.demo){for(const s of CONF.sites)D[s.id]=CONF.demo[s.id]||[];db=async()=>null;read=async()=>{};token=async()=>'';signIn=async()=>{};signOut=async()=>{D={};for(const s of CONF.sites)D[s.id]=CONF.demo[s.id]||[]};draw()}
else try{
  const A=await import('./firebase-auth.js?v=1'),{initializeApp}=A;
  const auth=A.getAuth(initializeApp({apiKey:CONF.apiKey,authDomain:CONF.authDomain,projectId:CONF.projectId},'accounts')),P=new A.GoogleAuthProvider();P.setCustomParameters({prompt:'select_account'});
  if(CONF.emu)A.connectAuthEmulator(auth,CONF.emu,{disableWarnings:true});
  await A.setPersistence(auth,A.browserLocalPersistence);
  const take=()=>{token=()=>auth.currentUser.getIdToken()};
  signIn=async()=>{await(CONF.emu?A.signInWithCredential(auth,A.GoogleAuthProvider.credential(window.TESTCRED)):A.signInWithPopup(auth,P));take()};signOut=()=>A.signOut(auth);
  await auth.authStateReady();if(auth.currentUser&&!auth.currentUser.isAnonymous){take();await all()}else gate();
}catch(e){$.innerHTML='<p class="msg">The sign-in part didn’t load. Check the connection and reload the page.</p>'}
