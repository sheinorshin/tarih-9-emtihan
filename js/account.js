/* Accounts and progress. Firebase Authentication holds the login and the password (this code only passes the password on, once, over HTTPS,
   and never keeps it). The database holds the class and the answers, and the key that opens this site's questions; its rules give each
   account only its own data, and the key only to accounts that the owner has approved. Plain REST calls: no library, no open connection. */
(function(){
'use strict';
var C=TS.conf,S=TS.s.in_,ID=C.id,LG=TS.log,LS=(function(){try{var l=window.localStorage;l.getItem('x');return l}catch(e){LG.err('storage','blocked: '+e.name);var m={};return{getItem:function(k){return k in m?m[k]:null},setItem:function(k,v){m[k]=v},removeItem:function(k){delete m[k]}}}})(),sub=window.crypto&&crypto.subtle,$app=document.getElementById('app');
var AUTH=C.auth||'https://identitytoolkit.googleapis.com/v1/',TOK=C.token||'https://securetoken.googleapis.com/v1/token';
function rd(k){try{return JSON.parse(LS.getItem(ID+'.'+k))}catch(e){return null}}
function wr(k,v){try{if(v==null)LS.removeItem(ID+'.'+k);else LS.setItem(ID+'.'+k,JSON.stringify(v))}catch(e){LG.err('storage',e.name+' at '+String(k).split('.').pop())}}
function err(kind,x){var e=new Error(kind+(x?' '+x:''));e.kind=kind;return e}
function call(url,opt){return fetch(url,opt).catch(function(){throw err('net')}).then(function(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}if(!r.ok){var m=j&&j.error&&(j.error.message||j.error)||'';var x=err(r.status===401||r.status===403?'denied':r.status>=500?'net':'api',String(m));x.code=r.status;throw x}return j})})}
/*NAMES (tools/old-accounts.mjs runs this part too, so it knows nothing of the page) */
/* a pupil is kept as first name, first letter of the surname and class: "Айдана Қ.", "6А" */
var NM=(function(){
  var ABC='АӘБВГҒДЕЖЗИКҚЛМ',LT='ABCEHKMOPTXIaceopxyi',CY='АВСЕНКМОРТХІасеорхуі',KA='A-Za-z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f',KC='А-Яа-яЁёӘәІіҢңҒғҮүҰұҚқӨөҺһ',L='['+KA+KC+']',
  one=new RegExp('^'+L+'+(-'+L+'+)*$'),hasC=new RegExp('['+KC+']'),hasL=new RegExp('['+KA+']'),short=new RegExp('^('+L+'+(?:-'+L+'+)*) ('+L+')\\.$'),
  PAT=/(ұлы|улы|қызы|кызы|ович|евич|овна|евна|uly|ulı|qyzy|kyzy|kizi|qızı|ovich|evich|ovna|evna)$/i,PW=/^(ұлы|улы|қызы|кызы|uly|qyzy|kyzy|kizi)$/i,SUR=/(ов|ев|ёв|ова|ева|ёва|ский|ская|цкий|цкая|ов[аы]?-.+|тегі|ov|ev|ova|eva|skiy|skaya|sky|tegi)$/i,SU2=/(ин|ина|in|ina)$/i,
  /* first names that look like a surname, and the most common ones, to tell "Surname First" from "First Surname" */
  FST=' ева лев амин әмин ясин ерлан амина әмина мадина мәдина алина карина марина арина полина ирина регина сабина дарина альбина ангелина кристина екатерина галина нина зарина ясмина жасмина самина камила айдана аружан айым аяулым айгерім айша әлия алия дана диана дильназ ділназ жанель жібек інжу кәусар көркем мерей мөлдір назерке нұрай нұргүл раяна сезім томирис тоғжан аяла айзере аяжан ақбота ажар асылым еркежан гүлназ зере медина мұхаммед алихан әлихан абылай абай айдос алдияр арман арсен асан асқар әмір батырхан бекзат бақыт берік дамир данияр диас ерасыл еркебұлан ернар жандос ислам инкар қуаныш мансұр мирас нұрлан нұрсұлтан олжас рамазан саят санжар серік темірлан тимур тамерлан шыңғыс ibrahim aidana aruzhan aigerim aisha aliya dana diana madina amina alina karina sabina dariya ayaulym nazerke tomiris alikhan alihan abylay arman arsen daniyar dias yerassyl erasyl islam miras nurlan nursultan ramazan sanzhar serik temirlan timur ';
  function cyr(t){return t.replace(/[A-Za-z]/g,function(c){var i=LT.indexOf(c);return i<0?c:CY[i]})}
  /* a first name as it is kept, or '' */
  function name(t){t=String(t||'').replace(/[\u2010-\u2015]/g,'-').replace(/^[\s.,]+|[\s.,]+$/g,'');if(hasC.test(t))t=cyr(t);
    if(t.length<2||t.length>20||!one.test(t)||hasC.test(t)&&hasL.test(t))return '';return t.split('-').map(function(w){return w[0].toUpperCase()+w.slice(1).toLowerCase()}).join('-')}
  /* the letter: the first one that was typed, in the alphabet of the name; '' when a Latin letter has no Cyrillic twin */
  function letter(t,n){var m=String(t||'').match(new RegExp(L));if(!m)return '';m=m[0].toUpperCase();if(hasC.test(n||'')&&hasL.test(m)){m=cyr(m);if(hasL.test(m))return ''}return m.length===1?m:''}
  /* "6 a", 6"А", А6, "6 класс А" -> 6А; [class, is it certain] */
  function klass(c){var t=String(c||'').replace(/сынып|сыныбы|класс?ы?|кл|class|grade/gi,'').replace(new RegExp('[^0-9'+KA+KC+']','g'),''),m=t.match(/^(\d{1,2})(\D?)$/)||t.match(/^(\D)(\d{1,2})$/);if(!m)return['',false];
    var g=/\d/.test(m[1])?m[1]:m[2],a=g===m[1]?m[2]:m[1];if(+g<1||+g>12)return['',false];g=String(+g);if(!a)return[g,true];
    /* a Latin letter that looks the same is certain, one that only sounds the same (B, G, D ...) is a guess */
    var b=a.toUpperCase(),i='AEKMVGDLZBOPCHTXI'.indexOf(b);if(i>=0)return[g+'АЕКМВГДЛЗБОРСНТХИ'[i],'AEKMOPCHTX'.indexOf(b)>=0];return hasC.test(b)?[g+b,true]:[g,false]}
  /* an old full name and a class typed by hand -> the short form; sure:false = a person should look at it */
  function guess(f,c){
    var k=klass(c),w=String(f||'').replace(/[^\s\-A-Za-z\u00c0-\u024f\u0400-\u04ff]+/g,' ').replace(/[\u2010-\u2015]/g,'-').split(/\s+/).filter(function(x){return /[^-]/.test(x)&&!/^(тегі|аты)$/i.test(x)}),out={first:'',letter:'',cls:k[0],sure:false},sur='',ok=true,i;
    for(i=1;i<w.length;i++)if(PW.test(w[i])){w[i-1]+=w[i].toLowerCase();w.splice(i--,1)}
    function first(x){return FST.indexOf(' '+x.toLowerCase()+' ')>=0}
    function type(x){return x.length===1?'l':first(x)?'f':PAT.test(x)&&x.length>5?'p':SUR.test(x)&&x.length>3?'s':SU2.test(x)&&x.length>5?'t':'?'}
    var T=w.map(type),rest=[],pat=[],ini=[];w.forEach(function(x,j){(T[j]==='l'?ini:T[j]==='p'?pat:rest).push(j)});
    function is(j,t){return T[j]===t}
    var A=rest.filter(function(j){return is(j,'s')}),B=rest.filter(function(j){return is(j,'t')}),F=rest.filter(function(j){return is(j,'f')}),me=-1,su=-1;
    if(rest.length===1){me=rest[0];if(pat.length)su=pat[0];else if(ini.length)su=ini[0];ok=su>=0&&!is(me,'s');if(is(me,'s')&&su<0){su=me;me=-1}else if(is(me,'s')&&pat.length){su=me;me=-1}}
    else if(rest.length===2){
      if(A.length===1)su=A[0];else if(!A.length&&F.length===1)su=rest[0]===F[0]?rest[1]:rest[0];else if(!A.length&&B.length===1)su=B[0];
      else if(!A.length&&pat.length)su=pat[0]>rest[1]||pat[0]<rest[0]?rest[0]:rest[1];
      else{su=rest[1];ok=false}
      me=rest[0]===su?rest[1]:rest[0]}
    else if(rest.length){ok=false;su=A.length?A[0]:rest[rest.length-1];me=F.length&&F[0]!==su?F[0]:rest.filter(function(j){return j!==su})[0]}
    else ok=false;
    if(me>=0)out.first=name(w[me]);if(su>=0)sur=w[su];out.letter=letter(sur,out.first);
    out.sure=!!(ok&&k[1]&&out.first&&out.letter&&out.cls);return out}
  return{abc:ABC,cyr:cyr,name:name,letter:letter,klass:klass,guess:guess,join:function(n,l){return n+' '+l+'.'},isShort:function(f,c){var m=String(f||'').match(short);return !!m&&name(m[1])===m[1]&&letter(m[2],m[1])===m[2]&&klass(c)[0]===c}};
})();
/*NAMES END*/
/* ---------- who is signed in ---------- */
var me=rd('auth'),tok=null;try{LS.removeItem(ID+'-key')}catch(e){} /* me: {u: uid, r: refresh token, n: login, c: class, f: name, d: a random name of this device's sign-in, on: 1 when the database has it} */
function dev(){var a=new Uint8Array(8),t='';(window.crypto||{getRandomValues:function(a){for(var i=0;i<8;i++)a[i]=Math.random()*256}}).getRandomValues(a);for(var i=0;i<8;i++)t+=('0'+a[i].toString(16)).slice(-2);return t}
if(me&&!me.d){me.d=dev();wr('auth',me)}
/* another tab may have signed out or in again since: what it left there stays */
function mine(z,m){return z.u===m.u&&(z.d===m.d||!z.d&&z.r===m.r)}
function keepMe(m){var z=rd('auth');if(z&&mine(z,m))wr('auth',m)}
var OUT=/^(off|gone|del|else)$/,leaving=false;
function mail(n){return n+'@'+C.mail}
function auth(what,body){return call(AUTH+'accounts:'+what+'?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
var asking=null;
function token(){
  if(tok&&Date.now()<tok.x)return Promise.resolve(tok.t);
  if(!me)return Promise.reject(err('gone'));
  return asking||(asking=call(TOK+'?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(me.r)}).then(function(j){
    asking=null;if(!me)throw err('gone');me.r=j.refresh_token;keepMe(me);tok={t:j.id_token,x:Date.now()+(j.expires_in-120)*1000};return tok.t},function(e){asking=null;
    if(e.kind==='net')throw e;if(/DISABLED/.test(e.message))throw err('off');if(/NOT_FOUND|INVALID|EXPIRED/.test(e.message))throw err('gone');LG.err('auth','token '+e.message);throw err('net',e.message)}));
}
function db(m,path,v,keep,again){return token().then(function(t){return call(C.db+'/sites/'+ID+'/'+path+'.json?'+(C.ns?'ns='+C.ns+'&':'')+'auth='+encodeURIComponent(t),{method:m,body:v===undefined?undefined:JSON.stringify(v),keepalive:!!keep}).catch(function(e){if(e.kind==='denied'&&!again&&/expired/i.test(e.message)){tok=null;return db(m,path,v,keep,1)}if(e.kind==='api')LG.err('db',m+' '+path.split('/')[0]+' '+e.code+' '+e.message);throw e})})}
var NOW={'.sv':'timestamp'};
/* ---------- progress: kept on the device at once, sent to the account a moment later ---------- */
var SLOT=['stats','hist','mock','run','runall'].concat(C.essays?['essay','open']:[]),meta={},mem={},timer=null,sending=null,onsync=function(){};
function pk(k){return me.u+'.'+k}
function loadLocal(){mem={};meta=rd(pk('_'))||{};SLOT.forEach(function(k){mem[k]=rd(pk(k))});
  /* answers given on this device before the site had accounts go to the account that was registered here */
  if(me.old){delete me.old;wr('auth',me);var ch=0;SLOT.forEach(function(k){var v=rd(k);if(v==null)return;if(mem[k]==null){mem[k]=v;wr(pk(k),v);meta[k]={d:1};ch=1}wr(k,null)});wr('etimer',null);if(ch)saveMeta()}
}
function saveMeta(){if(me)wr(pk('_'),meta)}
var store=TS.store={
  dev:function(d){var v=rd('set');return v==null?d:v},setDev:function(v){wr('set',v)},
  get:function(k,d){var v=mem[k];return v==null?d:JSON.parse(JSON.stringify(v))},
  put:function(k,v){if(leaving)return;mem[k]=v==null?null:JSON.parse(JSON.stringify(v));wr(pk(k),mem[k]);if(SLOT.indexOf(k)<0)return;var m=meta[k]=meta[k]||{};m.d=(m.d||0)+1;saveMeta();later(2500);store.onsync()},
  dirty:function(){return SLOT.some(function(k){return meta[k]&&meta[k].d})},
  onsync:onsync
};
function later(ms){clearTimeout(timer);timer=setTimeout(push,ms)}
var wait=5000,refused=0;
function push(keep){
  if(!me||leaving||sending)return sending||Promise.resolve();
  var todo=SLOT.filter(function(k){return meta[k]&&meta[k].d});if(!todo.length)return Promise.resolve();
  var uid=me.u;
  /* someone may have answered on another device since: the versions are compared first, and joined if they differ */
  return sending=(keep?Promise.resolve():Promise.all(todo.map(function(k){return db('GET','data/'+uid+'/'+k+'/t').then(function(t){return t!==(meta[k].t||null)})})).then(function(x){if(x.indexOf(true)>=0)return pull(true)})).then(function(){
    if(!me||me.u!==uid)return;return Promise.all(todo.map(function(k){var n=meta[k].d,v=mem[k];return db('PUT','data/'+uid+'/'+k,{t:NOW,v:v==null?'':JSON.stringify(v)},keep).then(function(r){
    if(!me||me.u!==uid)return;var m=meta[k];m.t=r.t;if(m.d===n)delete m.d;saveMeta()})}))}).then(function(){sending=null;wait=5000;refused=0;store.onsync();if(store.dirty())later(1500)},function(e){sending=null;
    if(OUT.test(e.kind))return kick(e.kind);
    /* refused: no access any more, or signed in on another device since (both are told by check); otherwise it goes again */
    if(e.kind==='denied')return check().then(function(ok){if(!ok||!me)return;if(refused++===1)LG.err('save','refused though approved');later(refused<2?300:60000)});if(e.kind==='api')LG.err('save','not saved, code '+e.code);
    wait=Math.min(wait*2,120000);later(wait);store.onsync()});
}
/* two devices answered in between: for every question the entry with more answers stays, test results are joined, a run is the newest one from this device */
function merge(k,a,b){
  if(k==='stats'){var o={},i;for(i in b)o[i]=b[i];for(i in a)if(!o[i]||a[i][0]>=o[i][0])o[i]=a[i];return o}
  if(k==='hist'){var s={};return (b||[]).concat(a||[]).filter(function(x){return s[x.d]?false:(s[x.d]=1)}).sort(function(x,y){return x.d-y.d}).slice(-30)}
  if(k==='essay'||k==='open')return join(k,a,b);
  return a;
}
function pull(inside){
  if(!me)return Promise.resolve();var uid=me.u;
  return db('GET','data/'+uid).then(function(r){
    if(!me||me.u!==uid)return;r=r||{};var ch=false;
    SLOT.forEach(function(k){var x=r[k],m=meta[k]=meta[k]||{};if(!x||x.t===m.t)return;var v=null;try{v=x.v?JSON.parse(x.v):null}catch(e){return}
      if(m.d&&v!=null)v=merge(k,mem[k],v);else if(m.d)v=mem[k];
      mem[k]=v;wr(pk(k),v);m.t=x.t;ch=true});
    saveMeta();if(ch&&TS.refresh)TS.refresh();if(store.dirty()&&!inside)later(300);store.onsync()});
}
/* ---------- one account, one device at a time ----------
   sites/<t>/on/<uid> names the account's current sign-in: a = when it signed in (the login service writes that into the token and a refresh keeps it), d = this device's own random name.
   The rules let only a later sign-in take its place, and give the key and the answers only to the current one. */
function since(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).auth_time||0}catch(e){return 0}}
function claim(){
  var m=me,at=0;
  function look(again){return token().then(function(t){at=since(t);return db('GET','on/'+m.u)}).then(function(o){
    if(o&&(o.d===m.d||o.a===at&&!fresh1)){if(!m.on||o.d!==m.d){var was={u:m.u,d:m.d,r:m.r},z=rd('auth');m.on=1;m.d=o.d;if(z&&mine(z,was))wr('auth',m)}return}
    if(o)throw err(o.a===at?'same':'else');if(m.on&&!again){m.on=0;return take()}},
    /* rules of before: they know nothing of this place */
    function(e){if(e.kind!=='denied')throw e})}
  function take(){return token().then(function(t){at=since(t);return db('PUT','on/'+m.u,{a:at,d:m.d})}).then(function(){m.on=1;keepMe(m)},function(e){if(e.kind!=='denied')throw e;return look(1)})}
  return m.on?look():take();
}
/* the account was opened on another device. What it hasn't got yet is left for that device in 'late' (also the answers of other tabs of this browser);
   a copy stays here for this account's next sign-in, marked when it has been delivered */
