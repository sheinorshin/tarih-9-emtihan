(function(){
'use strict';
var S=TS.s,$app=document.getElementById('app'),$top=document.getElementById('top'),$tabs=document.getElementById('tabs'),LET=['A','B','C','D'];
/* ---------- storage ---------- */
/* progress belongs to the account that is signed in (account.js keeps it in step with the database); look and size belong to the device */
function get(k,d){return k==='set'?TS.store.dev(d):TS.store.get(k,d)}
function put(k,v){if(k==='set')TS.store.setDev(v);else TS.store.put(k,v)}
var stats=get('stats',{}),conf=get('set',{});
/* ---------- helpers ---------- */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function f(s,o){return s.replace(/\{(\w)\}/g,function(_,k){return o[k]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function words(t){return (t.match(/[A-Za-zА-Яа-яЁёӘәІіҢңҒғҮүҰұҚқӨөҺһ0-9]+(?:[-–.,'’][A-Za-zА-Яа-яЁёӘәІіҢңҒғҮүҰұҚқӨөҺһ0-9]+)*/g)||[]).length}
function dec(n){return String(n).replace('.',',')}
function el(id){return document.getElementById(id)}
function on(sel,ev,fn,root){Array.prototype.forEach.call((root||$app).querySelectorAll(sel),function(e){e.addEventListener(ev,function(x){fn(e,x)})})}
/* only ever grows, so the page never jumps under the keyboard */
function grow(t){if(t.scrollHeight>t.clientHeight+2)t.style.height=t.scrollHeight+6+'px'}
TS.example=TS.example||[];TS.terms=TS.terms||[];TS.people=TS.people||[];var byId={};TS.questions.concat(TS.example).forEach(function(q){byId[q.i]=q});
var pars={},secOf={};
TS.sections.forEach(function(s,si){s.p.forEach(function(p){pars[p.n]=p;secOf[p.n]=si})});
var ALLQ=TS.questions.concat(TS.example),byPar={};TS.questions.forEach(function(q){(byPar[q.p]=byPar[q.p]||[]).push(q)});
var broken=ALLQ.filter(function(q){return !q.q||!q.o||q.o.length!==4||q.o.some(function(x){return !x})||!q.e||!pars[q.p]||!(q.l>=1&&q.l<=3)});if(broken.length)TS.log.err('data',broken.length+' broken questions',{q:broken[0].i});
function known(q){return stats[q.i]&&stats[q.i][1]===1}
function wrongs(){return Object.keys(stats).filter(function(i){return byId[i]&&stats[i][1]===0})}
function topicOf(q){return esc(pars[q.p].t)}
/* a run kept from before the topics had these names shows the new one */
function runTitle(r){var m=/^#\/topics\/(\d+)$/.exec(r.back||'');return m&&pars[m[1]]?pars[m[1]].t:r.title}
function record(q,ok){var s=stats[q.i]||[0,0];stats[q.i]=[s[0]+1,ok?1:0];put('stats',stats)}
/* clearing practice: p is a topic number, nothing means everything. Exam results and essays have their own keys and stay */
function answered(p){return ALLQ.filter(function(q){return stats[q.i]&&(p==null||q.p===p)}).length}
function clearPractice(p){
  /* '_a' is not an answer: it says that the account has agreed (account.js) */
  if(p==null){var a9=stats._a;stats={};if(a9)stats._a=a9;put('run',null);put('runall',null)}
  else{
    ALLQ.forEach(function(q){if(q.p===p)delete stats[q.i]});
    ['run','runall'].forEach(function(slot){
      var r=get(slot);if(!r||!r.ids||r.done)return;
      /* the topic's questions leave a run in progress; the run through all questions gets them back at its end, unanswered */
      var keep=r.ids.map(function(id,i){return i}).filter(function(i){var q=byId[r.ids[i]];return q&&q.p!==p});if(keep.length===r.ids.length)return;
      r.i=keep.filter(function(i){return i<r.i}).length;['ord','ans','ids'].forEach(function(k){r[k]=keep.map(function(i){return r[k][i]})});
      if(slot==='run')r.i=Math.min(r.i,r.ids.length-1);
      put(slot,r.ids.length?r:null)});
  }
  put('stats',stats);
}
function resetBtn(p){return answered(p)?'<p class="acts rs"><button type="button" class="btn alt" id="rs">'+I('trash',p==null?S.resetAll:S.reset)+'</button></p><div id="ask"></div>':''}
function resetOn(p,after){
  if(!el('rs'))return;
  el('rs').onclick=function(){ask(el('ask'),f(p==null?S.resetAllAsk:S.resetAsk,{n:answered(p)}),S.yesReset,S.noKeep,function(){
    var y=scrollY;clearPractice(p);after();window.scrollTo(0,y);var d=el('rsd');d.innerHTML='<p class="hint" tabindex="-1">'+CHECK+' '+S.resetDone+'</p>';d.firstChild.focus({preventScroll:true})})};
}
/* option order: the right answer visits A, B, C, D equally often */
function orders(qs){
  var pos=[],i;for(i=0;i<Math.ceil(qs.length/4);i++)pos=pos.concat(shuffle([0,1,2,3]));
  return qs.map(function(q,n){if(q.k!=null)return [0,1,2,3];var w=shuffle([1,2,3]);w.splice(pos[n],0,0);return w});
}
function rightIdx(q){return q.k==null?0:q.k}
/* unseen questions first, then wrong ones, then the rest */
function pick(list,n){var g=[[],[],[]];shuffle(list).forEach(function(q){var s=stats[q.i];g[!s?0:s[1]?2:1].push(q)});return g[0].concat(g[1],g[2]).slice(0,n)}
function show(html,cls){
  $app.className=cls||'';$app.innerHTML='<div class="in">'+html+'</div>';window.scrollTo(0,0);
}
var CHECK='<svg class="ic ok" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.500l4 4 8-9"/></svg>',CROSS='<svg class="ic no" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
/* ---------- header ---------- */
function isDark(){return !!conf.dark}
function theme(){var d=isDark(),m=document.querySelector('meta[name=theme-color]');document.documentElement.classList.toggle('dark',d);if(m)m.content=d?'#17130f':'#f3ecdf'}
theme();
/* one line-icon set, 24x24, drawn for this site */
var IC={topics:'<path d="M12 6c-2.500-1.800-5-2-8-1.500v14c3-.5 5.500-.3 8 1.500 2.500-1.800 5-2 8-1.500v-14c-3-.5-5.500-.3-8 1.500zM12 6v14"/>',mock:'<path d="M5 4h14v16H5zM8.500 12l2.500 2.500 4.500-5"/>',terms:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6M9 11h4"/>',me:'<circle cx="12" cy="8" r="3.600"/><path d="M4.800 20c.5-4 3.300-6 7.200-6s6.700 2 7.200 6"/>',out:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',cloud:'<path d="M7 18a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 9.500a4.300 4.300 0 0 1 0 8.500zM9.500 13.500l2 2 3.500-3.700"/>',find:'<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>',essay:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',open:'<path d="M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5"/>',
play:'<path d="M8 5v14l11-7z"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',repeat:'<path d="M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5"/>',grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',flag:'<path d="M6 21V4M6 5c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>',blank:'<path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z" stroke-dasharray="3.200 3"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>',check:'<path d="M5 12.500l4.500 4.500L19 7"/>',paper:'<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',home:'<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6"/>',clock:'<path d="M3.500 8h17l-1 11h-15zM8 8V5M16 8V5"/><circle cx="8.300" cy="13.500" r="2.500"/><circle cx="15.700" cy="13.500" r="2.500"/>',eye:'<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.600"/>',shuffle:'<path d="M4 7h4l8 10h4M17 14l3 3-3 3M4 17h4l2-2.500M14 9.500L16 7h4M17 4l3 3-3 3"/>',bulb:'<path d="M9.500 18h5M10.500 21h3M9 15.500c-2-1.400-3-3.200-3-5.500a6 6 0 0 1 12 0c0 2.300-1 4.100-3 5.500z"/>',compare:'<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>',
factory:'<path d="M4 20V10l5 3v-3l5 3V6h5v14zM8 17h.01M12 17h.01M16 17h.01"/>',wheat:'<path d="M12 21V8M12 12.500c-3 0-4.300-1.800-4.300-4.300 3 0 4.300 1.800 4.300 4.300zM12 12.500c3 0 4.300-1.800 4.300-4.300-3 0-4.300 1.800-4.300 4.300zM12 17.500c-3 0-4.300-1.800-4.300-4.300 3 0 4.300 1.800 4.300 4.300zM12 17.500c3 0 4.300-1.800 4.300-4.300-3 0-4.300 1.800-4.300 4.300zM12 8c-1.600-1.600-1.600-3.600 0-5 1.600 1.400 1.600 3.400 0 5z"/>',pause:'<circle cx="12" cy="12" r="8.500"/><path d="M10 9v6M14 9v6"/>',mega:'<path d="M4 10v4h3l8 4V6l-8 4zM18 9.500c1.300 1.500 1.300 3.500 0 5M8 14l1 5h2.500"/>',chart:'<path d="M4 20h16M7 16v-4M12 16V8M17 16V4"/>',star:'<path d="M12 3l2.600 5.600 6 .7-4.500 4.100 1.200 6-5.300-3-5.300 3 1.200-6L3.400 9.300l6-.7z"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3.500 20c0-3.500 2.500-5.500 5.500-5.500s5.500 2 5.500 5.500M16 5.200a3 3 0 0 1 0 5.600M17.500 14.800c2 .7 3 2.600 3 5.200"/>'};
/* a site with a look of its own has another icon set (looks/icons) */
if(TS.look)for(var y9 in TS.look.ui)IC[y9]=TS.look.ui[y9];
for(var x9 in TS.icons||{})IC[x9]=TS.icons[x9];
function ic(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>'}
/* icon and word; the arrow of "next" stands after the word */
function I(n,t){return n==='right'?'<span>'+t+'</span>'+ic(n):ic(n)+'<span>'+t+'</span>'}
function header(cur,slim){
  document.body.classList.toggle('slim',!!slim);document.body.classList.remove('wide','sheet');
  var L=[['topics','#/topics'],['mock','#/mock'],['essay','#/essay'],['open','#/open'],['terms','#/terms'],['people','#/people'],['me','#/me']],u=TS.acc.user()||{};
  L=L.filter(function(n){return n[0]==='essay'?TS.works:n[0]==='open'?TS.open:n[0]==='terms'?TS.terms.length:n[0]==='people'?TS.people.length:1});
  $top.innerHTML='<div class="bar"><a class="brand" href="#/">'+(TS.look?'<svg class="em" viewBox="0 0 32 32" aria-hidden="true">'+TS.look.mark+'</svg>':'')+S.brand+'</a><nav class="nt">'+L.slice(0,-1).map(function(n){return '<a href="'+n[1]+'"'+(cur===n[0]?' aria-current="page"':'')+'>'+ic(n[0])+'<span>'+S.nav[n[0]]+'</span></a>'}).join('')+'</nav><div class="tools"><button type="button" id="bsize" title="'+S.size+'" aria-label="'+S.size+'">Аа</button><button type="button" id="bdark" title="'+(isDark()?S.themeL:S.theme)+'" aria-label="'+(isDark()?S.themeL:S.theme)+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2a8 8 0 1 0 0 16z"/><circle cx="10" cy="10" r="7.400"/></svg></button></div><a class="acct" href="#/me" title="'+S.nav.me+'" aria-label="'+S.nav.me+': '+esc(u.n||'')+'"'+(cur==='me'?' aria-current="page"':'')+'><i>'+ic('me')+'</i><span>'+esc(u.n||S.nav.me)+'</span></a></div>';
  $tabs.innerHTML=L.map(function(n){return '<a'+(n[0]==='me'?' class="tm"':'')+' href="'+n[1]+'"'+(cur===n[0]?' aria-current="page"':'')+'>'+ic(n[0])+'<span>'+S.navS[n[0]]+'</span></a>'}).join('');
  el('bsize').onclick=function(){conf.size=((conf.size||0)+1)%3;put('set',conf);if(conf.size)document.documentElement.setAttribute('data-size',conf.size);else document.documentElement.removeAttribute('data-size')};
  el('bdark').onclick=function(){conf.dark=!isDark();put('set',conf);theme();header(cur,slim)};
}
function phone(){return innerWidth<=760}
/* while typing on a phone the tab bar steps aside and the counter follows the visible part of the screen */
document.addEventListener('focusin',function(e){if(e.target.tagName==='TEXTAREA'||e.target.type==='search')document.body.classList.add('typing')});
document.addEventListener('focusout',function(e){if(e.target.tagName==='TEXTAREA'||e.target.type==='search')setTimeout(function(){if(!document.activeElement||document.activeElement.tagName!=='TEXTAREA')document.body.classList.remove('typing')},120)});
if(window.visualViewport){var vv=function(){document.documentElement.style.setProperty('--vv',Math.max(0,Math.round(visualViewport.offsetTop))+'px')};visualViewport.addEventListener('scroll',vv);visualViewport.addEventListener('resize',vv)}
/* ---------- timer ---------- */
var clock=null;
function stopClock(){if(clock){clearInterval(clock.t);clock=null}}
/* box: element; st: {end,mins}; o.up: once when time is over; o.used: ms for the right dial; o.lab: its label */
/* the big clock closes on a tap outside it, and whenever the map, a question or another question opens */
function closeClock(){var b=document.querySelector('.tm.open');if(b){b.classList.remove('open');b.querySelector('.mn').setAttribute('aria-expanded','false')}}
document.addEventListener('click',function(e){if(!(e.target.closest&&e.target.closest('.tm')))closeClock()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeClock()});
function runClock(box,st,o){
  stopClock();
  box.innerHTML='<div class="tm"><button type="button" class="mn" aria-expanded="false" aria-label="'+S.clockT+'"><span class="md"></span><span class="mt"></span></button><div class="fc"><span class="fd"></span><div class="fl"><p><b class="tl"></b><i>'+S.leftL+'</i></p><p><b class="ul"></b><i>'+o.lab+'</i></p></div></div><button type="button" class="hd"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+IC.eye+'<path class="sl" d="M4 20L20 4"/></svg><span></span></button></div>';
  var b=box.firstChild,mn=b.querySelector('.mn'),hd=b.querySelector('.hd'),big=TS.clock(b.querySelector('.fd')),small=TS.clock(b.querySelector('.md'),{mini:1}),q=function(c){return b.querySelector(c)},ended=false,txt={};
  function put1(c,t){if(txt[c]!==t){txt[c]=t;q(c).textContent=t}}
  function hid(){b.classList.toggle('hid',!!conf.hideT);hd.lastChild.textContent=conf.hideT?S.showT:S.hideT;hd.setAttribute('aria-label',conf.hideT?S.showT:S.hideT)}
  hd.onclick=function(){conf.hideT=!conf.hideT;b.classList.remove('open');put('set',conf);hid()};hid();
  mn.onclick=function(e){e.stopPropagation();var x=b.classList.toggle('open');mn.setAttribute('aria-expanded',x?'true':'false')};
  q('.fc').onclick=closeClock;
  function tick(){
    var now=Date.now(),left=st.end-now,u=Math.max(0,o.used(Math.min(now,st.end)));
    big.set(left,u);small.set(left);
    var t=left<=0?S.up:left<60000?S.leftLast:f(S.left,{n:Math.ceil(left/60000)});put1('.tl',t);put1('.mt',t);put1('.ul',u<60000?S.usedLess:f(S.left,{n:Math.floor(u/60000)}));
    b.classList.toggle('late',left<300000);
    if(left<=0&&!ended){ended=true;clearInterval(clock&&clock.t);o.up&&o.up()}
  }
  clock={t:setInterval(tick,1000),tick:tick,press:function(){closeClock();big.press();tick()}};
  if(o.fresh&&!TS.still()){big.svg.classList.add('wind');setTimeout(function(){tick()},60);setTimeout(function(){big.svg.classList.remove('wind')},1500)}else tick();
}
document.addEventListener('visibilitychange',function(){document.body.classList.toggle('away',document.hidden);if(!document.hidden&&clock)clock.tick()});
window.addEventListener('pageshow',function(){if(clock)clock.tick()});
/* ---------- question block ---------- */
function qHtml(q,ord,n){
  return '<p class="qmeta">'+S.levels[q.l]+' · '+f(S.pts,{n:q.l})+'<button type="button" class="flg" id="flg" title="'+S.rep.T+'" aria-label="'+S.rep.T+'">'+ic('flag')+'</button></p><h1 class="qt" id="qt">'+esc(q.q)+'</h1><div class="opts" role="group" aria-labelledby="qt">'+ord.map(function(o,k){return '<button type="button" class="opt" data-k="'+k+'"><b>'+LET[k]+'</b><span>'+esc(q.o[o])+'</span></button>'}).join('')+'</div><div id="rq"></div>';
}
/* the flag at a question: does not touch the clock or the answer */
function flag(q,o,ans,m){var b=el('flg'),x=el('rq');TS.log.q=q.i;TS.log.m=m;b.onclick=function(){if(x.firstChild){x.innerHTML='';return}var a=ans();TS.report(x,{q:q.i,m:m,o:a==null?null:o[a],close:function(){b.focus()}})}}
function showAnswer(q,o,k,quiet){
  var rt=o.indexOf(rightIdx(q)),ok=k===rt;
  Array.prototype.forEach.call($app.querySelectorAll('.opt'),function(b,j){b.disabled=true;if(j===rt){b.classList.add('good');b.insertAdjacentHTML('beforeend',CHECK)}else if(j===k){b.classList.add('bad');b.insertAdjacentHTML('beforeend',CROSS)}else b.classList.add('dim')});
  el('fb').innerHTML=ok?'<span class="vh">'+S.right+'</span>':'<div class="fbx"><p class="fh">'+CROSS+'<strong>'+S.wrong+'</strong></p><p>'+esc(q.e)+'</p><p class="src">'+ic('topics')+topicOf(q)+'</p></div>';
  if(quiet)return;
  /* bring the whole explanation into view, above the bar at the bottom of a phone */
  var d=$app.querySelector('.dock'),fixed=d&&getComputedStyle(d).position==='fixed',lim=(fixed?d.getBoundingClientRect().top:innerHeight)-12,bb=(fixed||!d?el('fb'):d).getBoundingClientRect();
  if(bb.bottom>lim)window.scrollBy({top:bb.bottom-lim,behavior:TS.still()?'auto':'smooth'});
}
var keys=null;
document.addEventListener('keydown',function(e){
  if(!keys||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  var k='1234'.indexOf(e.key);if(k<0)k='abcd'.indexOf(e.key.toLowerCase());if(k<0)k='фисв'.indexOf(e.key.toLowerCase());
  if(k>=0){keys.pick(k);e.preventDefault()}
  else if(e.key==='ArrowRight'&&keys.next)keys.next();else if(e.key==='ArrowLeft'&&keys.prev)keys.prev();
});
/* ---------- home ---------- */
function home(){
  header('');var kn=ALLQ.filter(known).length,m=get('mock'),live=m&&!m.done&&m.ids;
  show('<section class="hero"><h1>'+S.h1+'</h1><p class="lead">'+f(S.lead,{q:ALLQ.length,t:TS.terms.length,e:(TS.works||[]).reduce(function(a,w){return a+w.e.length},0)})+'</p></section>'+
  '<div class="modes"><a class="mode" href="'+(live?'#/mock/run':'#/mock')+'"><div class="art" id="hg"></div><h2>'+(live&&m.kind==='par'?S.parT:S.mockT)+'</h2><p>'+(live&&m.kind==='par'?sizeOf(m):S.exP)+'</p><span class="btn">'+I('play',live?S.contMock:S.begin)+'</span></a>'+
  '<a class="mode" href="#/topics"><div class="art">'+(TS.look?'<svg class="ar" viewBox="0 0 140 100" aria-hidden="true">'+TS.look.art+'</svg>':ART)+'</div><h2>'+S.topicsT+'</h2><p>'+f(S.prP,{n:ALLQ.length})+(kn?' '+f(S.learned,{a:kn}):'')+'</p><span class="btn">'+I('play',S.goPr)+'</span></a></div>'+(TS.terms.length?'<a class="row tr" href="#/terms">'+ic('terms')+'<b>'+S.termsT+'</b><span>'+f(S.termsRow,{n:TS.terms.length})+'</span>'+ic('right')+'</a>':'')+(TS.people.length?'<a class="row tr" href="#/people">'+ic('people')+'<b>'+S.peopleT+'</b><span>'+f(S.peopleRow,{n:TS.people.length})+'</span>'+ic('right')+'</a>':'')+
  '<section class="line"><h2>'+S.byTopic+'</h2><p class="sub">'+S.topicsP+'</p>'+timeline()+'</section><p class="about">'+S.about+'</p>','home');
  /* on the home page the left dial simply shows what time it is now */
  var g=TS.clock(el('hg')),tk=function(){var d=new Date();g.hands(0,d.getHours()%12*60+d.getMinutes())};g.hands(1,0);tk();clock={t:setInterval(tk,15000),tick:tk};
}
/* a sheet of paper with four answers, one of them ticked */
var ART='<svg viewBox="0 0 140 100" aria-hidden="true"><rect x="22" y="4" width="96" height="92" rx="7" class="a1"/><path d="M34 17h58M34 25h38" class="a2"/><rect x="33" y="35" width="74" height="11" rx="4" class="a3"/><rect x="33" y="50" width="74" height="11" rx="4" class="a4"/><rect x="33" y="65" width="74" height="11" rx="4" class="a3"/><rect x="33" y="80" width="74" height="11" rx="4" class="a3"/><path d="M95 55.500l3 3 5-6" class="a5"/></svg>';
function timeline(){
  return '<ol class="tl">'+TS.sections.map(function(s,i){
    var qs=[];s.p.forEach(function(p){qs=qs.concat(byPar[p.n]||[])});var k=qs.filter(known).length;
    return '<li><div class="yr">'+(s.a?'<b>'+s.a+'</b><i>'+(s.b||S.now)+'</i>':'')+'</div><div class="sec"><span class="si">'+ic(s.ic&&IC[s.ic]?s.ic:'topics')+'</span><h3>'+esc(s.t)+'</h3><ul>'+s.p.map(function(p){
      var a=byPar[p.n]||[],c=a.filter(known).length;
      return '<li><a href="#/topics/'+p.n+'"><span class="pt">'+esc(p.t)+'</span><span class="pc">'+c+'/'+a.length+'</span>'+ic('right')+'<span class="pb"><i style="width:'+(a.length?100*c/a.length:0)+'%"></i></span></a></li>'}).join('')+'</ul></div></li>'}).join('')+'</ol>';
}
function topics(){
  header('topics');var w=wrongs().length,t=ALLQ.length,r=get('runall'),n=r&&r.ids&&!r.done?tally(r):null;
  show('<h1>'+S.topicsT+'</h1><p class="lead">'+S.prLead+'</p>'+contRun()+'<div class="two"><a class="row" href="#/topics/all">'+ic('shuffle')+'<b>'+S.allT+'</b><span>'+(n&&n.n?f(S.allPos,{a:n.n,b:t,c:n.ok}):f(S.allP,{n:t}))+'</span>'+ic('right')+'</a>'+(w?'<a class="row" href="#/topics/wrong">'+ic('repeat')+'<b>'+S.mistakes+'</b><span>'+f(S.mistakesP,{n:w})+'</span>'+ic('right')+'</a>':'<div class="row off">'+ic('repeat')+'<b>'+S.mistakes+'</b><span>'+S.mistakes0+'</span></div>')+'</div>'+resetBtn()+'<div id="rsd" role="status"></div><h2>'+S.byTopic+'</h2><p class="sub">'+S.topicsP+'</p>'+timeline(),'line');resetOn(null,topics);
}
/* ---------- practice ---------- */
function contRun(){var r=get('run');return r&&!r.done&&r.ids?'<a class="row go" href="#/practice">'+ic('play')+'<b>'+S.contRun+'</b><span>'+esc(runTitle(r))+', '+f(S.qOf,{a:r.i+1,b:r.ids.length})+'</span>'+ic('right')+'</a>':''}
function seg(name,items,val){return '<div class="seg" role="radiogroup" aria-label="'+name+'"><span class="sl">'+name+'</span><div>'+items.map(function(i){return '<label><input type="radio" name="'+name+'" value="'+i[0]+'"'+(String(i[0])===String(val)?' checked':'')+'><span>'+i[1]+'</span></label>'}).join('')+'</div></div>'}
function segv(name){var e=$app.querySelector('input[name="'+name+'"]:checked');return e?e.value:null}
function setup(key){
  header('topics');
  if(key==='all'){var ra=get('runall');if(ra&&ra.ids&&!ra.done)location.replace('#/practice/all');else run(shuffle(ALLQ),S.allT,'#/topics',0,1);return}
  if(key==='wrong'){var l=wrongs().map(function(i){return byId[i]});if(!l.length){location.hash='#/topics';return}run(shuffle(l).slice(0,30),S.mistakes,'#/topics');return}
  var p=pars[key];if(!p)return nf();
  var all=byPar[key]||[],n=function(l){return all.filter(function(q){return !l||q.l===l}).length};
  show('<p class="crumb"><a class="back" href="#/topics">'+I('left',S.topicsT)+'</a></p><h1>'+esc(p.t)+'</h1><p class="sub">'+all.length+' '+S.q+'</p>'+
   '<form id="go" class="setup">'+seg(S.setLevel,[[0,S.allLevels]].concat([1,2,3].map(function(l){return [l,S.levels[l]+' <em>'+n(l)+'</em>']})),0)+seg(S.setTimer,[[0,S.noTimer],[10,f(S.min,{n:10})],[20,f(S.min,{n:20})]],0)+'<p><button class="btn" type="submit">'+I('play',S.begin)+'</button></p></form>'+resetBtn(p.n)+'<div id="rsd" role="status"></div>');resetOn(p.n,function(){setup(key)});
  el('go').onsubmit=function(e){e.preventDefault();var l=+segv(S.setLevel),t=+segv(S.setTimer);run(pick(all.filter(function(q){return !l||q.l===l}),99),p.t,'#/topics/'+key,t)};
}
/* topic runs and the run through all questions are kept apart, so one never wipes out the other */
function run(qs,title,back,mins,all){
  var h='#/practice'+(all?'/all':'');
  put(all?'runall':'run',{ids:qs.map(function(q){return q.i}),ord:orders(qs),ans:qs.map(function(){return null}),i:0,title:title,back:back,mins:mins||0,end:mins?Date.now()+mins*60000:0,fresh:1});
  if(location.hash===h)route();else location.replace(h);
}
function tally(r){var n=0,ok=0;r.ids.forEach(function(id,i){if(r.ans[i]!=null){n++;if(byId[id]&&r.ord[i][r.ans[i]]===rightIdx(byId[id]))ok++}});return {n:n,ok:ok}}
function practice(all){
  var slot=all?'runall':'run',r=get(slot);if(!r||!r.ids){location.replace('#/topics');return}
  if(all&&!r.done){
    /* questions that were changed drop out, questions added to the site since then join at the end */
    var keep=r.ids.map(function(id,i){return i}).filter(function(i){return byId[r.ids[i]]});
    if(keep.length<r.ids.length){r.i=keep.filter(function(i){return i<r.i}).length;['ord','ans','ids'].forEach(function(k){r[k]=keep.map(function(i){return r[k][i]})})}
    var add=shuffle(ALLQ.filter(function(q){return r.ids.indexOf(q.i)<0}));
    r.ids=r.ids.concat(add.map(function(q){return q.i}));r.ord=r.ord.concat(orders(add));r.ans=r.ans.concat(add.map(function(){return null}));r.i=Math.min(r.i,r.ids.length-1);
  }
  var qs=r.ids.map(function(i){return byId[i]});if(qs.some(function(q){return !q})){TS.log.err('lost','practice: '+qs.filter(function(q){return !q}).length+' of '+qs.length+' questions missing');put(slot,null);location.replace('#/topics');return}
  if(r.done)return sum();
  header('topics',1);$app.className='test prac';
  $app.innerHTML='<div class="strip"><a class="x" href="'+r.back+'">'+I('x',S.quit)+'</a><div class="pg"><i></i></div><span class="ct"></span><div class="side" id="tm"></div></div><div class="in"><div id="q"></div><div class="dock one"><button type="button" class="mb" id="mb" aria-expanded="false">'+ic('chart')+'<span><b></b>'+S.result+'</span></button><span class="dh">'+S.choose+'</span><button type="button" class="btn" id="nx" hidden></button></div><div class="shade" id="shade"></div><section class="map" id="map" aria-label="'+S.result+'"><button type="button" class="mc" id="mc" aria-label="'+S.close+'"></button><p class="ac"></p><div class="tb"><i></i><i></i></div><p class="acts"><button type="button" class="btn alt" id="res">'+I('chart',S.seeRes)+'</button><button type="button" class="btn alt" id="sv">'+I('check',S.saveExit)+'</button></p></section></div>';
  var fresh=r.fresh,t0=0;delete r.fresh;if(!r.qt)r.qt=Date.now();put(slot,r);
  if(r.mins)runClock(el('tm'),r,{fresh:fresh,lab:S.thisQ,used:function(n){return n-(r.qt||n)}});
  el('nx').onclick=next;
  el('mb').onclick=function(){sheet(!document.body.classList.contains('sheet'))};el('shade').onclick=el('mc').onclick=function(){sheet(false)};
  el('res').onclick=function(){sheet(false);sum(1)};el('sv').onclick=function(){leaveSheet(r.back)};
  function paint(){
    var n=tally(r);$app.querySelector('.pg i').style.width=100*n.n/qs.length+'%';$app.querySelector('.ct').textContent=f(S.qOf,{a:r.i+1,b:qs.length});
    el('mb').querySelector('b').innerHTML=n.n?CHECK+n.ok+(n.n>n.ok?CROSS+(n.n-n.ok):''):'0';$app.querySelector('.ac').textContent=f(S.partP,{a:n.ok,n:n.n,b:qs.length});
    var t=$app.querySelectorAll('.tb i');t[0].style.width=100*n.ok/qs.length+'%';t[1].style.width=100*(n.n-n.ok)/qs.length+'%';el('res').disabled=!n.n;
  }
  function draw(){
    var q=qs[r.i],o=r.ord[r.i],rt=o.indexOf(rightIdx(q));
    el('q').innerHTML='<div class="fade">'+qHtml(q,o)+'<div class="fb" id="fb" aria-live="polite"></div></div>';el('nx').hidden=true;el('nx').parentNode.classList.remove('got');window.scrollTo(0,0);
    function reveal(k,quiet){
      var n=el('nx');n.innerHTML=r.i+1<qs.length?I('right',S.next):I('flag',S.finish);n.hidden=false;n.parentNode.classList.add('got');t0=Date.now();
      showAnswer(q,o,k,quiet);paint();if(!quiet)n.focus({preventScroll:true});
    }
    function choose(k){if(r.ans[r.i]!=null)return;TS.log.act('answer');r.ans[r.i]=k;put(slot,r);record(q,k===rt);reveal(k)}
    flag(q,o,function(){return r.ans[r.i]},'practice');paint();if(r.ans[r.i]!=null)reveal(r.ans[r.i],true);
    on('.opt','click',function(b){choose(+b.dataset.k)});
    keys={pick:choose,next:function(){if(r.ans[r.i]!=null)next()}};
  }
  function next(){if(Date.now()-t0<300)return;r.i++;if(r.i<qs.length){r.qt=Date.now();put(slot,r);draw();if(clock)clock.press()}else{r.i=qs.length-1;r.done=1;put(slot,r);sum()}}
  /* the result, at the end or in the middle of a long run */
  function sum(part){
    stopClock();keys=null;header('topics');
    var n=tally(r),bad=qs.filter(function(q,i){return r.ans[i]!=null&&r.ord[i][r.ans[i]]!==rightIdx(q)});
    show('<h1>'+(part?S.partT:S.practiceDone)+'</h1><p class="lead">'+(part?f(S.partP,{a:n.ok,n:n.n,b:qs.length}):f(S.practiceScore,{a:n.ok,b:qs.length}))+'</p><div class="tb"><i style="width:'+100*n.ok/qs.length+'%"></i><i style="width:'+100*(n.n-n.ok)/qs.length+'%"></i></div><p class="acts">'+
      (part?'<button type="button" class="btn" id="co">'+I('play',S.cont)+'</button>':'')+(bad.length?'<button type="button" class="'+(part?'btn alt':'btn')+'" id="rw">'+I('repeat',S.redoWrong)+'</button>':'')+
      '<button type="button" class="'+(part||bad.length?'btn alt':'btn')+'" id="ag">'+I('shuffle',part?S.restart:S.again)+'</button><a class="btn alt" href="#/topics">'+I('list',S.toTopics)+'</a></p><div id="ask"></div>'+(bad.length?'<h2>'+S.wrongT+'</h2><div class="rev">'+bad.map(function(q){return revItem(q,null,null)}).join('')+'</div>':''));
    if(el('co'))el('co').onclick=route;
    if(el('rw'))el('rw').onclick=function(){run(shuffle(bad),S.mistakes,'#/topics',0)};
    var again=function(){run(shuffle(qs),r.title,r.back,r.mins,all)};
    el('ag').onclick=function(){if(part)ask(el('ask'),S.restartAsk,S.yesRestart,S.noKeep,again);else again()};
  }
  draw();
}
/* on a phone the overview is a sheet at the bottom; the phone's back button closes it */
function sheet(o){var b=document.body.classList;if(o===b.contains('sheet'))return;if(o&&!phone())return;closeClock();b.toggle('sheet',o);if(el('mb'))el('mb').setAttribute('aria-expanded',o?'true':'false');if(o){history.pushState({sheet:1},'');el('map').scrollTop=0}else if(history.state&&history.state.sheet)history.back()}
/* leaving from the sheet: replace the entry the sheet added, so "back" does not open it again */
function leaveSheet(h){var o=document.body.classList.contains('sheet');document.body.classList.remove('sheet');if(o)location.replace(h);else location.hash=h}
function revItem(q,ord,a,n){
  var r=rightIdx(q),ok=a===r;
  return '<article class="ri '+(a==null?'':ok?'ok':'no')+'"><h3>'+(n?'<b>'+n+'</b> ':'')+esc(q.q)+'</h3>'+(ord&&!ok?'<p class="ya">'+CROSS+(a==null?S.noAns:S.your+': '+esc(q.o[a]))+'</p>':'')+'<p class="ra">'+CHECK+esc(q.o[r])+'</p><p>'+esc(q.e)+'</p><p class="src">'+S.levels[q.l]+' · '+topicOf(q)+'<button type="button" class="flg" data-q="'+q.i+'" data-o="'+(a==null?'':a)+'" title="'+S.rep.T+'" aria-label="'+S.rep.T+'">'+ic('flag')+'</button></p><div class="rq"></div></article>';
}
/* ---------- mock exam ---------- */
function newMock(kind,mins){
  var items;
  if(kind==='ex')items=TS.example.slice();
  else{
    items=[];[[1,15],[2,10],[3,5]].forEach(function(l){
      /* spread over the book: walk the sections in turn */
      var pools=TS.sections.map(function(s){var a=[];s.p.forEach(function(p){a=a.concat((byPar[p.n]||[]).filter(function(q){return q.l===l[0]}))});return pick(a,99)}),out=[],used={},k=0,seq=shuffle(pools.map(function(_,i){return i}));
      while(out.length<l[1]&&k<400){var s=pools[seq[k%seq.length]];k++;while(s.length&&k<200&&used[s[0].p]&&s.some(function(q){return !used[q.p]}))s.push(s.shift());if(s.length){var q=s.shift();used[q.p]=1;out.push(q)}}
      items=items.concat(out.sort(function(a,b){return a.p-b.p}));
    });
  }
  return exam(kind,items,mins);
}
function exam(kind,items,mins){return {kind:kind,ids:items.map(function(q){return q.i}),ord:orders(items),ans:items.map(function(){return null}),cur:0,start:Date.now(),mins:mins,end:mins?Date.now()+mins*60000:0,fresh:1}}
/* points a test can give; a question that left the site does not count */
function maxOf(m){return m.ids.reduce(function(a,i){return a+(byId[i]?byId[i].l:0)},0)}
function sizeOf(m){return f(S.sizeP,{n:m.ids.length,p:maxOf(m)})}
/* a test from chosen topics: levels as in the full test (15 : 10 : 5), every topic in turn, new questions first; old: the questions of the test just finished come last */
function parMock(ps,n,mins,old){
  var was={},left={1:{},2:{},3:{}},have=[0,0,0,0],want=[0],used={},out=[],k,l;(old||[]).forEach(function(i){was[i]=1});
  ps.forEach(function(p){used[p]=0;[1,2,3].forEach(function(l){var a=pick((byPar[p]||[]).filter(function(q){return q.l===l}),999);a=a.filter(function(q){return !was[q.i]}).concat(a.filter(function(q){return was[q.i]}));left[l][p]=a;have[l]+=a.length})});
  n=Math.min(n,have[1]+have[2]+have[3]);
  want[2]=Math.round(n/3);want[3]=Math.round(n/6-.01);want[1]=n-want[2]-want[3];
  /* a level without enough questions is made up from the nearest one */
  [[3,2,1],[1,2,3],[2,1,3]].forEach(function(o){var d=want[o[0]]-have[o[0]];if(d<=0)return;want[o[0]]-=d;[o[1],o[2]].forEach(function(x){var g=Math.min(d,Math.max(0,have[x]-want[x]));want[x]+=g;d-=g})});
  for(l=3;l>0;l--)for(k=0;k<want[l];k++){
    var best=null,bv=1e9;shuffle(ps).forEach(function(p){var q=left[l][p][0];if(!q)return;var v=used[p]*10+(was[q.i]?3:!stats[q.i]?0:stats[q.i][1]?2:1);if(v<bv){bv=v;best=p}});
    if(best==null)break;used[best]++;out.push(left[l][best].shift());
  }
  var at={};Object.keys(pars).forEach(function(p){at[p]=0});var c=0;TS.sections.forEach(function(s){s.p.forEach(function(p){at[p.n]=c++})});
  var m=exam('par',out.sort(function(a,b){return a.l-b.l||at[a.p]-at[b.p]}),mins);m.ps=ps;return m;
}
/* minutes: ready numbers, no timer, or a number of one's own */
function timeSeg(ready,val){return seg(S.mockTime,ready.map(function(n){return [n,n]}).concat([[0,S.noTimer],['own',S.mockOwn+' <input type="number" id="own" min="5" max="240" inputmode="numeric" aria-label="'+S.mockTime+'">']]),val!==0&&ready.indexOf(val)<0?'own':val)}
function timeOn(ready,val){var o=el('own');if(val&&ready.indexOf(val)<0)o.value=val;o.onfocus=function(){var r=o.closest('label').querySelector('input[type=radio]');if(!r.checked){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}}}
function timeGet(d){var t=segv(S.mockTime);return t==='own'?Math.max(5,Math.min(240,parseInt(el('own').value,10)||d)):+t}
function mockHome(){
  header('mock');var m=get('mock'),h=get('hist',[]),live=m&&!m.done&&m.ids,par=live&&m.kind==='par',T=[45,60,80],now=conf.mins==null?60:conf.mins;
  show('<h1>'+(par?S.parT:S.mockT)+'</h1><p class="lead">'+(live?sizeOf(m):S.mockP)+'</p>'+(live?'<p class="acts"><a class="btn" href="#/mock/run">'+I('play',S.contMock)+'</a><button type="button" class="btn alt" id="drop">'+I('trash',S.drop)+'</button></p><div id="ask"></div>':
  '<a class="row pkr" href="#/mock/pick">'+ic('list')+'<b>'+S.parT+'</b><span>'+S.parP+'</span>'+ic('right')+'</a>'+
  '<form id="go" class="setup">'+(TS.example.length?'<fieldset class="vars"><legend>'+S.variant+'</legend><label><input type="radio" name="v" value="new" checked><span><b>'+S.vNew+'</b>'+S.vNewP+'</span></label><label><input type="radio" name="v" value="ex"><span><b>'+S.vEx+'</b>'+S.vExP+'</span></label></fieldset>':'')+
  timeSeg(T,now)+'<p class="hint">'+S.mockTimeP+'</p><p><button class="btn" type="submit">'+I('play',S.begin)+'</button></p></form>')+
  (par?'':'<table class="rules"><tbody>'+S.mockRows.map(function(r){return '<tr><th>'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td><td class="n">'+r[3]+'</td></tr>'}).join('')+'<tr class="sum"><th>'+S.mockSum+'</th><td>30 '+S.q+'</td><td></td><td class="n">50</td></tr></tbody></table><p class="hint">'+S.mockNote+'</p>')+
  (h.length?'<h2>'+S.hist+'</h2><ul class="hist">'+h.slice(-8).reverse().map(function(x){return '<li><span>'+new Date(x.d).toLocaleDateString('ru-RU')+(x.k==='ex'?' · '+S.histEx:x.k==='par'?'<em>'+parsShort(x.p||[])+'</em>':'')+'</span><span class="hb"><i style="width:'+Math.min(100,100*x.s/(x.m||50))+'%"></i></span><b>'+x.s+' / '+(x.m||50)+'</b></li>'}).join('')+'</ul>':''),'mockh');
  if(live){el('drop').onclick=function(){ask(el('ask'),S.dropAsk,S.yesDrop,S.noBack,function(){put('mock',null);mockHome()})};return}
  timeOn(T,now);
  el('go').onsubmit=function(e){e.preventDefault();var t=timeGet(60);conf.mins=t;put('set',conf);var k=TS.example.length?$app.querySelector('input[name=v]:checked').value:'new';put('mock',newMock(k,t));location.hash='#/mock/run'};
}
/* the chosen topics in one line: the first one and how many more */
function parsShort(a){a=a.filter(function(n){return pars[n]});return a.length?esc(pars[a[0]].t)+(a.length>1?' +'+(a.length-1):''):S.parT}
/* ---------- choosing topics for a test ---------- */
function mockPick(){
  var m=get('mock');if(m&&!m.done&&m.ids){location.replace('#/mock');return}
  header('mock');var on1={},T=[10,20,30,40,60],COUNT=[10,15,20,30],cnt=0,n=0,av=0;(conf.ps||[]).forEach(function(p){if(byPar[p])on1[p]=1});
  var secs=TS.sections.map(function(s){return s.p.filter(function(p){return (byPar[p.n]||[]).length})});
  function box(){return '<i class="bx"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="b1" d="M5 12.500l4.500 4.500L19 7"/><path class="b2" d="M6 12h12"/></svg></i>'}
  show('<p class="crumb"><a class="back" href="#/mock">'+I('left',S.mockT)+'</a></p><h1>'+S.parT+'</h1><form id="go" class="setup" novalidate><div id="pn"></div><div id="pm"></div><div class="pkh"><h2>'+S.parsT+'</h2><button type="button" class="btn alt sm" id="clr" hidden>'+I('x',S.clear)+'</button></div>'+
    TS.sections.map(function(s,i){return secs[i].length?'<fieldset class="pks"><legend class="vh">'+esc(s.t)+'</legend><label class="pk0"><input type="checkbox" data-s="'+i+'">'+box()+'<b>'+esc(s.t)+'</b></label>'+secs[i].map(function(p){return '<label class="pk"><input type="checkbox" data-p="'+p.n+'">'+box()+'<span class="pt">'+esc(p.t)+'</span><span class="pc">'+byPar[p.n].length+'</span></label>'}).join('')+'</fieldset>':''}).join('')+
    '<div class="pkb"><p id="pw" role="status"></p><button class="btn" type="submit" id="st">'+I('play',S.begin)+'</button></div></form>','pick');
  function chosen(){var a=[];secs.forEach(function(l){l.forEach(function(p){if(on1[p.n])a.push(p.n)})});return a}
  /* two minutes for a question, unless another time was chosen */
  function auto(){return T.filter(function(t){return t>=2*n})[0]||60}
  function times(){var v=conf.pm==null?auto():conf.pm;el('pm').innerHTML=timeSeg(T,v);timeOn(T,v)}
  function paint(){
    var a=chosen(),o=n;cnt=a.length;av=a.reduce(function(x,p){return x+byPar[p].length},0);
    var c=COUNT.filter(function(x){return !cnt||x<=av});if(!c.length)c=[av];n=c.filter(function(x){return x<=(conf.pn||15)}).pop()||c[0];
    var k=c.join();if(el('pn')._k!==k){el('pn')._k=k;el('pn').innerHTML=seg(S.setCount,c.map(function(x){return [x,x]}),n)}
    if(o!==n&&conf.pm==null)times();
    Array.prototype.forEach.call($app.querySelectorAll('.pks'),function(b){var s=b.querySelector('[data-s]'),l=secs[+s.dataset.s],y=l.filter(function(p){return on1[p.n]}).length;s.checked=y===l.length;s.indeterminate=y>0&&y<l.length;
      Array.prototype.forEach.call(b.querySelectorAll('[data-p]'),function(e){e.checked=!!on1[e.dataset.p]})});
    el('pw').innerHTML=cnt?f(S.barP,{a:'<b>'+cnt+'</b>',b:'<b>'+n+'</b>'}):S.pick0;el('st').disabled=!cnt;el('clr').hidden=!cnt;
  }
  function keep(){conf.ps=chosen();put('set',conf);paint()}
  el('go').addEventListener('change',function(e){var t=e.target,d=t.dataset;
    if(d.p){if(t.checked)on1[d.p]=1;else delete on1[d.p];keep()}
    else if(d.s){secs[+d.s].forEach(function(p){if(t.checked)on1[p.n]=1;else delete on1[p.n]});keep()}
    else if(t.name===S.setCount){conf.pn=+t.value;put('set',conf);paint()}
    else if(t.name===S.mockTime||t.id==='own'){if(segv(S.mockTime)==='own'&&!el('own').value)return;var v=timeGet(2*n);conf.pm=v===auto()?null:v;put('set',conf)}});
  el('clr').onclick=function(){on1={};keep();var x=$app.querySelector('.pks input');if(x)x.focus({preventScroll:true})};
  el('go').onsubmit=function(e){e.preventDefault();if(!cnt)return;var x=parMock(chosen(),n,timeGet(2*n));if(!x.ids.length)return;put('mock',x);location.hash='#/mock/run'};
  paint();if(!el('pm').firstChild)times();
}
function ask(box,text,yes,no,fn){
  TS.log.act('asked');  closeClock();
  box.innerHTML='<div class="ask" role="alertdialog"><p>'+text+'</p><p class="acts"><button type="button" class="btn" data-y>'+I('check',yes)+'</button><button type="button" class="btn alt" data-n>'+I('left',no)+'</button></p></div>';
  box.querySelector('[data-y]').onclick=fn;box.querySelector('[data-n]').onclick=function(){box.innerHTML=''};box.querySelector('[data-n]').focus({preventScroll:true});box.scrollIntoView({block:'nearest'});
}
function mockRun(){
  var m=get('mock');if(!m){location.hash='#/mock';return}if(m.done){location.hash='#/mock/result';return}
  var qs=m.ids.map(function(i){return byId[i]});if(qs.some(function(q){return !q})){TS.log.err('lost','exam: '+qs.filter(function(q){return !q}).length+' of '+qs.length+' questions missing');put('mock',null);location.hash='#/mock';return}
  if(m.end&&Date.now()>=m.end){finish(true);return}
  header('mock',1);$app.className='test mock';
  $app.innerHTML='<div class="strip"><button type="button" class="x" id="qx">'+I('x',S.quit)+'</button><div class="pg"><i></i></div><span class="ct"></span><div class="side" id="tm"></div></div><div class="in"><div id="ask"></div><div id="q"></div><div class="dock"><button type="button" class="btn alt" id="pv">'+I('left',S.prev)+'</button><button type="button" class="mb" id="mb" aria-expanded="false">'+ic('grid')+'<span><b></b>'+S.map+'</span></button><button type="button" class="btn" id="nx">'+I('right',S.nextS)+'</button></div><div class="shade" id="shade"></div><section class="map" id="map" aria-label="'+S.map+'"><button type="button" class="mc" id="mc" aria-label="'+S.close+'"></button><p class="ac"></p><div class="cells">'+qs.map(function(q,i){return (i===0||qs[i-1].l!==q.l?'<i class="gap">'+S.levels[q.l]+'</i>':'')+'<button type="button" data-i="'+i+'">'+(i+1)+'</button>'}).join('')+'</div><p class="acts"><button type="button" class="btn alt" id="blank">'+I('blank',S.toBlank)+'</button><button type="button" class="btn alt" id="fin">'+I('flag',S.finishMock)+'</button></p></section></div>';
  var fresh=m.fresh;delete m.fresh;if(!m.qt)m.qt=Date.now();put('mock',m);
  if(m.end)runClock(el('tm'),m,{fresh:fresh,lab:S.thisQ,used:function(n){return n-(m.qt||n)},up:function(){finish(true)}});
  var cells=$app.querySelectorAll('.cells button');
  function paint(){
    var n=0;for(var i=0;i<cells.length;i++){var a=m.ans[i]!=null;if(a)n++;cells[i].className=a?'a':'';if(i===m.cur)cells[i].setAttribute('aria-current','true');else cells[i].removeAttribute('aria-current')}
    $app.querySelector('.pg i').style.width=100*n/qs.length+'%';$app.querySelector('.ct').textContent=f(S.qOf,{a:m.cur+1,b:qs.length});$app.querySelector('.ac').textContent=f(S.answered,{a:n,b:qs.length});
    var bl=firstBlank();el('blank').hidden=bl<0;el('mb').querySelector('b').textContent=n+' / '+qs.length;el('pv').disabled=m.cur===0;el('nx').innerHTML=m.cur===qs.length-1?I('flag',S.finish):I('right',S.nextS);
  }
  function draw(){
    var q=qs[m.cur],o=m.ord[m.cur];el('ask').innerHTML='';
    el('q').innerHTML='<div class="fade">'+qHtml(q,o)+'</div>';flag(q,o,function(){return m.ans[m.cur]},'exam');mark();paint();
    on('.opt','click',function(b){choose(+b.dataset.k)});
  }
  function mark(){Array.prototype.forEach.call($app.querySelectorAll('.opt'),function(b,j){var s=m.ans[m.cur]===j;b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s?'true':'false')})}
  function choose(k){TS.log.act('answer');m.ans[m.cur]=m.ans[m.cur]===k?null:k;put('mock',m);mark();paint()}
  /* the next unanswered question after this one, then from the start */
  function firstBlank(){for(var k=1;k<=qs.length;k++){var i=(m.cur+k)%qs.length;if(m.ans[i]==null)return i}return -1}
  var tg=0;
  function go(i){if(i<0||i>=qs.length)return;if(i!==m.cur)m.qt=Date.now();m.cur=i;put('mock',m);draw();if(clock)clock.press();window.scrollTo(0,0)}
  function askEnd(){var n=m.ans.filter(function(a){return a==null}).length;ask(el('ask'),n?f(S.finishAsk,{n:n}):S.finishAsk0,S.yesFinish,S.noBack,function(){finish(false)});window.scrollTo(0,0)}
  el('pv').onclick=function(){go(m.cur-1)};el('nx').onclick=function(){if(Date.now()-tg<250)return;tg=Date.now();if(m.cur===qs.length-1)askEnd();else go(m.cur+1)};
  el('mb').onclick=function(){sheet(!document.body.classList.contains('sheet'))};el('shade').onclick=el('mc').onclick=function(){sheet(false)};
  el('blank').onclick=function(){sheet(false);go(firstBlank())};
  el('fin').onclick=function(){sheet(false);askEnd()};el('qx').onclick=function(){if(m.end)ask(el('ask'),S.quitAsk,S.leave,S.noBack,function(){location.hash='#/mock'});else location.hash='#/mock'};
  on('.cells button','click',function(b){sheet(false);go(+b.dataset.i)});
  keys={pick:choose,next:function(){go(m.cur+1)},prev:function(){go(m.cur-1)}};
  /* answers to this same test that came from the device it was started on */
  TS.late=function(){var x=get('mock');if(location.hash!=='#/mock/run'||m.done||!x||!x.ans||x.start!==m.start)return;var n=0;x.ans.forEach(function(a,i){if(m.ans[i]==null&&a!=null){m.ans[i]=a;n=1}});if(n){put('mock',m);mark();paint()}};
  draw();
}
function finish(up){
  TS.log.act('finish exam');  var m=get('mock');if(!m)return;stopClock();keys=null;var s=0;
  m.ids.forEach(function(id,i){var q=byId[id];if(!q)return;var a=m.ans[i]==null?null:m.ord[i][m.ans[i]],ok=a===rightIdx(q);if(ok)s+=q.l;if(a!=null)record(q,ok)});
  m.done=1;m.up=up?1:0;m.score=s;m.used=Math.max(1,Math.round((Math.min(Date.now(),m.end||Infinity)-m.start)/60000));put('mock',m);
  var h=get('hist',[]);var e={d:Date.now(),s:s,k:m.kind};if(m.kind==='par'){e.m=maxOf(m);e.p=m.ps||[]}h.push(e);put('hist',h.slice(-30));
  if(location.hash==='#/mock/result')mockResult();else location.replace('#/mock/result');
}
function mockResult(){
  var m=get('mock');if(!m||!m.done){location.hash='#/mock';return}
  header('mock');var lv=[0,[0,0],[0,0],[0,0]],sc={},pc={},list=[],par=m.kind==='par';
  m.ids.forEach(function(id,i){var q=byId[id];if(!q)return;var a=m.ans[i]==null?null:m.ord[i][m.ans[i]],ok=a===rightIdx(q);lv[q.l][1]++;if(ok)lv[q.l][0]++;var c=pc[q.p]=pc[q.p]||[0,0];c[1]++;if(ok)c[0]++;var k=secOf[q.p];sc[k]=sc[k]||[0,0,{}];sc[k][1]++;if(ok)sc[k][0]++;else sc[k][2][q.p]=(sc[k][2][q.p]||0)+1;list.push([q,m.ord[i],a,i+1,ok])});
  var weak=[];Object.keys(sc).forEach(function(k){Object.keys(sc[k][2]).forEach(function(p){weak.push([+p,sc[k][2][p]])})});weak.sort(function(a,b){return b[1]-a[1]||a[0]-b[0]});
  show('<h1>'+S.result+'</h1><div class="score"><b>'+m.score+'</b><span>'+f(S.resOf,{n:maxOf(m)})+'</span></div>'+(m.up?'<p class="hint">'+S.resTimeUp+'</p>':'')+(m.mins?'<p class="hint">'+f(S.usedTime,{n:m.used})+'</p>':'')+
  '<div class="cols"><section><h2>'+S.resLv+'</h2>'+[1,2,3].map(function(l){return lv[l][1]?bar(S.levels[l],lv[l][0],lv[l][1]):''}).join('')+'</section><section><h2>'+(par?S.resPar:S.resSec)+'</h2>'+TS.sections.map(function(s,k){return !sc[k]?'':par?s.p.map(function(p){var c=pc[p.n];return c?bar(p.t,c[0],c[1]):''}).join(''):bar(s.t,sc[k][0],sc[k][1])}).join('')+'</section></div>'+
  (weak.length?'<h2>'+S.resWeak+'</h2><ul class="weak">'+weak.slice(0,6).map(function(w){return '<li><a href="#/topics/'+w[0]+'">'+I('topics',esc(pars[w[0]].t))+ic('right')+'</a></li>'}).join('')+'</ul>':'')+
  '<h2 class="rvh">'+S.review+' <button type="button" class="btn alt" id="ow">'+I('x',S.onlyWrong)+'</button></h2><div class="rev" id="rev">'+list.map(function(x){return revItem(x[0],x[1],x[2],x[3])}).join('')+'</div><p class="acts">'+(par?'<button type="button" class="btn" id="pa">'+I('repeat',S.samePar)+'</button>':'')+'<button type="button" class="btn'+(par?' alt':'')+'" id="nm">'+(par?I('mock',S.newMock):I('repeat',S.newMock))+'</button></p>','res');
  el('ow').onclick=function(){var r=el('rev').classList.toggle('ow');this.innerHTML=r?I('list',S.showAll):I('x',S.onlyWrong)};
  el('nm').onclick=function(){put('mock',null);location.hash='#/mock'};
  if(el('pa'))el('pa').onclick=function(){var x=parMock((m.ps||[]).filter(function(p){return byPar[p]}),m.ids.length,m.mins,m.ids);if(!x.ids.length)return;put('mock',x);location.hash='#/mock/run'};
}
function bar(t,a,b){return '<div class="br"><span>'+esc(t)+'</span><em>'+a+' / '+b+'</em><div><i style="width:'+100*a/b+'%"></i></div></div>'}
/* ---------- essays ---------- */
var allE={};TS.works.forEach(function(w,i){w.e.forEach(function(e){allE[e.id]=e;e.w=i})});
function score(s){return s.m?s.m.reduce(function(a,b){return a+b},0):0}
function essayHome(){
  header('essay');var E=get('essay',{}),ch=0;
  Object.keys(E).forEach(function(k){var s=E[k];if(s.open&&!words(s.t||'')&&!score(s)){s.open=0;ch=1}});if(ch)put('essay',E);
  show('<h1>'+S.essayT+'</h1><p class="lead">'+S.essayP+'</p>'+TS.works.map(function(w,i){return '<section class="wk"><h2>'+f(S.work,{n:i+1})+'. '+esc(w.t)+'</h2><ol>'+w.e.map(function(e){var s=E[e.id]||{},n=words(s.t||''),sum=score(s);return '<li><a href="#/essay/'+e.id+'"><span>'+esc(e.q)+'</span><small>'+(sum?f(S.scored,{n:dec(sum)}):n?f(S.saved,{n:n}):S.essayRow)+'</small>'+ic('right')+'</a></li>'}).join('')+'</ol></section>'}).join('')+
  '<h2>'+S.critT+'</h2>'+critList()+'<p class="hint">'+S.critNote+'</p>','ess');
}
function critList(){return '<ol class="crit">'+S.crit.map(function(c,i){return '<li><b class="k'+(i+1)+'">'+c[0]+'</b><span>'+c[1]+'</span><em>'+f(S.pts,{n:c[2]})+'</em></li>'}).join('')+'</ol>'}
function essay(id){
  var e=allE[id];if(!e)return nf();header('essay');
  var E=get('essay',{}),s=E[id]=E[id]||{t:''};function save(){put('essay',E)}
  if(s.open)return sampleView(e,E,s,save);
  show('<p class="crumb"><a class="back" href="#/essay">'+I('left',S.essayT)+'</a> '+f(S.work,{n:e.w+1})+'</p><h1 class="eq">'+esc(e.q)+'</h1><details class="plan"><summary>'+I('bulb',S.plan)+ic('right')+'</summary><ul>'+e.h.map(function(h){return '<li>'+esc(h)+'</li>'}).join('')+'</ul></details><div class="write"><textarea id="ta" spellcheck="false" autocapitalize="sentences" aria-label="'+S.mine+'" placeholder="'+S.ph+'"></textarea><aside class="ws"><div id="tm" class="side"></div><div class="wc"><span id="wn"></span><span id="wz"></span><div class="wb"><i></i><u></u></div></div></aside></div><p id="tn" class="hint" aria-live="polite"></p><p class="acts eacts"><button type="button" class="btn" id="dn">'+I('eye',S.seeE)+'</button></p><p class="acts"><button type="button" class="btn alt" id="tb"></button></p><h2>'+S.critT+'</h2>'+critList()+'<p class="hint">'+S.critNote+'</p>','write1');
  var ta=el('ta');ta.value=s.t||'';
  function count(){var n=words(ta.value);el('wn').textContent=f(S.words,{n:n});el('wz').textContent=n<100?f(S.wLow,{n:100-n}):n>150?f(S.wHigh,{n:n-150}):S.wOk;el('wz').className=n>=100&&n<=150?'good':'';$app.querySelector('.wb i').style.width=Math.min(100,n/2)+'%';grow(ta)}
  var sv;ta.oninput=function(){count();clearTimeout(sv);sv=setTimeout(function(){s.t=ta.value;save()},300)};ta.onblur=function(){s.t=ta.value;save()};count();
  var tm=get('etimer');if(tm&&(tm.id!==id||tm.end<Date.now()-6e5))tm=null;
  function tmr(fresh){var x=!!tm;el('tb').innerHTML=I('clock',x?S.timerOff:S.timerOn+' (30 мин)');el('tn').textContent='';if(x)runClock(el('tm'),tm,{fresh:fresh,lab:S.usedL,used:function(n){return n-(tm.end-tm.mins*60000)},up:function(){el('tn').textContent=S.upSoft}});else{stopClock();el('tm').innerHTML=''}}
  el('tb').onclick=function(){if(tm){tm=null;put('etimer',null);tmr()}else{tm={id:id,mins:30,end:Date.now()+1800000};put('etimer',tm);tmr(true)}};tmr();
  el('dn').onclick=function(){clearTimeout(sv);s.t=ta.value;s.open=1;s.first=1;save();stopClock();essay(id);window.scrollTo(0,0)};
}
var CK={p:1,a:2,c:4};
function sampleHtml(e){
  var na=0,n=0;return e.s.map(function(par){return '<p>'+par.map(function(x){var c=CK[x[0]],lab=c===2?'2.'+(++na):c;
    return '<mark class="m'+c+'" data-c="'+c+'" style="--d:'+(n++*420)+'ms" tabindex="0" role="button" aria-label="'+S.crit[c-1][0]+'"><sup>'+lab+'</sup>'+esc(x[1]).replace(/__(.+?)__/g,'<u class="m3" data-c="3">$1</u>')+'</mark>'}).join(' ')+'</p>'}).join('');
}
function sampleView(e,E,s,save){
  s.m=s.m||[0,0,0,0];var tot=0;
  var txt=e.s.map(function(p){return p.map(function(x){return x[1]}).join(' ')}).join(' ').replace(/__/g,'');
  show('<p class="crumb"><a class="back" href="#/essay">'+I('left',S.essayT)+'</a> '+f(S.work,{n:e.w+1})+'</p><h1 class="eq">'+esc(e.q)+'</h1><div class="tabs3" role="tablist">'+[['mine',S.tabMine],['smp',S.tabSample],['self',S.tabMark]].map(function(t){return '<button type="button" role="tab" data-p="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div><div class="cmp"><section class="mine"><h2>'+S.mine+'</h2>'+(!words(s.t||'')?'<p class="hint">'+S.emptyE+'</p>':'<div class="txt">'+esc(s.t).split(/\n+/).map(function(p){return '<p>'+p+'</p>'}).join('')+'</div><p class="src">'+f(S.words,{n:words(s.t)})+'</p>')+'<p><button type="button" class="btn alt" id="ed">'+I('essay',words(s.t||'')?S.edit:S.writeE)+'</button></p></section><section class="smp"><h2>'+S.sample+'</h2><p class="hint">'+S.sampleP+'</p><div class="key" role="group">'+S.crit.map(function(c,i){return '<button type="button" data-c="'+(i+1)+'" aria-pressed="false"><b>'+(i+1)+'</b><span class="k'+(i+1)+'">'+c[0]+'</span><em>'+f(S.pts,{n:c[2]})+'</em></button>'}).join('')+'</div><p class="say" id="say" aria-live="polite"></p><div class="txt marked'+(s.first?' draw':'')+'" id="mk">'+sampleHtml(e)+'</div><p class="src">'+f(S.samplew,{n:words(txt)})+'</p></section></div>'+
  '<section class="self"><h2>'+S.mark+'</h2><p class="sub">'+S.markP+'</p>'+S.crit.map(function(c,i){return '<div class="sm"><label for="sm'+i+'"><b class="k'+(i+1)+'">'+c[0]+'</b><span>'+c[1]+'</span></label><div class="st"><button type="button" data-i="'+i+'" data-s="-1" aria-label="'+c[0]+' −0,5">−</button><output id="sm'+i+'"></output><button type="button" data-i="'+i+'" data-s="1" aria-label="'+c[0]+' +0,5">+</button></div></div>'}).join('')+'<p class="tot">'+S.total+' <b id="tot"></b> / 10</p></section><p class="acts"><a class="btn alt" href="#/essay">'+I('list',S.otherE)+'</a></p>','samp');document.body.classList.add('wide');
  var pos={},pane='smp';
  function tab(p,init){if(!init)pos[pane]=scrollY;pane=p;$app.setAttribute('data-pane',p);Array.prototype.forEach.call($app.querySelectorAll('.tabs3 button'),function(b){b.setAttribute('aria-selected',b.dataset.p===p?'true':'false')});if(!init&&phone()){var t=$app.querySelector('.tabs3');window.scrollTo(0,pos[p]!=null?pos[p]:Math.min(scrollY,t.offsetTop))}}
  on('.tabs3 button','click',function(b){if(b.dataset.p!==pane)tab(b.dataset.p)});tab('smp',true);
  if(s.first){delete s.first;save()}
  function marks(){tot=0;s.m.forEach(function(v,i){tot+=v;el('sm'+i).innerHTML=dec(v)+' <small>/ '+S.crit[i][2]+'</small>'});el('tot').textContent=dec(tot)}
  on('.st button','click',function(b){var i=+b.dataset.i;s.m[i]=Math.max(0,Math.min(S.crit[i][2],s.m[i]+.5*b.dataset.s));save();marks()});marks();
  el('ed').onclick=function(){s.open=0;save();essay(e.id)};
  var cur=0;function only(c){cur=cur===c?0:c;var k=el('mk');k.className='txt marked'+(cur?' only o'+cur:'');el('say').innerHTML=cur?'<b class="k'+cur+'">'+S.crit[cur-1][0]+'</b> '+f(S.pts,{n:S.crit[cur-1][2]})+'. '+S.crit[cur-1][1]+'.':'';Array.prototype.forEach.call($app.querySelectorAll('.key button'),function(b){b.setAttribute('aria-pressed',+b.dataset.c===cur?'true':'false')})}
  on('.key button','click',function(b){only(+b.dataset.c)});
  el('mk').addEventListener('click',function(x){var t=x.target.closest('[data-c]');if(t&&!String(getSelection()))only(+t.dataset.c)});
  el('mk').addEventListener('keydown',function(x){if(x.key==='Enter'||x.key===' '){var t=x.target.closest('[data-c]');if(t){x.preventDefault();only(+t.dataset.c)}}});
}
/* ---------- open questions ---------- */
function openQ(){
  header('open');var A=get('open',{});
  show('<h1>'+S.openT+'</h1><p class="lead">'+f(S.openP,{n:TS.open.length})+'</p><ol class="oq">'+TS.open.map(function(o,i){return '<li id="o'+i+'"><h2>'+esc(o.q)+'</h2><textarea rows="4" spellcheck="false" aria-label="'+esc(o.q)+'" placeholder="'+S.phO+'">'+esc(A[o.i]||'')+'</textarea><p><button type="button" class="btn alt">'+I('eye',S.showA)+'</button></p><div class="oa" aria-live="polite"></div></li>'}).join('')+'</ol>','opn');
  TS.open.forEach(function(o,i){var li=el('o'+i),t=li.querySelector('textarea'),b=li.querySelector('button'),d=li.querySelector('.oa'),op=false;
    t.oninput=function(){A[o.i]=t.value;put('open',A);grow(t)};
    b.onclick=function(){if(op){op=false;d.innerHTML='';b.innerHTML=I('eye',S.showA);return}op=true;b.innerHTML=I('x',S.hideA);
      d.innerHTML='<div class="fade"><h3>'+S.must+'</h3>'+o.m.map(function(m){return '<label class="ck"><input type="checkbox"><span>'+esc(m)+'</span></label>'}).join('')+'<h3>'+S.sampleA+'</h3><p class="txt">'+esc(o.a)+'</p></div>'}});
}

/* ---------- terms ---------- */
var tq='',tby='abc',ABC='аәбвгғдеёжзийкқлмнңоөпрстуұүфхһцчшщъыіьэюя';
function fold(s){return s.toLowerCase().replace(/ё/g,'е')}
function abc(a,b){a=fold(a);b=fold(b);for(var i=0;i<Math.min(a.length,b.length);i++){if(a[i]===b[i])continue;var x=ABC.indexOf(a[i]),y=ABC.indexOf(b[i]);return x<0||y<0?(x<0&&y<0?(a[i]<b[i]?-1:1):x<0?-1:1):x-y}return a.length-b.length}
function terms(){
  header('terms');
  show('<h1>'+S.termsT+'</h1><p class="lead">'+f(S.termsP,{n:TS.terms.length})+'</p><div class="tfind"><label class="fld">'+ic('find')+'<input type="search" id="tq" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="'+S.termsFind+'" aria-label="'+S.termsFind+'"></label>'+seg(S.termsBy,[['abc',S.termsAbc],['sec',S.termsSec]],tby)+'</div><div id="tl"></div>','trm');
  var inp=el('tq'),box=el('tl');inp.value=tq;
  var all=TS.terms.slice().sort(function(a,b){var x=/^[^A-Za-z\u0400-\u04ff0-9]+/;return abc(a.t.replace(x,''),b.t.replace(x,''))});
  function card(t){return '<div class="td"><dt>'+esc(t.t)+'</dt><dd>'+esc(t.d)+' <a class="tp" href="#/topics/'+t.p+'">'+topicOf(t)+'</a></dd></div>'}
  function draw(){
    var q=fold(tq.trim()),l=q?all.filter(function(t){return fold(t.t).indexOf(q)>=0}).concat(all.filter(function(t){return fold(t.t).indexOf(q)<0&&fold(t.d).indexOf(q)>=0})):all,g=[],at={};
    if(!l.length){box.innerHTML='<p class="hint" role="status">'+S.terms0+'</p>';return}
    if(q)g=[['',l]];
    else if(tby==='sec')g=TS.sections.map(function(s,i){return [esc(s.t),l.filter(function(t){return secOf[t.p]===i})]}).filter(function(x){return x[1].length});
    else l.forEach(function(t){var c=t.t.replace(/^[^A-Za-zА-Яа-яЁёӘәІіҢңҒғҮүҰұҚқӨөҺһ0-9]+/,'').charAt(0).toUpperCase();if(at[c]==null){at[c]=g.length;g.push([c,[]])}g[at[c]][1].push(t)});
    box.innerHTML=(q||tby==='sec'?'':'<p class="abc">'+g.map(function(x,i){return '<button type="button" data-i="'+i+'">'+x[0]+'</button>'}).join('')+'</p>')+g.map(function(x,i){return '<section class="tg" id="tg'+i+'">'+(x[0]?'<h2>'+x[0]+'</h2>':'')+'<dl>'+x[1].map(card).join('')+'</dl></section>'}).join('');
    on('.abc button','click',function(b){el('tg'+b.dataset.i).scrollIntoView({block:'start',behavior:TS.still()?'auto':'smooth'})},box);
  }
  inp.oninput=function(){tq=inp.value;draw()};
  on('.tfind input[type=radio]','change',function(e){tby=e.value;draw()});draw();
}
/* ---------- historical figures: a list by section or by letter, a page for each ---------- */
var pq='',pby='sec',P1={};TS.people.forEach(function(x,i){x.z=i;P1[x.i]=x});
/* the letters on the medal: name and father's name or title, two at most */
function sign(n){var w=n.replace(/[«»().,]/g,' ').split(/\s+/).filter(function(x){return /^[A-ZА-ЯЁӘІҢҒҮҰҚӨҺ]/.test(x)&&!/^(XX|XV|XI|I|V)/.test(x)});return ((w[0]||n)[0]+(w[1]?w[1][0]:'')).toUpperCase()}
function medal(x,c){return '<span class="md1'+(c?' '+c:'')+'" aria-hidden="true">'+(TS.look&&TS.look.medal||'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" class="mk0"/><circle cx="32" cy="32" r="25.500" class="mk1"/></svg>')+'<b>'+esc(sign(x.n))+'</b></span>'}
function people(){
  header('people');
  show('<h1>'+S.peopleT+'</h1><div class="tfind"><label class="fld">'+ic('find')+'<input type="search" id="tq" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="'+S.peopleFind+'" aria-label="'+S.peopleFind+'"></label>'+seg(S.termsBy,[['sec',S.peopleSec],['abc',S.termsAbc]],pby)+'</div><div id="tl"></div>','ppl');
  var inp=el('tq'),box=el('tl');inp.value=pq;
  function card(x){return '<a class="pc1" href="#/people/'+x.i+'">'+medal(x)+'<span><b>'+esc(x.n)+'</b><i>'+esc(x.y)+'</i><small>'+esc(x.r)+'</small></span></a>'}
  function draw(){
    var q=fold(pq.trim()),l=TS.people.filter(function(x){return !q||fold(x.n+' '+x.r).indexOf(q)>=0}),g;
    if(!l.length){box.innerHTML='<p class="hint" role="status">'+S.people0+'</p>';return}
    if(q||pby==='abc')g=[['',l.slice().sort(function(a,b){return abc(a.n,b.n)})]];
    else g=TS.sections.map(function(s,i){return [esc(s.t),l.filter(function(x){return secOf[x.p[0]]===i}),s.ic]}).filter(function(x){return x[1].length});
    box.innerHTML=g.map(function(x){return '<section class="pg1">'+(x[0]?'<h2>'+(x[2]&&IC[x[2]]?ic(x[2]):'')+x[0]+'</h2>':'')+'<div class="pl1">'+x[1].map(card).join('')+'</div></section>'}).join('');
  }
  inp.oninput=function(){pq=inp.value;draw()};on('.tfind input[type=radio]','change',function(e){pby=e.value;draw()});draw();
}
function person(id){
  var x=P1[id];if(!x)return nf();header('people');
  var a=TS.people[x.z-1],b=TS.people[x.z+1];function to(y,c){return y?'<a class="'+c+'" href="#/people/'+y.i+'">'+(c==='pv1'?ic('left'):'')+'<span>'+esc(y.n)+'</span>'+(c==='nx1'?ic('right'):'')+'</a>':'<i></i>'}
  show('<p class="crumb"><a class="back" href="#/people">'+I('left',S.peopleT)+'</a></p><article class="pr1"><header>'+medal(x,'big')+'<div><h1>'+esc(x.n)+'</h1><p class="yy">'+esc(x.y)+'</p><p class="rr">'+esc(x.r)+'</p></div></header><p>'+esc(x.w)+'</p><div class="why"><h2>'+S.peopleWhy+'</h2><p>'+esc(x.m)+'</p></div><h2>'+S.peopleIn+'</h2><ul class="weak">'+x.p.filter(function(p){return pars[p]}).map(function(p){return '<li><a href="#/topics/'+p+'">'+I('topics',esc(pars[p].t))+ic('right')+'</a></li>'}).join('')+'</ul></article><nav class="pn1">'+to(a,'pv1')+to(b,'nx1')+'</nav>','per');
}
/* ---------- account ---------- */
function me(){
  header('me');var u=TS.acc.user(),k=0,ok=0;ALLQ.forEach(function(q){var s=stats[q.i];if(s){k++;ok+=s[1]}});
  show('<h1>'+S.meT+'</h1><div class="card">'+ic('me')+'<p><b>'+esc(u.f||u.n)+'</b><span>'+esc(u.c)+' '+S.klass+', '+esc(u.n)+'</span></p></div><p class="hint sy" id="sy" role="status"></p><div class="mst"><p><b>'+k+'</b><span>'+f(S.meAns,{b:ALLQ.length})+'</span></p><p><b>'+ok+'</b><span>'+S.meOk+'</span></p></div><p class="acts"><button type="button" class="btn alt" id="so">'+I('out',S.signOut)+'</button></p><div id="ask"></div><p class="hint">'+S.meNote+'</p>'+TS.agreeText());
  var sy=function(){var x=el('sy');if(x)x.innerHTML=TS.store.dirty()?ic('cloud')+'<span>'+S.syWait+'</span>':''};sy();TS.store.onsync=sy;
  el('so').onclick=function(){ask(el('ask'),TS.store.dirty()?S.signOutAskD:S.signOutAsk,S.yesOut,S.noStay,function(){TS.acc.signOut()})};
}
function report(){header('');show('<h1>'+S.rep.T+'</h1><div id="rp"></div>');TS.report(el('rp'),{close:function(){if(history.length>1)history.back();else location.hash='#/'}})}
/* newer progress came from another device: show it, but never under the hands of someone who is answering */
TS.refresh=function(){stats=get('stats',{});if(!/^#\/(practice|mock\/(run|pick))/.test(location.hash)&&!/^(INPUT|SELECT)$/.test((document.activeElement||{}).tagName))route()};
function nf(){header('');show('<h1>'+S.nf+'</h1><p><a class="btn alt" href="#/">'+I('home',S.home)+'</a></p>')}
/* ---------- routes ---------- */
function route(){
  stopClock();keys=null;var h=location.hash.replace(/^#\/?/,'').split('/');TS.log.q=TS.log.m='';TS.log.act('open '+(h[0]||'home').slice(0,12));
  if(!h[0])home();
  else if(h[0]==='topics')h[1]?setup(h[1]):topics();
  else if(h[0]==='practice')practice(h[1]==='all'?1:0);
  else if(h[0]==='mock')h[1]==='run'?mockRun():h[1]==='pick'?mockPick():h[1]==='result'?mockResult():mockHome();
  else if(h[0]==='essay'&&TS.works)h[1]?essay(h[1]):essayHome();
  else if(h[0]==='open'&&TS.open)openQ();
  else if(h[0]==='terms'&&TS.terms.length)terms();
  else if(h[0]==='people'&&TS.people.length)h[1]?person(h[1]):people();
  else if(h[0]==='me')me();else if(h[0]==='report')report();else nf();
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.flg[data-q]');if(!b)return;var x=b.closest('article').querySelector('.rq');if(x.firstChild)x.innerHTML='';else TS.report(x,{q:b.dataset.q,o:b.dataset.o,m:'review',close:function(){b.focus()}})});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#/"]');if(a&&a.getAttribute('href')===location.hash){e.preventDefault();route()}});
window.addEventListener('popstate',function(){document.body.classList.remove('sheet');var b=el('mb');if(b)b.setAttribute('aria-expanded','false')});
window.addEventListener('hashchange',function(){route();$app.focus({preventScroll:true})});route();
})();
