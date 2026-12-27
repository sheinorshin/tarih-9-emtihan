/* Шахмат сағаты: a wooden chess clock.
   Left dial: time left, set so that the hand reaches 12 when time is over; the red flag is lifted
   during the last three minutes and falls at zero, as on a real clock.
   Right dial: time spent on the question in hand (or time used, in essays). */
(function(){
  var uid=0;
  function pol(cx,cy,r,a){a=a*Math.PI/180;return (cx+r*Math.sin(a)).toFixed(1)+' '+(cy-r*Math.cos(a)).toFixed(1)}
  function ticks(cx,cy,r,mini){
    var s='',b='',i;for(i=0;i<60;i++){if(mini&&i%5)continue;if(i%5)s+='M'+pol(cx,cy,r-2.600,i*6)+'L'+pol(cx,cy,r,i*6);else b+='M'+pol(cx,cy,r-(mini?6:4.600),i*6)+'L'+pol(cx,cy,r,i*6)}
    return '<path class="cc-t1" d="'+s+'"/><path class="cc-t2" d="'+b+'"/>';
  }
  function dial(cx,cy,r,n,flag,mini){
    var k=r/42;
    return '<circle cx="'+cx+'" cy="'+(cy+1.500)+'" r="'+(r+6.500*k)+'" class="cc-hole"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r+5*k)+'" fill="url(#'+n+'b)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r+1.800*k)+'" class="cc-rim"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r+.6)+'" fill="url(#'+n+'f)"/>'+ticks(cx,cy,r-1.500*k,mini)+
      (mini?'':[[12,0],[3,90],[6,180],[9,270]].map(function(x){var p=pol(cx,cy,r-11.500,x[1]).split(' ');return '<text class="cc-n" x="'+p[0]+'" y="'+(+p[1]+3.300)+'">'+x[0]+'</text>'}).join(''))+
      (flag?'<g class="cc-flag" style="transform-origin:'+(cx-7*k)+'px '+(cy-(r-3)*k/k)+'px"><path d="M'+(cx-7*k)+' '+(cy-r+3)+'l'+(-3.200*k)+' '+15*k+'l'+6.800*k+' 0z"/><circle cx="'+(cx-7*k)+'" cy="'+(cy-r+3)+'" r="'+1.500*k+'"/></g>':'')+
      '<g class="cc-h" style="transform-origin:'+cx+'px '+cy+'px"><path d="M'+cx+' '+(cy+5*k)+'V'+(cy-20*k)+'"/></g><g class="cc-m" style="transform-origin:'+cx+'px '+cy+'px"><path d="M'+cx+' '+(cy+7*k)+'V'+(cy-33*k)+'"/></g><circle cx="'+cx+'" cy="'+cy+'" r="'+2.700*k+'" class="cc-pin"/>'+
      '<path class="cc-gl" d="M'+pol(cx,cy,r-5*k,-62)+'A'+(r-5*k)+' '+(r-5*k)+' 0 0 1 '+pol(cx,cy,r-5*k,-18)+'"/>';
  }
  /* own material: the same two dials, buttons and moves, other body, face and hands */
  function dial2(L,cx,cy,r,flag,mini){
    var K=L.clock,k=r/42,h=K.hands(mini),t=' translate('+cx+' '+cy+') scale('+k+')"',o='style="transform-origin:'+cx+'px '+cy+'px"',px=cx-7*k,py=cy-r+3;
    return K.face(cx,cy,r,k,mini)+(flag?'<g class="cc-flag" style="transform-origin:'+px+'px '+py+'px"><path style="fill:'+K.flag[0]+'" d="M'+px+' '+py+'l'+(-2.100*k)+' '+9.500*k+'l'+4.600*k+' 0z"/><circle style="fill:'+K.flag[1]+'" cx="'+px+'" cy="'+py+'" r="'+1.500*k+'"/></g>':'')+
      '<g class="cc-h2" '+o+'><g transform="'+t.slice(1)+'>'+h[0]+'</g></g><g class="cc-m2" '+o+'><g transform="'+t.slice(1)+'>'+h[1]+'</g></g>'+K.pin(cx,cy,k*(mini?1.500:1));
  }
  function full2(L){return '<svg class="cc" viewBox="0 0 240 158" aria-hidden="true" focusable="false">'+L.clock.body+dial2(L,69,83,42,true)+dial2(L,171,83,42,false)+'</svg>'}
  function mini2(L){return '<svg class="cc mini" viewBox="0 0 104 112" aria-hidden="true" focusable="false">'+L.clock.mini+dial2(L,52,61,38,true,true)+'</svg>'}
  function defs(n){
    return '<defs><linearGradient id="'+n+'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cc-w1"/><stop offset=".5" class="cc-w2"/><stop offset="1" class="cc-w3"/></linearGradient><linearGradient id="'+n+'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="cc-b1"/><stop offset=".5" class="cc-b2"/><stop offset="1" class="cc-b3"/></linearGradient><radialGradient id="'+n+'f" cx=".45" cy=".38" r=".75"><stop offset="0" class="cc-f1"/><stop offset="1" class="cc-f2"/></radialGradient></defs>';
  }
  function full(n){
    return '<svg class="cc" viewBox="0 0 240 158" aria-hidden="true" focusable="false">'+defs(n)+
      '<ellipse cx="120" cy="153" rx="106" ry="3.500" class="cc-sh"/>'+
      '<g class="cc-btn l"><rect x="61" y="6" width="22" height="7" rx="3" fill="url(#'+n+'b)"/><rect x="68.500" y="12" width="7" height="14" class="cc-stem"/></g><g class="cc-btn r"><rect x="157" y="6" width="22" height="7" rx="3" fill="url(#'+n+'b)"/><rect x="164.500" y="12" width="7" height="14" class="cc-stem"/></g>'+
      '<path d="M22 146L16 44Q16 22 40 22H200Q224 22 224 44L218 146Z" fill="url(#'+n+'w)"/>'+
      '<g class="cc-gr"><path d="M24 34C70 27 96 37 128 31S196 28 215 33M19 60C22 58 23 62 25 60M112 52C120 49 124 55 130 51M108 112C117 108 124 115 132 110M23 131C62 125 96 137 134 130S190 127 216 133M24 139C80 134 120 143 216 138"/></g>'+
      '<path class="cc-edge" d="M19 46Q19 25 40 25H200Q221 25 221 46"/>'+
      '<rect x="12" y="143" width="216" height="9" rx="3" fill="url(#'+n+'w)"/><path class="cc-edge" d="M15 145H225"/>'+
      '<circle cx="120" cy="84" r="8" class="cc-hole"/><circle cx="120" cy="84" r="6.500" class="cc-win"/><g class="cc-bal"><path d="M120 78.500V89.500M114.500 84H125.500"/></g>'+
      dial(69,83,42,n,true)+dial(171,83,42,n,false)+'</svg>';
  }
  function mini(n){
    return '<svg class="cc mini" viewBox="0 0 104 112" aria-hidden="true" focusable="false">'+defs(n)+'<rect x="41" y="1" width="22" height="8" rx="3" fill="url(#'+n+'b)"/><rect x="48" y="7" width="8" height="8" class="cc-stem"/><rect x="4" y="12" width="96" height="98" rx="20" fill="url(#'+n+'w)"/>'+dial(52,61,38,n,true,true)+'</svg>';
  }
  if(TS.mat)TS.mat.paint();
  TS.clock=function(el,opt){
    opt=opt||{};var n='cc'+(++uid);el.innerHTML=TS.look?(opt.mini?mini2:full2)(TS.look):opt.mini?mini(n):full(n);
    var svg=el.firstChild,H=svg.querySelectorAll('.cc-h,.cc-h2'),M=svg.querySelectorAll('.cc-m,.cc-m2'),F=svg.querySelector('.cc-flag'),R=svg.querySelector('.cc-btn.r'),L=svg.querySelector('.cc-btn.l'),last=[null,null];
    /* t: minutes past 12 */
    function hands(i,t){if(!M[i])return;t=Math.round(t*12)/12;if(last[i]===t)return;last[i]=t;M[i].style.transform='rotate('+t*6+'deg)';H[i].style.transform='rotate('+t/2+'deg)'}
    return {svg:svg,hands:hands,
      set:function(left,used){
        hands(0,-Math.max(0,left)/60000);if(used!=null)hands(1,used/60000);
        var m=left/60000,lift=m>0&&m<3?(3-m)/3*84:0;F.style.transform='rotate('+-lift.toFixed(1)+'deg)';svg.classList.toggle('over',left<=0);svg.classList.toggle('run',left>0);
      },
      press:function(){if(!R||TS.still())return;R.classList.add('dn');L.classList.add('up');setTimeout(function(){R.classList.remove('dn');L.classList.remove('up')},420)}};
  };
})();

/* 9th grade: the steppe from 1946 to today, cut from veneers: virgin-land wheat, an elevator, a combine, Baikonur, far away Astana */
TS.scene=(function(){
var V=function(n){return 'var(--s9-'+n+')'};
function p(d,f,x){return '<path d="'+d+'" fill="'+(f?V(f):'none')+'"'+(x||'')+'/>'}
function C(x,y,r,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+V(f)+'"/>'}
function ln(d,c,w,x){return '<path d="'+d+'" fill="none" stroke="'+V(c)+'" stroke-width="'+w+'"'+(x||'')+'/>'}
function g(t,s){return '<g transform="'+t+'">'+s+'</g>'}
function T(x,y,s){return 'translate('+x+' '+y+')'+(s?' scale('+s+')':'')}
/* a plane of veneer: shadow on the plane behind, wood, light upper edge, a few grain lines that follow the edge and spread */
function pl(t,f,w,h,gr){var s=p(t+'V'+h+'H0Z','sh',' transform="translate(3 -4)"')+p(t+'V'+h+'H0Z',f)+ln(t,'ed',1.6),i;
for(i=0;i<gr.length;i++)s+=ln(t,'gr',1.1,' transform="translate('+gr[i][0]+' '+gr[i][1]+') scale(1.15 '+gr[i][2]+')"');return s}
/* the eye of a board */
function eye(x,y,w,h,n){for(var s='',i=0;i<n;i++){var a=w*(1-i*.24),b=h*(1-i*.3);s+='M'+(x-a)+' '+y+'Q'+x+' '+(y-b)+' '+(x+a)+' '+y+'Q'+x+' '+(y+b)+' '+(x-a)+' '+y}return ln(s,'gr',1.1)}
/* an ear of wheat, 0 0 = its foot, grows up 62 */
var EL='',ER='',AW='';
(function(){for(var i=0;i<6;i++){var y=-i*8,k=1-i*.07;[[-1],[1]].forEach(function(a){var q=a[0]*k,d='M0 '+y+'C'+(9*q)+' '+(y-1)+' '+(11*q)+' '+(y-9)+' '+(7*q)+' '+(y-17)+'C'+q+' '+(y-13)+' 0 '+(y-7)+' 0 '+y;if(q<0)EL+=d;else ER+=d;AW+='M'+(7*q)+' '+(y-16)+'L'+(15*q)+' '+(y-40+i)})}
EL+='M0 -46C-5 -52 -4 -58 0 -63';ER+='M0 -46C5 -52 4 -58 0 -63'})();
function ear(x,y,h,b,s,z){/* foot, height of the stalk, bend, size */var a=b*1.3;
  return ln('M'+x+' '+y+'Q'+x+' '+(y-h*.6)+' '+(x+b)+' '+(y-h),z?'e2b':'st',2.2*s)+g('translate('+(x+b)+' '+(y-h)+') rotate('+a+') scale('+s+')',ln(AW,'st',.9)+p(EL,'e1'+z)+p(ER,'e2'+z))}
function mast(x,y,h,w){for(var s='M'+(x-w)+' '+y+'L'+(x-1.5)+' '+(y-h)+'H'+(x+1.5)+'L'+(x+w)+' '+y,n=7,i=0,a=-1;i<n;i++,a=-a){var u=w-(w-1.5)*i/n,v=w-(w-1.5)*(i+1)/n;s+='M'+(x+a*u)+' '+(y-h*i/n)+'L'+(x-a*v)+' '+(y-h*(i+1)/n)}return s}
/* Vostok, the R-7 with four tapering side blocks, 62 x 230 */
var RK=p('M24 118H38L48 222H14Z','r4')+p('M22 114Q24 108 26 116L20 226H1V212Z','r1')+p('M40 114Q38 108 36 116L42 226H61V212Z','r3')+p('M23.2 64L22 112 25 136V226H37V136L40 112 38.8 64Z','r1')+p('M31 64H38.8L40 112 37 136H31Z','r2')
+p('M23.5 56V30C23.5 14 28 4 31 0C34 4 38.5 14 38.5 30V56Z','r1')+p('M31 0C34 4 38.5 14 38.5 30V56H31Z','r2')+p('M31 114Q34 122 39.5 210V226H22.5V210Q28 122 31 114Z','r1')+p('M31 114Q34 122 39.5 210V226H31Z','r2')
+ln('M23.5 56l4 8 3.5-8 4 8 3.5-8M23.5 64l4-8 3.5 8 4-8 3.5 8','r4',1)+ln('M23.5 31H38.5M22.5 112H39.5','r4',1.4)+p('M1 212L-3 226H1ZM61 212L65 226H61Z','r4')+'<ellipse cx="29" cy="21" rx="2.6" ry="3.6" fill="'+V('r4')+'"/>'
+p('M1 213H20.6L20 218H1ZM22.5 212H39.5V217H22.5ZM41.4 213H61V218H41.6Z','rd')+p('M3 226H8L9 231H2ZM12 226H17L18 231H11ZM25 226H30L31 231H24ZM32 226H37L38 231H31ZM45 226H50L51 231H44ZM54 226H59L60 231H53Z','r4');
/* the pad: opened holding arms, table over the flame pit, cable mast */
var PAD=p('M-62 232H124L138 262H-76Z','c2')+p('M-62 232H124L127 238H-65Z','c1')+p('M-14 238H76Q70 262 60 270H2Q-8 262 -14 238Z','c3');
var ARM=ln('M-6 232L-20 158M2 232L-20 158M-3.5 218L3 208M-7 204L-3 205M-10 190L-8 188M68 232L82 158M60 232L82 158M66 218L62 210M69 204L64 203M73 188L70 187','c3',2.2)+ln('M-20 158L-15 154M82 158L77 154','c3',4);
/* grain elevator, 190 x 126: working tower, silos, gallery, receiving shed */
function elev(){var s=p('M150 40L188 100V108L146 48Z','v2'),i,x;
for(i=0;i<6;i++){x=46+i*17.5;s+=p('M'+x+' 40h17.5V126H'+x+'Z','v1')+p('M'+(x+10.5)+' 40h7V126h-7Z','v2')+p('M'+(x+1.5)+' 40h2.5V126h-2.5Z','v0')}
  s+=p('M44 28H153V41H44Z','v0')+p('M44 38.5H153V41H44Z','v3')+p('M8 22H46V126H8Z','v1')+p('M32 22H46V126H32Z','v2')+p('M4 6L27 0 50 6V26H4Z','v0')+p('M32 1.3L50 6V26H32Z','v1')+p('M4 24H50V27H4Z','v3');
for(i=0;i<7;i++)s+=p('M'+(56+i*14)+' 32h5v4h-5Z','li');for(i=0;i<5;i++)s+=p('M17 '+(36+i*17)+'h5v9h-5Z','li');
  return s+p('M10 12h6v6h-6ZM21 12h6v6h-6Z','li')+p('M158 102H192V126H158Z','v1')+p('M154 103L175 92 196 103Z','v3')+p('M168 110H180V126H168Z','v3')}
/* self-propelled combine of the fifties, 176 x 104, drives to the right */
var CMB=p('M0 30H32V84H6L0 74Z','k3')+ln('M6 31V82M12 31V83M18 31V83M24 31V83M0 46H32M0 64H32','k2',1.6)
+p('M28 34H104L116 52V68L100 80H28Z','k1')+p('M28 66H116V68L100 80H28Z','k2')+p('M50 12H94L88 34H56Z','k4')+p('M50 12H94L93 16H51Z','k5')
+p('M30 22H48V34H30Z','k3')+ln('M36 22V8H42','k3',3)
+ln('M102 40V4M126 44V4','k3',2)+p('M96 5Q113 -3 132 4V8Q113 2 96 9Z','k5')+p('M98 42H130V46H98Z','k3')+ln('M118 44L122 28M118 27L127 30','k3',2)
+p('M104 42V27Q105 20 111 21Q115 22 114 30L121 30V33H113V42Z','k3')+C(111,15,4.5,'k3')+p('M106 13Q107 8 112 9L118 13Z','k5')
+ln('M46 50L74 60M48 60L72 70','k3',1.4)+C(46,55,5.5,'k4')+C(74,64,8,'k4')+C(74,64,2.5,'k3')
+p('M106 58L116 54 142 86 134 94Z','k2')+p('M130 84H146L148 96L176 98L172 103H132Z','k1')+ln('M118 58L152 62','k3',3)
+C(92,82,21,'k3')+C(92,82,12.5,'k5')+C(92,82,4,'k3')+C(40,90,13,'k3')+C(40,90,7,'k5')
+C(131,47,3,'li')+p('M133 46L250 66V96L133 50Z','bm');
function reel(){for(var s='',i=0;i<6;i++){var a=i*Math.PI/3,x=24+21*Math.cos(a),y=24+21*Math.sin(a);s+='M24 24L'+x.toFixed(1)+' '+y.toFixed(1)}return ln(s,'k5',2)+'<circle cx="24" cy="24" r="21" fill="none" stroke="'+V('k5')+'" stroke-width="2"/>'+C(24,24,3.5,'k3')}
/* caterpillar tractor DT-54 with a plough, 150 x 66 */
var TR=p('M44 10H78V42H44Z','k1')+p('M48 14H60V27H48ZM64 14H74V27H64Z','li')+p('M41 6H81V11H41Z','k3')+p('M78 22H116V42H78Z','k4')+p('M112 20H119V43H112Z','k3')+ln('M84 27H106M84 32H106M84 37H106','k3',1.4)+ln('M98 22V6','k3',3)
+p('M44 40H112Q124 42 124 53Q124 64 112 65H50Q36 64 36 53Q36 42 44 40Z','k3')+p('M48 45H110Q118 46 118 53Q118 60 110 60H52Q42 60 42 53Q42 46 48 45Z','k2')
+[50,65,79,93,109].map(function(x,i){return '<circle cx="'+x+'" cy="'+(i%4?55:52.5)+'" r="'+(i%4?5:7)+'" fill="'+V('k5')+'"/>'}).join('')+ln('M38 50H22L4 44M26 50L20 64M14 47L8 62','k3',2.6);
var CL=['M0 30C12 18 30 22 42 13C58 0 88 4 98 14C118 10 134 20 156 30Z','M0 22C20 12 34 14 52 8C74 0 98 6 110 14C130 12 146 16 160 22Z'];
function pop(x,y,h){return 'M'+x+' '+y+'C'+(x-h*.2)+' '+(y-h*.2)+' '+(x-h*.13)+' '+(y-h*.75)+' '+x+' '+(y-h)+'C'+(x+h*.13)+' '+(y-h*.75)+' '+(x+h*.2)+' '+(y-h*.2)+' '+x+' '+y+'Z'}
function stars(a){for(var s='',i=0;i<a.length;i+=3)s+='<circle cx="'+a[i]+'" cy="'+a[i+1]+'" r="'+a[i+2]+'"/>';return '<g fill="'+V('str')+'">'+s+'</g>'}
function sway(i){return 'animation-duration:'+(6+i*7%5*.7)+'s;animation-delay:-'+(i*2.3%7).toFixed(1)+'s'}
return {
band:function(L){var i,h='',s,x,s2,
  far='M0 238C160 226 300 232 460 240S800 248 960 240S1360 222 1600 236',
  mid='M0 262C180 240 360 246 560 262S960 288 1180 270S1460 246 1600 254',
  oak='M0 286C240 296 420 302 700 298S1200 286 1600 296',
  chy='M0 322C260 306 460 318 760 326S1300 326 1600 308',
  fr='M0 338C300 346 520 336 820 344S1340 350 1600 336';
h+=L(0,0,1600,240,stars([350,60,1.6,420,130,1.2,520,40,1.4,600,95,1.8,690,30,1.2,840,70,1.5,1010,50,1.3,1090,110,1.8,1170,40,1.4,1240,90,1.3,250,110,1.5,130,150,1.4,1340,130,1.6,1480,100,1.4,1550,160,1.2,60,95,1.3]));
h+=L(852,120,156,156,C(78,78,77,'su0')+C(78,78,60,'su')+p('M52 52q12-10 22 2q-4 12-18 8ZM84 78q14-6 18 6q-8 10-18 2Z','mo'));
h+=L(640,104,200,40,g('scale(1.25)',p(CL[0],'cl')),{c:'s9-dr'})+L(1070,150,190,30,g('scale(1.15)',p(CL[1],'cl')),{c:'s9-dr',s:'animation-duration:86s;animation-delay:-20s'})+L(210,120,190,40,g('scale(1.1)',p(CL[1],'cl')),{c:'s9-dr',s:'animation-duration:98s;animation-delay:-50s'});
  /* far plane: Astana, Baikonur */
s=g('translate(-62 4)',p('M1196 236V205H1210V236ZM1216 236V190L1226 184V236ZM1290 236V198H1306V236ZM1312 236V212H1324V236Z','f2')+ln('M1250 236L1254 196L1246 180M1262 236L1258 196L1266 180M1256 236V182','f2',2.4)+C(1256,172,9.5,'f3'));
h+=L(0,0,1600,360,s+pl(far,'f1',1600,360,[[-60,-6,1.08],[-90,-2,1.1]])+p(pop(330,246,34)+pop(344,247,40)+pop(357,247,30)+pop(1060,250,24)+pop(1070,250,32)+pop(1081,250,26),'f4')+ln(mast(846,254,108,8)+mast(1014,254,108,8),'f4',1.5)+p('M841 143h10v5h-10ZM1009 143h10v5h-10Z','li')+g(T(913,136,.56),PAD));
h+=L(905,46,50,216,p('M12 216C8 196 17 184 14 166C11 148 20 134 18 112C16 90 23 70 22 44C22 26 24 12 24 0H26C27 16 29 30 28 48C28 72 34 88 32 108C31 128 38 146 36 166C35 184 42 198 38 216Z','pm'),{c:'s9-tr'});
h+=L(913,136,35,130,g('scale(.56)',RK),{c:'s9-rk',k:L(6,127,23,66,p('M3 0H20C22 22 16 48 11.5 66C7 48 1 22 3 0Z','pf')+p('M7 0H16C17 14 14 30 11.5 42C9 30 6 14 7 0Z','pc'),{c:'s9-pl'})});
h+=L(913,136,35,130,g('scale(.56)',ARM));
h+=L(850,226,160,42,p('M4 42C-4 26 16 18 28 24C34 6 62 6 68 18C80 4 104 8 108 22C124 14 142 22 138 32C152 30 160 38 154 42Z','pm'),{c:'s9-pu'});
  /* the fields: strips of different veneers */
s=pl(mid,'m1',1600,360,[[-40,-22,1.14],[-110,-10,1.12],[-60,14,1.08]])+p('M420 253C520 256 600 264 690 272C620 290 560 300 470 312H200C310 290 380 272 420 253Z','m2')+p('M820 279C920 283 1010 282 1080 278C1110 290 1180 302 1260 312H920C880 300 850 290 820 279Z','m2')+p('M1290 260C1360 252 1420 247 1470 247C1520 262 1560 280 1600 290V312H1400C1370 292 1330 274 1290 260Z','m2')+p('M690 272C740 276 780 278 820 279C840 288 860 300 900 312H640C670 300 690 288 690 272ZM1080 278C1110 278 1150 273 1180 270C1240 280 1290 296 1330 312H1220C1170 300 1120 292 1080 278ZM180 249C120 254 60 260 0 262V290C70 280 130 266 180 249Z','m3')
+ln('M480 257C440 276 380 294 310 312M560 262C520 280 470 298 410 312M900 283C920 294 950 304 990 312M1000 283C1030 294 1070 304 1120 312M1380 252C1430 270 1470 290 1500 312','gr',1.2)+p(pop(1300,262,44)+pop(1318,260,54)+pop(1336,258,46)+pop(1353,257,38)+pop(410,256,36)+pop(424,256,30),'m4')
+g(T(446,137,1),elev());
  /* the uncut crop along the edge of the next plane */
for(x=4,far='',mid='';x<1600;x+=7){i=-14-x*7%11;s2='M'+(x+x*3%5)+' '+(296+Math.sin(x/190+3)*3).toFixed(1)+'q-5 '+i*.5+' 2 '+i+'q4 '+-i*.6+'-2 '+-i;if(x%4<2)mid+=s2;else far+=s2}
h+=L(0,0,1600,360,s+p(far,'e2')+p(mid,'e1'));
h+=L(0,0,1600,360,pl(oak,'o1',1600,360,[[-80,-22,1.09],[-150,-12,1.09],[-30,8,1.06]])+eye(1180,308,120,7,3)+eye(240,312,110,7,3)+p('M1306 300L1330 264 1382 264 1410 300ZM1416 300L1438 266 1482 266 1508 300Z','v1')+p('M1306 300L1330 264 1354 300ZM1416 300L1438 266 1460 300Z','v2')+p('M1324 300L1330 274 1337 300ZM1432 300L1438 275 1444 300Z','k3')+ln('M1330 264V236','k3',1.8)+p('M1331 237Q1340 233 1348 238T1362 238V250Q1354 253 1347 249T1331 250Z','k1'));
h+=L(655,212,176,104,g('translate(176 0) scale(-1 1)',CMB),{c:'s9-cm',k:L(-5,48,48,48,reel(),{c:'s9-re'})});
  /* ears behind the front plane: low in the middle, high at the outer sides */
  var G=[[-34,1.08],[52,.92],[150,.74],[236,.56],[330,.46],[462,.44],[606,.4],[790,.46],[1000,.42],[1120,.5],[1226,.42],[1386,.56],[1456,.82],[1536,1.06]];
for(i=0;i<14;i++){var k=G[i][1],n=7+i%2,w=Math.round(130*k+34),a;s='';for(var j=0;j<n;j++){a=j-(n-1)/2;var q=(i*5+j*4)%7;s+=ear(w/2+a*15*k,150,(74-a*a*2.5+q*4)*k,(a*3.2+3)*k,k*(.9+q*.03),(i+j)%3===1?'b':'')}h+=L(G[i][0],196,w,150,s,{c:'s9-sw',s:sway(i)})}
h+=L(0,0,1600,360,pl(chy,'c0',1600,360,[[-70,-20,1.08],[-140,-6,1.06],[-100,6,1.05]])+eye(700,336,150,5,3));
h+=L(0,0,1600,360,g('translate(0 -4)',ln(fr,'k3',5)+ln(fr,'k4',1.6))+pl(fr,'fr',1600,360,[]));
  return h},
left:function(L){var h='',s,i,E;
h+=L(0,440,360,200,stars([30,30,1.5,90,80,1.2,150,20,1.6,200,100,1.3,60,130,1.4,250,60,1.2]));
h+=L(24,560,180,36,p(CL[0],'cl'),{c:'s9-dr'});
h+=L(0,640,360,260,pl('M0 60C90 40 200 44 360 66','f1',360,260,[[-20,14,1.05]])+p(pop(196,48,34)+pop(210,49,42)+pop(224,50,34)+pop(238,51,26),'f4'));
h+=L(0,680,360,220,pl('M0 40C110 24 230 40 360 62','m1',360,220,[[-20,6,1.1],[-30,18,1.12]])+p('M150 35C230 42 300 52 360 62V100H60C110 80 140 60 150 35Z','m2'));
h+=L(120,690,96,43,g('scale(.64)',TR),{c:'s9-tk'});
h+=L(0,720,360,180,pl('M0 26C120 14 240 26 360 54','o1',360,180,[[-20,8,1.2],[-10,30,1.3]])+eye(210,70,90,12,3));
  E=[[0,640,250,20,196,14,1.5,''],[70,664,230,40,170,16,1.35,'b'],[118,700,200,40,130,12,1.2,'b'],[-22,690,200,60,130,10,1.3,'b'],[36,610,290,30,214,18,1.75,''],[150,740,160,30,96,14,1.05,'']];
for(i=0;i<6;i++){var e=E[i];h+=L(e[0],e[1],130,e[2],ear(e[3]+20,e[2],e[4],e[5],e[6],e[7])+g(T(e[3]+20,e[2]-e[4]*.34)+(i%2?' scale(-1 1)':''),p('M0 8C-3-26-20-52-52-58C-30-46-14-24-5 10Z',(e[7]?'st':'e2b'))),{c:'s9-sw',s:sway(i)})}
h+=L(0,800,360,100,pl('M0 50C120 24 240 40 360 70','sd',360,100,[[-20,10,1.1],[-30,22,1.15]]));
s=p('M84 24C78 19 70 18 62 21C56 12 44 3 22 0C34 8 42 17 46 26C36 29 22 32 2 44C18 40 26 38 32 37C26 42 18 48 12 56C26 48 38 42 48 37C50 46 46 56 36 66C52 60 64 48 68 34C76 32 80 28 84 24Z','b1')+p('M80 26C74 34 62 38 46 37C56 34 64 28 72 27Z','v0')+p('M81 26C78 31 74 32 71 30L73 25Z','rd');
h+=L(96,520,90,68,g('rotate(-8 45 34)',s),{c:'s9-bi'})+L(196,590,54,42,g('scale(.56)',s),{c:'s9-bi',s:'animation-duration:23s;animation-delay:-9s'});
  return h},
right:function(L){var h='',s;
h+=L(0,440,360,240,stars([330,40,1.5,280,90,1.3,220,60,1.5,180,130,1.3,340,150,1.4,250,170,1.2,140,90,1.2]));
h+=L(214,560,170,34,p(CL[1],'cl'),{c:'s9-dr'});
s=ln('M30 14L-30 2M31 18L-32 20M28 24L-26 42M32 11L-20 -12','f4',1.3)+C(36,18,10,'v1')+p('M36 8A10 10 0 0 1 36 28A16 16 0 0 0 36 8Z','f4');
h+=L(196,578,46,36,s,{c:'s9-sa'});
h+=L(0,740,360,160,pl('M0 66C100 46 220 40 360 28','f1',360,160,[[-20,16,1.05]])+p(pop(150,46,30)+pop(162,45,36)+pop(174,44,28),'f4'));
h+=L(0,600,360,300,ln(mast(186,212,150,9),'f4',1.8)+p('M180 58h12v6h-12Z','li'));
h+=L(0,770,360,130,pl('M0 66C110 44 230 40 360 44','m1',360,130,[[-20,15,1.05],[-30,28,1.1]]));
h+=L(238,610,62,231,g(T(0,0),PAD+RK+ARM)+g('rotate(-5 104 232)',ln(mast(104,232,150,6),'c3',1.8))+ln('M90 98L41 104M91 112L41 107M94 150L45 152','c3',1.6),{k:L(-14,70,40,24,p('M0 20C2 10 12 12 16 8C24 0 36 6 38 20Z','pm'),{c:'s9-va'})+L(38,110,44,26,p('M0 22C4 10 14 14 18 8C28 2 40 8 42 22Z','pm'),{c:'s9-va',s:'animation-delay:-6s'})});
h+=L(0,820,360,80,pl('M0 54C120 26 240 24 360 40','o1',360,80,[[-20,8,1.1],[-20,20,1.2]])+eye(250,56,70,8,3));
  return h}}})();
/* The moving picture of a site. A scene (looks/scene/<g>.js) fills TS.scene with band(L), left(L), right(L); this file only places it.
   Every moving piece is an element of its own that changes transform or opacity, nothing else, so a weak phone does not redraw it. */
(function(){
  if(!TS.scene)return;
  /* one piece: x y w h in units of the picture, inner = SVG content in its own 0 0 w h box, c = classes, s = style, k = pieces inside it */
  function L(x,y,w,h,inner,o){o=o||{};return '<div class="l'+(o.c?' '+o.c:'')+'" style="--x:'+x+';--y:'+y+';--w:'+w+';--h:'+h+(o.s?';'+o.s:'')+'">'+(inner?'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" focusable="false">'+inner+'</svg>':'')+(o.k||'')+'</div>'}
  var S=TS.scene,W=window,wide=W.matchMedia('(min-width:1240px)'),$app=document.getElementById('app'),box={},now='',seen;
  /* the size of one unit: the picture always covers its frame, standing on the ground line */
  function size(){fit();for(var k in box){var b=box[k],f=k.slice(0,1)==='b'?[1600,360]:[360,900],r=b.getBoundingClientRect();if(r.width)b.firstChild.style.setProperty('--u',Math.max(r.width/f[0],r.height/f[1]).toFixed(4)+'px')}}
  /* on a phone the picture takes the free room between the last answer and the bar with the buttons, and stands on that bar */
  function fit(){var b=box.b;if(!b)return;var d=document.querySelector('#app .dock'),on=b.classList.contains('end')&&d&&getComputedStyle(d).position==='fixed',st=b.style;
    if(!on){st.height=st.marginTop='';return}
    var o=$app.getBoundingClientRect(),free=document.documentElement.clientHeight-d.offsetHeight-(o.bottom+W.pageYOffset),h=Math.max(104,Math.min(210,free));st.height=h+'px';st.marginTop=Math.max(0,Math.floor(free-h))+'px'}
  function make(k,html){var d=document.createElement('div');d.className='sc sc-'+k;d.setAttribute('aria-hidden','true');d.innerHTML='<div class="st">'+html+'</div>';if(seen)seen.observe(d);return d}
  function drop(k){if(box[k]){if(seen)seen.unobserve(box[k]);box[k].remove();delete box[k]}}
  function place(){
    var h=location.hash.replace(/^#\/?/,''),gate=$app.classList.contains('gate'),top=gate||!h||h==='home',test=$app.classList.contains('test'),want=(top?'top':wide.matches?'sides':'end')+(test?' test':'');
    if(want===now)return;now=want;
    document.body.classList.toggle('sc-t',test);
    var band=top||!wide.matches;
    if(band){drop('l');drop('r');if(!box.b)box.b=make('b',S.band(L));box.b.classList.toggle('end',!top);var at=top?$app:document.querySelector('.rl');if(box.b.nextElementSibling!==at)at.parentNode.insertBefore(box.b,at)}
    else{drop('b');if(!box.l){box.l=make('l',S.left(L));box.r=make('r',S.right(L));var hd=document.getElementById('top');hd.parentNode.insertBefore(box.l,hd);hd.parentNode.insertBefore(box.r,hd)}}
    size();
  }
  if(W.IntersectionObserver)seen=new IntersectionObserver(function(a){a.forEach(function(e){e.target.classList.toggle('far',!e.isIntersecting)})});
  document.addEventListener('visibilitychange',function(){document.documentElement.classList.toggle('hold',document.hidden)});
  new MutationObserver(place).observe($app,{attributes:true,attributeFilter:['class']});
  if(W.ResizeObserver)new ResizeObserver(function(){if(box.b&&now.indexOf('test')>0)size()}).observe($app);
  W.addEventListener('hashchange',function(){setTimeout(place)});W.addEventListener('resize',size);
  if(wide.addEventListener)wide.addEventListener('change',place);
  TS.scenePlace=function(){S=TS.scene;for(var k in box)drop(k);now='';place()};place();
})();