function leave(){
  try{document.activeElement.blur()}catch(e){}
  var l={},n=0,u=me.u,k9=pk('late'),old=rd(k9)||{},tab=rd(pk('_'))||{};
  SLOT.forEach(function(k){var v=meta[k]&&meta[k].d?mem[k]:null,x=tab[k]&&tab[k].d?rd(pk(k)):null,y=null;try{y=old[k]?JSON.parse(old[k]):null}catch(e){}
    [x,y].forEach(function(o){if(o!=null)v=safe(k,v,o)});if(v!=null){l[k]=JSON.stringify(v);n=1}});
  leaving=true;clearTimeout(timer);clearTimeout(lookT);if(!n)return Promise.resolve();wr(k9,l);
  return token().then(function(t){return db('PUT','late/'+u+'/'+since(t),l)}).then(function(){l.sent=1;wr(k9,l);return db('PUT','on/'+u+'/l',NOW)}).catch(function(){});
}
/* mine: as it stands here; x: what the other device left. Nothing that was written or answered is dropped, and joining the same thing twice changes nothing */
function join(k,mine,x){
  if(mine==null)return x;if(x==null)return mine;var i,o;
  if(k==='mock'||k==='run'||k==='runall'){
    if(!Array.isArray(x.ans))return mine;if(!Array.isArray(mine.ans))return x;
    var one=k==='mock'?mine.start===x.start:String(mine.ids)===String(x.ids)&&String(mine.ord)===String(x.ord);
    if(one&&mine.done)return mine;
    if(one){o=JSON.parse(JSON.stringify(mine));x.ans.forEach(function(a,i){if(o.ans[i]==null&&a!=null)o.ans[i]=a});if(k!=='mock'&&x.i>o.i)o.i=x.i;return o}
    return mine.done&&!x.done?x:mine}
  if(k!=='essay'&&k!=='open')return merge(k,mine,x);
  function text(a,b){a=a||'';b=b||'';if(!b||a.indexOf(b)>=0)return a;if(b.indexOf(a)>=0)return b;return a+b.split(/\n+/).filter(function(p){return p.trim()&&a.indexOf(p)<0}).map(function(p){return '\n\n'+p}).join('')}
  o=JSON.parse(JSON.stringify(mine));for(i in x){var a=o[i],b=x[i];if(a==null)o[i]=b;else if(typeof b==='string')o[i]=text(a,b);else if(b){a.t=text(a.t,b.t);if(b.m&&!(a.m&&a.m.some(Boolean)))a.m=b.m}}
  return o;
}
function safe(k,a,b){try{return join(k,a,b)}catch(e){LG.err('save','join '+k);return a==null?b:a}}
var heard=0,todo=true,fresh1=false;
function absorb(){
  if(!me||leaving||writing())return Promise.reject(err('later'));var uid=me.u;
  return db('GET','late/'+uid).catch(function(e){if(e.kind==='denied')return null;throw e}).then(function(r){
    if(!me||me.u!==uid||leaving||writing())throw err('later');
    var L=[],id=Object.keys(r||{}),own=rd(pk('late')),aside=null;id.forEach(function(a){L.push(r[a])});if(own&&!own.sent)L.push(own);if(!L.length){if(own)wr(pk('late'),null);return}
    L.forEach(function(l){SLOT.forEach(function(k){if(typeof l[k]!=='string')return;var v=null;try{v=JSON.parse(l[k])}catch(e){}if(v==null)return;var j=safe(k,mem[k],v);
      /* another unfinished exam: it waits here until this one is over */
      if(k==='mock'&&j&&v.start!==j.start&&!v.done&&!j.done)aside={mock:l[k]};
      if(JSON.stringify(j)!==JSON.stringify(mem[k]))store.put(k,j)})});
    wr(pk('late'),aside);if(TS.refresh)TS.refresh();if(TS.late)TS.late();
    /* taken away there only when the account has it */
    return Promise.resolve(sending).catch(function(){}).then(function(){return push()}).then(function(){if(me&&!store.dirty())return Promise.all(id.map(function(a){return db('DELETE','late/'+uid+'/'+a)}));throw err('net')});
  }).then(function(){todo=false});
}
/* is this device still the current one: soon after the start, then once a minute while the page is on the screen */
var lookT=null,lookN=0,lookD=0;
function watch(){clearTimeout(lookT);if(me&&!leaving)lookT=setTimeout(function(){turn()},lookN<3?12000:60000)}
function writing(){return /^#\/(essay\/|open)/.test(location.hash)}
function turn(){
  clearTimeout(lookT);if(!me||leaving||document.hidden)return Promise.resolve();lookD=Date.now();lookN++;
  return db('GET','on/'+me.u).then(function(o){if(!me)return;
    if(!o||o.d!==me.d)return check();
    if((todo||(o.l||0)!==heard)&&!writing())return absorb().then(function(){heard=o.l||0},function(){})
  }).catch(function(e){if(OUT.test(e.kind))kick(e.kind)}).then(watch);
}
function flush(){if(store.dirty()&&!sending){clearTimeout(timer);push(true)}}
document.addEventListener('visibilitychange',function(){if(!me||!TS.refresh)return;if(document.hidden)return flush();(Math.abs(Date.now()-lookD)>10000?turn():Promise.resolve()).then(function(){if(me&&!leaving&&Math.abs(Date.now()-seen)>60000){seen=Date.now();return pull()}}).catch(function(){})});
window.addEventListener('pagehide',flush);window.addEventListener('online',function(){if(me&&TS.refresh){turn();push()}});
var seen=0;
/* ---------- opening the questions ---------- */
function un64(s){s=atob(s);var a=new Uint8Array(s.length);for(var i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return a}
var binW=null;
function bin(){return binW||(binW=fetch(C.data).then(function(r){if(!r.ok){LG.err('load','data.bin '+r.status);throw 0}return r.arrayBuffer()}).then(function(b){return new Uint8Array(b)}).catch(function(){binW=null;throw err('net')}))}
function open(key){return bin().then(function(b){return sub.importKey('raw',un64(key),'AES-GCM',false,['decrypt']).then(function(k){return sub.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12))}).catch(function(){throw err('key')})}).then(function(z){
  var d=JSON.parse(new TextDecoder().decode(inflate(new Uint8Array(z))));for(var k in d)TS[k]=d[k]})}
function app(){return new Promise(function(ok,no){var s=document.createElement('script');s.src=C.app;s.onload=ok;s.onerror=function(){s.remove();no(err('net'))};document.body.appendChild(s)})}
var row0=null;
/* the account's own row: read it, make it if registration was cut off, note today's visit; then the key */
function enter(){
  var uid=me.u;
  var row=null;return db('GET','users/'+uid).then(function(u){row=row0=u;
    if(!u){return db('GET','ok/'+uid).then(function(x){if(x==='x')throw err('del')}).then(function(){return db('PUT','users/'+uid,{n:me.n,f:me.f||me.n,c:me.c||C.grade,r:NOW,v:NOW})})}
    if(u.c!==me.c||u.f!==me.f){me.c=u.c;me.f=u.f;keepMe(me)}
    if(Date.now()-u.v>600000)db('PUT','users/'+uid+'/v',NOW).catch(function(){});
  }).then(allowed).then(claim).then(function(){return tidy(row)}).then(function(){return db('GET','key')}).then(function(k){if(!k)throw err('nokey');wr('key',k);return k});
}
/* accounts made with a full name: their own page asks once for the short form and writes the pupil's own row. Switched off: only a site whose CONF has tidy:1 does it */
function tidy(u){
  if(!C.tidy||!me||me.s)return Promise.resolve();function done(){me.s=1;wr('auth',me)}
  if(!u||NM.isShort(u.f,u.c)){done();return Promise.resolve()}
  var uid=me.u,g=NM.guess(u.f,u.c);
  return new Promise(function(next){
    LG.page='short name';document.documentElement.classList.add('out');
    $app.className='gate';$app.innerHTML='<div class="in"><section class="hero"><h1>'+S.shortT+'</h1></section><div class="gbox one"><form id="gf" novalidate>'+fields(g.cls)+'<p class="gm" id="gm" role="alert"></p><p><button class="btn" type="submit">'+ic('go')+'<span>'+S.save+'</span></button></p></form></div></div>';
    var q=function(i){return document.getElementById(i)},busy=false;wire();q('gf0').value=g.first;q('gl').value=g.letter;q('gc').value=g.cls;window.scrollTo(0,0);
    q('gf').onsubmit=function(e){e.preventDefault();if(busy)return;var x=read();if(!x)return;busy=true;say(S.busy,'',1);
      db('PATCH','users/'+uid,{f:x.f,c:x.c}).then(function(){me.f=x.f;me.c=x.c;done();hideNames();$app.className='';$app.innerHTML='<div class="in"><p class="sub">'+S.busy+'</p></div>';next()},function(e){busy=false;if(OUT.test(e.kind))return kick(e.kind);say(e.kind==='net'?S.eNet:S.eElse)})};
  });
}
/* the owner's answer: 'y' yes, 'n' no, nothing yet = waiting */
function allowed(){return db('GET','ok/'+me.u).then(function(x){if(x!=='y')throw err(x==='n'?'no':x==='x'?'del':'wait')})}
function check(){return allowed().then(claim).then(function(){return true},function(e){if(OUT.test(e.kind))kick(e.kind);else if(e.kind==='no'||e.kind==='wait')shut();return false})}
/* access was taken away: the key goes, the account stays and shows where it stands */
function shut(){wr('key',null);location.hash='';location.reload()}
function hideNames(){LG.hide=me?[me.n].concat(String(me.f||'').split(' ')):[]}
LG.who=function(){return me&&{u:me.u,token:token}};
function start(){
  hideNames();
  loadLocal();var k=rd('key'),net=enter(),have=k&&!(C.tidy&&!me.s)?open(k).catch(function(e){if(e.kind==='key')return net.then(open);throw e}):net.then(open);
  if(k&&C.tidy&&!me.s)have=have.catch(function(e){if(e.kind==='net')return open(k);throw e});
  net.catch(function(){});
  /* a known device opens even without a connection; a closed or deleted account does not stay open */
  return have.then(function(){
    var p=net.then(function(){return pull()}).then(function(){absorb().catch(function(){});watch()});p.catch(function(e){if(OUT.test(e.kind))return kick(e.kind);if(e.kind==='net')watch();if(e.kind==='denied')check();if(e.kind==='no'||e.kind==='wait')shut()});
    return Promise.race([p.catch(function(){}),new Promise(function(r){setTimeout(r,2500)})]);
  }).then(function(){if(!me||leaving)return;fresh1=false;seen=Date.now();document.documentElement.classList.remove('out');LG.page='';return consent().then(app)});
}
function forget(){
  /* another tab of this browser has signed in again since: its login and answers stay */
  var z=rd('auth'),its=me&&z&&!mine(z,me);
  if(me&&!(its&&z.u===me.u)){SLOT.concat('_','etimer').forEach(function(k){wr(pk(k),null)})}
  me=null;tok=null;mem={};meta={};clearTimeout(timer);if(!its){wr('auth',null);wr('key',null)}return its;
}
function state(no){
  LG.page=no?'no access':'waiting';hideNames();
  document.documentElement.classList.add('out');var t=null,n=0;
  $app.className='gate';$app.innerHTML='<div class="in"><section class="hero"><h1>'+(no?S.noT:S.waitT)+'</h1><p class="lead">'+(no?S.noP:S.waitP)+'</p></section><div class="card">'+ic('me')+'<p><b></b><span></span></p></div><p class="hint" id="sm" role="status">'+(no?'':S.waitN)+'</p><p><button type="button" class="btn alt" id="so">'+ic('go')+'<span>'+TS.s.signOut+'</span></button></p></div>';
  $app.querySelector('.card b').textContent=me.f||me.n;$app.querySelector('.card span').textContent=me.c+' '+TS.s.klass+', '+me.n;
  document.getElementById('so').onclick=function(){stop();forget();location.reload()};
  /* asks again by itself while the page is on the screen: often at first, then once a minute */
  function look(){clearTimeout(t);if(document.hidden||!me)return;allowed().then(function(){stop();return start()}).catch(function(e){if(e.kind==='same')e.kind='else';if(OUT.test(e.kind))return kick(e.kind);if(e.kind==='no'&&!no||e.kind==='wait'&&no){stop();return state(!no)}n++;if(me)t=setTimeout(look,n<30?10000:60000)})}
  function stop(){clearTimeout(t);document.removeEventListener('visibilitychange',look)}
  document.addEventListener('visibilitychange',look);t=setTimeout(look,10000);
}
/* the owner deleted this account: its login goes too, so the pupil can register again */
function erase(){var u=me&&me.u;return token().then(function(t){return auth('delete',{idToken:t}).then(function(){return call(C.db+'/sites/'+ID+'/ok/'+u+'.json?'+(C.ns?'ns='+C.ns+'&':'')+'auth='+encodeURIComponent(t),{method:'DELETE'})})}).catch(function(){})}
function kick(why){
  if(leaving)return;
  if(why==='else'&&me){var m=me,q=leave();$app.innerHTML='<div class="in"><p class="sub">'+S.busy+'</p></div>';
    return Promise.race([q,new Promise(function(r){setTimeout(r,6000)})]).then(function(){
      if(!forget()){wr('why','else');wr('known',1)}location.hash='';location.reload()})}
  if(why==='del'&&me)return erase().then(function(){forget();wr('known',null);wr('why','del');location.hash='';location.reload()});forget();wr('why',why);location.hash='';location.reload()}
TS.acc={user:function(){return me},signOut:function(){
  var done=function(){forget();location.hash='';location.reload()};clearTimeout(timer);
  /* last answers first, but nobody is held here by a bad connection */
  Promise.race([sending||Promise.resolve(),new Promise(function(r){setTimeout(r,3000)})]).then(function(){return Promise.race([push(),new Promise(function(r){setTimeout(r,4000)})])}).then(done,done);
}};
/* ---------- agreement to keep data ----------
   A new account can't be made without the tick; its registration time (users/<uid>/r) shows which text it agreed to. Accounts from before C.agree see the same text once
   when they open the site next; their answer stands with their progress as stats._a, so other devices don't ask again. */
TS.agreeText=function(open){var A=TS.s.agree;return '<details class="agr"'+(open?' open':'')+'><summary>'+A.t+'</summary><dl>'+A.rows.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1].replace('{E}',C.essays?A.e:'')+'</dd></div>'}).join('')+'</dl></details>'};
function tick(){return '<label class="agl"><input type="checkbox" id="ga" value=""><i class="bx"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="b1" d="M5 12.500l4.500 4.500L19 7"/></svg></i><span>'+S.agree+'</span></label>'}
function consent(){
  if(!C.agree||!row0||row0.r>=C.agree||store.get('stats',{})._a)return Promise.resolve();
  return new Promise(function(next){
    LG.page='agreement';document.documentElement.classList.add('out');
    $app.className='gate';$app.innerHTML='<div class="in"><section class="hero"><h1>'+S.agreeT+'</h1></section><div class="gbox one"><form id="gf" novalidate>'+TS.agreeText(1)+tick()+'<p class="gm" id="gm" role="alert"></p><p><button class="btn" type="submit">'+S.agreeGo+'</button></p></form></div><p><button type="button" class="btn alt" id="so">'+ic('go')+'<span>'+TS.s.signOut+'</span></button></p></div>';window.scrollTo(0,0);
    document.getElementById('so').onclick=function(){TS.acc.signOut()};
    document.getElementById('gf').onsubmit=function(e){e.preventDefault();if(!document.getElementById('ga').checked)return say(S.eAgree,'ga');
      var s=store.get('stats',{});s._a=[1,Math.floor(Date.now()/1000)];store.put('stats',s);document.documentElement.classList.remove('out');LG.page='';$app.className='';next()};
  });
}
/* ---------- the first screen: registration and login ---------- */
var EYE='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.600"/><path class="sl" d="M4 20L20 4"/></svg>',
ICN={me:'<circle cx="12" cy="8" r="3.600"/><path d="M4.800 20c.5-4 3.300-6 7.200-6s6.700 2 7.200 6"/>',go:'<path d="M14 4h5v16h-5M4 12h10M10 8l4 4-4 4"/>',plus:'<circle cx="10" cy="8" r="3.600"/><path d="M3 20c.5-4 3-6 7-6 1.500 0 2.800.3 3.900.8M18 14v6M15 17h6"/>'};
if(TS.look)for(var y9 in ICN)if(TS.look.ui[y9])ICN[y9]=TS.look.ui[y9];
function ic(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+ICN[n]+'</svg>'}
function loginOk(n){return /^[a-z0-9][a-z0-9._-]{1,18}[a-z0-9]$/.test(n)&&!/\.\./.test(n)}
/* first name, first letter of the surname, class from a list; more: a class that is not in this site's list */
function fields(more){
  var a=[C.grade].concat(NM.abc.split('').map(function(l){return C.grade+l}));a.push(a.shift());if(more&&a.indexOf(more)<0)a.push(more);
  return '<div class="nl"><div><label class="fl0" for="gf0">'+S.name+'</label><div class="fld"><input id="gf0" type="text" autocomplete="given-name" autocapitalize="words" autocorrect="off" spellcheck="false" maxlength="40"></div></div><div><label class="fl0" for="gl">'+S.letter+'</label><div class="fld"><input id="gl" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"></div></div></div>'+
    '<label class="fl0" for="gc">'+S.klass+'</label><div class="fld sl0"><select id="gc" autocomplete="off"><option value="" disabled selected>'+S.pickK+'</option>'+a.map(function(c){return '<option value="'+c+'">'+c+'</option>'}).join('')+'</select><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></div>';
}
function wire(){
  var l=document.getElementById('gl'),c=document.getElementById('gc');
  /* one capital letter, whatever is typed or pasted; not while the keyboard is still putting a letter together */
  function fix(){var v=NM.letter(l.value,'');if(l.value!==v)l.value=v}
  l.oninput=function(e){if(!e.isComposing)fix()};l.addEventListener('compositionend',fix);l.onblur=fix;
}
function read(){
  var q=function(i){return document.getElementById(i)},t=q('gf0').value.trim(),n=NM.name(t);
  if(!n){say(/\S[\s.,]+[^\s.,\d]/.test(t)?S.eOne:S.eName,'gf0');return null}
  q('gf0').value=n;var l=NM.letter(q('gl').value,n);if(!l){say(S.eLetter,'gl');return null}q('gl').value=l;
  if(!q('gc').value){say(S.eKlass,'gc');return null}return{f:NM.join(n,l),c:q('gc').value};
}
function say(t,id,w){var g=document.getElementById('gm');g.textContent=t;g.className='gm'+(w?' w':'');Array.prototype.forEach.call($app.querySelectorAll('input,select'),function(i){i.classList.toggle('bad',i.id===id);if(i.id===id)i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid')});if(id)document.getElementById(id).focus()}
function gate(tab,msg){
  LG.page='sign-in';
  document.documentElement.classList.add('out');
  function pw(id,lab,ac,hint){return '<label class="fl0" for="'+id+'">'+lab+'</label><div class="fld"><input id="'+id+'" type="password" autocomplete="'+ac+'" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="64"'+(hint?' aria-describedby="'+id+'h"':'')+'><button type="button" class="eye" data-for="'+id+'" aria-pressed="false" aria-label="'+S.show+'" title="'+S.show+'">'+EYE+'</button></div>'+(hint?'<p class="hint" id="'+id+'h">'+hint+'</p>':'')}
  /* what was typed stays when the tab is changed */
  var kept={};function hold(){['gn','gf0','gl','gc','gp','gq'].forEach(function(i){var e=document.getElementById(i);if(e)kept[i]=e.value})}
  function draw(t,m){
    tab=t;var N=t==='new';
    $app.className='gate';$app.innerHTML='<div class="in"><section class="hero"><h1>'+TS.s.h1+'</h1><p class="lead">'+S.lead+'</p></section><div class="gbox"><div class="two2" role="tablist"><button type="button" role="tab" data-t="new" aria-selected="'+N+'">'+ic('plus')+'<span>'+S.tabNew+'</span></button><button type="button" role="tab" data-t="in" aria-selected="'+!N+'">'+ic('me')+'<span>'+S.tabIn+'</span></button></div><form id="gf" novalidate>'+
      '<label class="fl0" for="gn">'+S.login+'</label><div class="fld"><input id="gn" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" maxlength="20"'+(N?' aria-describedby="gnh"':'')+'></div>'+(N?'<p class="hint" id="gnh">'+S.loginH+'</p>'+fields():'')+
      pw('gp',S.pw,N?'new-password':'current-password',N?S.pwH:'')+(N?pw('gq',S.pw2,'new-password',''):'')+(N?'<p class="hint kp">'+S.keep+'</p>'+TS.agreeText()+tick():'')+
      '<p class="gm" id="gm" role="alert"></p><p><button class="btn" type="submit">'+ic('go')+'<span>'+(N?S.goNew:S.goIn)+'</span></button></p></form></div></div>';
    var q=function(i){return document.getElementById(i)},busy=false;
    if(N)wire();for(var i9 in kept)if(q(i9)&&kept[i9])q(i9).value=kept[i9];if(m)q('gm').textContent=m;
    Array.prototype.forEach.call($app.querySelectorAll('[data-t]'),function(b){b.onclick=function(){if(!busy&&b.dataset.t!==tab){hold();draw(b.dataset.t)}}});
    Array.prototype.forEach.call($app.querySelectorAll('.eye'),function(b){b.onclick=function(){var i=q(b.dataset.for),s=i.type==='password';i.type=s?'text':'password';b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?S.hide:S.show);b.title=s?S.hide:S.show;i.focus()}});
    q('gn').oninput=function(){var v=this.value,l=v.toLowerCase().replace(/\s/g,'');if(l!==v)this.value=l};
    if(!sub)return say(S.eOld);
    q('gf').onsubmit=function(e){
      e.preventDefault();if(busy)return;var n=q('gn').value.trim().toLowerCase(),p=q('gp').value,x=null;
      if(N){if(!loginOk(n))return say(S.eLogin,'gn');x=read();if(!x)return;if(p.length<6)return say(S.eShort,'gp');if(p!==q('gq').value)return say(S.eSame,'gq');if(!q('ga').checked)return say(S.eAgree,'ga')}
      else if(!loginOk(n)||!p)return say(n&&p?S.eBad:S.ePw,n?'gp':'gn');
      busy=true;say(S.busy,'',1);q('gf').querySelector('.btn').disabled=true;
      var go=function(up){return auth(up?'signUp':'signInWithPassword',{email:mail(n),password:p,returnSecureToken:true}).then(function(j){
        me={u:j.localId,r:j.refreshToken,d:dev(),n:n,c:x?x.c:'',f:x?x.f:''};if(N){me.old=1;me.s=1}tok={t:j.idToken,x:Date.now()+(j.expiresIn-120)*1000};fresh1=true;wr('auth',me);return start()
      }).catch(function(e){
        /* two devices in the same second: the later one signs in once more */
        if(e.kind!=='same')throw e;return new Promise(function(r){setTimeout(r,1100)}).then(function(){return go()})})};
      go(N).catch(function(x){
        busy=false;if(x.kind==='wait'||x.kind==='no')return state(x.kind==='no');q('gf').querySelector('.btn').disabled=false;var m=x.message||'';
        if(/EMAIL_EXISTS/.test(m))return say(S.eTaken,'gn');if(/WEAK_PASSWORD/.test(m))return say(S.eShort,'gp');
        if(/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(m))return say(S.eBad,'gp');
        if(/TOO_MANY|QUOTA/.test(m)){LG.err('auth',(N?'register ':'sign in ')+m.split(' ')[0]);return say(S.eMany)}if(x.kind==='off'||/DISABLED/.test(m)){forget();return say(S.eOff)}
        if(x.kind==='net')return say(S.eNet);if(x.kind==='del'||x.kind==='else')return kick(x.kind);LG.err('auth',(N?'register ':'sign in ')+(x.code||'')+' '+x.kind+' '+m);say(S.eElse);
      });
    };
  }
  draw(tab,msg);
}
/* ---------- telling about a mistake: under a question, or on a page of its own ---------- */
TS.report=function(box,o){
  var R=TS.s.rep,K=o.q?['a','t','o']:['w','l','o'],form=document.createElement('form');form.className='rpf';form.noValidate=true;
  form.innerHTML='<fieldset><legend class="vh">'+R.T+'</legend>'+K.map(function(k,i){return '<label><input type="radio" name="rk" value="'+k+'"'+(k===(o.first||K[0])?' checked':'')+'><span>'+R[k]+'</span></label>'}).join('')+'</fieldset><textarea maxlength="500" rows="3" aria-label="'+R.x+'" placeholder="'+R.x+'"></textarea><p class="gm" role="alert"></p><p class="acts"><button type="submit" class="btn">'+R.send+'</button><button type="button" class="btn alt">'+R.no+'</button></p>';
  box.innerHTML='';box.appendChild(form);var t=form.querySelector('textarea'),g=form.querySelector('.gm'),b=form.querySelectorAll('button');
  b[1].onclick=function(){box.innerHTML='';if(o.close)o.close()};
  form.onsubmit=function(e){e.preventDefault();var k=form.querySelector('input:checked').value;if(!t.value.trim()&&(!o.q||k==='o')){g.textContent=R.need;t.focus();return}
    b[0].disabled=true;LG.rep(k,t.value,o.q,o.o,o.m).then(function(r){box.innerHTML='<p class="hint sent" role="status" tabindex="-1">'+(r==='ok'?R.ok:r==='full'?R.full:R.later)+'</p>';if(o.done)o.done()})};
  box.scrollIntoView({block:'nearest'});return form;
};
/* the link at the bottom works before the site is open as well: on the sign-in and waiting screens the form comes in their place */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.rl a');if(!a||TS.refresh)return;e.preventDefault();if(document.getElementById('rpage'))return;
  var s=document.createElement('div');s.id='rpage';s.className='in';s.innerHTML='<h1>'+TS.s.rep.T+'</h1><div></div>';$app.parentNode.insertBefore(s,$app.nextSibling);$app.hidden=true;var back=function(){s.remove();$app.hidden=false};
  TS.report(s.lastChild,{close:back,first:LG.page==='sign-in'?'l':'w',done:function(){var p=document.createElement('p');p.innerHTML='<button type="button" class="btn alt">'+TS.s.rep.no+'</button>';p.firstChild.onclick=back;s.appendChild(p)}});window.scrollTo(0,0)});
/* ---------- a newer version of the site: the page renews itself, but never while someone is answering or writing ---------- */
var newer=0,asked=0;
function busyNow(){return TS.refresh?/^#\/(practice|mock\/run|essay\/|open|report)/.test(location.hash):!!document.getElementById('rpage')||Array.prototype.some.call(document.querySelectorAll('#gf input,#gf select'),function(i){return i.value})}
function renew(){if(!newer||busyNow()||document.hidden)return;try{if(sessionStorage.getItem(ID+'.upd')===String(newer))return;sessionStorage.setItem(ID+'.upd',newer)}catch(e){return}flush();location.reload()}
function fresh(){if(Date.now()-asked<600000)return renew();asked=Date.now();fetch('v.txt?'+asked,{cache:'no-store'}).then(function(r){return r.ok?r.text():'0'}).then(function(t){t=parseInt(t,10)||0;if(t>C.v){newer=t;renew()}}).catch(function(){})}
document.addEventListener('visibilitychange',function(){if(!document.hidden)fresh()});window.addEventListener('hashchange',function(){setTimeout(renew,0)});setTimeout(fresh,1500);
/* ---------- raw deflate, so that phones without DecompressionStream open the site too ---------- */
function inflate(a){
  var out=new Uint8Array(a.length*8),n=0,p=0,bit=0,cnt=0,last=0,L=[],D=[],i,b,e;
  for(i=0,b=3,e=0;i<28;i++){if(i>7&&i%4===0)e++;L.push([b,e]);b+=1<<e}L.push([258,0]);
  for(i=0,b=1,e=0;i<30;i++){if(i>3&&i%2===0)e++;D.push([b,e]);b+=1<<e}
  function bits(k){while(cnt<k){bit|=a[p++]<<cnt;cnt+=8}var v=bit&((1<<k)-1);bit>>>=k;cnt-=k;return v}
  function tree(l){var c=new Uint16Array(16),o=new Uint16Array(16),s=new Uint16Array(l.length),i;for(i=0;i<l.length;i++)c[l[i]]++;c[0]=0;for(i=1;i<16;i++)o[i]=o[i-1]+c[i-1];for(i=0;i<l.length;i++)if(l[i])s[o[l[i]]++]=i;return[c,s]}
  function sym(t){var code=0,first=0,idx=0,k,c;for(k=1;k<16;k++){code|=bits(1);c=t[0][k];if(code-c<first)return t[1][idx+code-first];idx+=c;first=(first+c)<<1;code<<=1}throw 0}
  function room(k){if(n+k>out.length){var x=new Uint8Array(Math.max(out.length*2,n+k));x.set(out);out=x}}
  while(!last){last=bits(1);var type=bits(2),lt,dt,l,k,s,x,d;
    if(type===0){bit=cnt=0;k=a[p]|a[p+1]<<8;p+=4;room(k);out.set(a.subarray(p,p+k),n);n+=k;p+=k;continue}
    if(type===1){l=[];for(i=0;i<288;i++)l.push(i<144?8:i<256?9:i<280?7:8);lt=tree(l);l=[];for(i=0;i<30;i++)l.push(5);dt=tree(l)}
    else{var hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,or=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],cl=[];for(i=0;i<19;i++)cl.push(0);for(i=0;i<hc;i++)cl[or[i]]=bits(3);var ct=tree(cl);l=[];
      while(l.length<hl+hd){s=sym(ct);if(s<16)l.push(s);else{x=s===16?l[l.length-1]:0;k=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(k--)l.push(x)}}lt=tree(l.slice(0,hl));dt=tree(l.slice(hl))}
    for(;;){s=sym(lt);if(s<256){room(1);out[n++]=s}else if(s===256)break;else{x=L[s-257];k=x[0]+bits(x[1]);x=D[sym(dt)];d=x[0]+bits(x[1]);room(k);for(i=0;i<k;i++,n++)out[n]=out[n-d]}}
  }
  return out.subarray(0,n)
}
/* ---------- go ---------- */
var why=rd('why');wr('why',null);
if(me&&sub){bin().catch(function(){});start().catch(function(x){
  if(OUT.test(x.kind))return kick(x.kind);
  if(x.kind==='wait'||x.kind==='no')return state(x.kind==='no');
  if(x.kind!=='net')LG.err('open',x.kind+' '+(x.code||''));var p=document.querySelector('#app .sub');if(p){p.removeAttribute('data-load');p.textContent=x.kind==='net'?S.eNet.replace('қайта басыңыз','бетті жаңартыңыз'):S.eElse}})}
else{
  /* copies of answers that were delivered are not kept on a signed-out device */
  if(why!=='else')try{for(var i8=LS.length;i8--;){var k8=LS.key(i8);if(k8.indexOf(ID+'.')===0&&/\.late$/.test(k8)&&JSON.parse(LS.getItem(k8)).sent)LS.removeItem(k8)}}catch(e){}
  gate(rd('known')?'in':'new',why==='off'?S.eOff:why==='gone'?S.eGone:why==='del'?S.eDel:why==='else'?S.eDev:'');if(sub)bin().catch(function(){})}
if(me)wr('known',1);window.addEventListener('pagehide',function(){if(me)wr('known',1)});
})();
