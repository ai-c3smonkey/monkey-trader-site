{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const UP='#e2b468',DOWN='#8b76ee';

// Candles: seeded, so the demo looks the same on every visit
const series=(n,seed,drift)=>{let s=seed,p=100;const r=()=>(s=s*16807%2147483647)/2147483647,out=[];
  for(let i=0;i<n;i++){const o=p,c=o+(r()-.5+drift)*3.4;out.push([o,Math.max(o,c)+r()*1.5,Math.min(o,c)-r()*1.5,c]);p=c}return out};
const range=k=>[Math.min(...k.map(x=>x[2])),Math.max(...k.map(x=>x[1]))];
const fit=c=>{const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);c.width=r.width*d;c.height=r.height*d;return d};
const drawCandles=(g,k,w,Y,d)=>{const cw=w/k.length;k.forEach((x,i)=>{const m=(i+.5)*cw;g.fillStyle=x[3]>=x[0]?UP:DOWN;
  g.fillRect(m-d*.6,Y(x[1]),d*1.2,Y(x[2])-Y(x[1]));const t=Y(Math.max(x[0],x[3]));g.fillRect(m-cw*.34,t,cw*.68,Math.max(2*d,Y(Math.min(x[0],x[3]))-t))})};

const ramp=q=>q<.45?[150,32,20]:q<.75?[226,104,30]:q<.92?[247,192,84]:[255,246,222];

// Hero: seven layers. Scrolling charges the chart, blows it apart and leaves the liquidation levels
const stage=$('stage'),zero=$('zero'),one=q=>stage.querySelector(q),words=one('.words'),after=one('.after'),jungle=one('.jungle'),fire=one('.fire'),sparks=one('.sparks'),leafL=one('.leaf.l'),leafR=one('.leaf.r');
const cv=['lines','front'].map($),[gL,gF]=cv.map(c=>c.getContext('2d'));
// Debris pieces in img/debris.webp: x, y, width, height, offset from the centre of the blast
const ATLAS=[[0,0,167,180,-347,-176],[167,0,101,102,522,283],[268,0,85,98,-99,265],[353,0,120,90,-542,257],[473,0,90,86,59,321],[563,0,78,80,459,-228],[641,0,108,79,-498,-214],[749,0,90,78,512,-2],[839,0,62,76,-249,-289],[901,0,78,72,-503,103],[979,0,78,71,-405,230],[1057,0,109,69,572,-134],[0,180,111,65,-588,42],[111,180,41,60,170,326],[152,180,70,59,-395,118],[222,180,51,55,-33,-265],[273,180,34,55,483,98],[307,180,39,52,-56,-325],[346,180,52,52,-236,-192],[398,180,38,44,212,-346],[436,180,53,44,25,-234],[489,180,55,44,175,-63],[544,180,29,38,10,-194],[573,180,100,38,575,49],[673,180,58,37,493,188],[731,180,39,32,-419,156],[770,180,23,32,-162,340],[793,180,32,30,-175,277],[825,180,30,29,-571,-296],[855,180,27,29,-243,348],[882,180,25,28,90,264],[907,180,30,25,559,-262],[937,180,28,25,-94,199],[965,180,33,24,-546,-153],[998,180,34,23,160,-306]],chips=new Image();chips.src='img/debris.webp';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),part=(p,a,b)=>clamp((p-a)/(b-a)),out=t=>1-(1-t)**3,smooth=t=>t*t*(3-2*t);
let W=0,H=0,d=1,small=false,cx=0,cy=0,strip=[],bits=[],lines=[],pos=0,aim=0,px=0,py=0,tx=0,ty=0,running=false;
const setup=()=>{const r=stage.getBoundingClientRect();small=innerWidth<=860;d=Math.min(devicePixelRatio||1,small?2:1.5);W=r.width;H=r.height;
  cv.forEach(c=>{c.width=W*d;c.height=H*d});
  const z=small?Math.min(W,innerHeight*.46):H;cx=small?W/2:Math.min(W-z*.47,W*.69);cy=H*(small?.3:.5);
  stage.style.setProperty('--zx',cx-z/2+'px');stage.style.setProperty('--cx',cx+'px');stage.style.setProperty('--cy',cy+'px');
  let q=41;const r1=()=>(q=q*16807%2147483647)/2147483647;
  const k=series(Math.max(26,Math.round(W/15)),11,.05),[lo,hi]=range(k),sh=small?84:H*.3,Y=v=>H-H*.03-(v-lo)/(hi-lo)*sh,cw=W/k.length;
  strip=k.map((x,i)=>{const X=(i+.5)*cw,t=Y(Math.max(x[0],x[3])),b=Y(Math.min(x[0],x[3])),a=Math.atan2((t+b)/2-cy,X-cx)+(r1()-.5)*1.1;
    return{x:X,y:(t+b)/2,w:cw*.68,h:Math.max(2,b-t),u:t-Y(x[1]),l:Y(x[2])-b,c:x[3]>=x[0]?UP:DOWN,a,v:.35+r1()*.9,z:r1()**2*(small?5:7),s:(r1()-.5)*9,lag:r1()*.08}});
  bits=ATLAS.map(([x,y,w,h,ox,oy],i)=>({x,y,w,h,a:Math.atan2(oy,ox)+(r1()-.5)*.5,v:.45+r1()*.95,z:i%4?.5+r1()*1.1:1.6+r1()*2.2,s:(r1()-.5)*7,lag:r1()*.07}));
  lines=Array.from({length:small?26:38},()=>{const g=r1();return{y:r1(),x:r1()*.8,q:g,t:1+g*4,lag:r1()*.3}});
};
const shape=(g,o,X,Y,s,rot,al)=>{g.save();g.globalAlpha=al;g.translate(X*d,Y*d);g.rotate(rot);g.scale(s*d,s*d);g.fillStyle=o.c;
  g.fillRect(-.6,-o.h/2-o.u,1.2,o.h+o.u+o.l);g.fillRect(-o.w/2,-o.h/2,o.w,o.h);
  if(s>1.3){g.fillStyle='#0005';g.fillRect(o.w*.2,-o.h/2,o.w*.3,o.h);g.fillStyle='#fff5';g.fillRect(-o.w/2,-o.h/2,o.w*.12,o.h)}g.restore()};
const draw=p=>{const R=Math.hypot(W,H),charge=part(p,0,.14),boom=part(p,.14,.78),end=smooth(part(p,.5,.8));
  gL.clearRect(0,0,W*d,H*d);const heatIn=part(p,.2,.8);
  if(heatIn)for(const l of lines){const a=out(part(heatIn,l.lag,l.lag+.6));if(!a)continue;gL.fillStyle=`rgba(${ramp(l.q)},${(.3+l.q*.6)*a})`;gL.fillRect((l.x*W+px*8)*d,(l.y*H+py*5)*d,(W-l.x*W+20)*a*d,l.t*d)}
  gF.clearRect(0,0,W*d,H*d);
  for(const o of strip){const t=part(boom,o.lag,1),e=out(t),al=1-part(t,.62,1);if(!al)continue;
    const j=calm||t?0:charge*3,X=o.x+Math.cos(o.a)*e*o.v*R*.6+(Math.sin(o.x+p*900)*j)+px*(18+o.z*8),Y=o.y+Math.sin(o.a)*e*o.v*R*.6-charge*(1-t)*(H-o.y)*.05+py*(8+o.z*5);
    shape(gF,o,X,Y,1+e*o.z,o.s*e*.5,al)}
  if(boom&&chips.complete)for(const b of bits){const t=part(boom,b.lag,1);if(!t)continue;const e=out(t),al=Math.min(1,t*14)*(1-part(t,.66,1));if(!al)continue;
    const X=cx+Math.cos(b.a)*e*b.v*R*.62+px*(10+b.z*14),Y=cy+Math.sin(b.a)*e*b.v*R*.5+t*t*H*.2+py*(6+b.z*9),m=(small?.5:.8)*(.25+e*b.z)*d;
    gF.save();gF.globalAlpha=al;gF.translate(X*d,Y*d);gF.rotate(b.s*e*.6);gF.drawImage(chips,b.x,b.y,b.w,b.h,-b.w*m/2,-b.h*m/2,b.w*m,b.h*m);gF.restore()}
  const set=(el,o,t)=>{el.style.opacity=o;el.style.visibility=o>0?'':'hidden';el.style.transform=t};
  const f=part(p,.13,.56),sp=part(p,.12,.42),lf=out(part(p,.14,.5)),far=small?.52:.5;
  set(jungle,(1-end)*.95,`translate3d(${px*-14}px,${py*-9}px,0) scale(${1+charge*.03+boom*.16})`);
  set(fire,f?Math.min(1,f*9)*(1-smooth(part(f,.4,1))):0,`rotate(${f*14}deg) scale(${.08+out(f)*.95})`);
  set(sparks,sp?Math.min(1,sp*8)*(1-part(sp,.45,1)):0,`rotate(${sp*-10}deg) scale(${.1+out(sp)*1.1})`);
  set(leafL,1-part(p,.34,.52),`translate3d(calc(${(-far-(small?0:.16)-lf*.5)*100}% + ${px*34}px),${py*18}px,0) rotate(${lf*-14-charge}deg) scale(${1+lf*.7})`);
  set(leafR,1-part(p,.34,.52),`translate3d(calc(${(far+lf*.5)*100}% + ${px*34}px),${py*18}px,0) rotate(${lf*14+charge}deg) scale(${1+lf*.7})`);
  const kick=Math.sin(part(p,.14,.26)*Math.PI)*.04;
  zero.style.transform=`translate3d(${px*-9}px,${py*-6}px,0) scale(${1+charge*.02+kick+smooth(part(p,.2,.8))*.35})`;zero.style.opacity=1-end;
  const go=smooth(part(p,.12,.34));words.style.opacity=1-go;words.style.transform=`translate3d(${small?0:-go*160}px,${small?go*80:0}px,0)`;words.style.visibility=go===1?'hidden':'';
  const s=smooth(part(p,.68,.88));after.style.opacity=s;after.style.transform=`scale(${.86+s*.14})`};
const target=()=>calm?0:clamp(scrollY/Math.max(1,stage.parentElement.offsetHeight-H));
const tick=()=>{const step=(a,b,f)=>Math.abs(b-a)<.0005?b:a+(b-a)*f;pos=step(pos,aim,.16);px=step(px,tx,.08);py=step(py,ty,.08);draw(pos);
  if(pos!==aim||px!==tx||py!==ty)requestAnimationFrame(tick);else running=false};
const wake=()=>{if(!running){running=true;requestAnimationFrame(tick)}};
addEventListener('scroll',()=>{const n=target();if(n!==aim){aim=n;wake()}},{passive:true});
if(!calm)stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX/W-.5;ty=(e.clientY-64)/H-.5;wake()});
chips.onload=()=>draw(pos);
const hero=()=>{setup();pos=aim=target();draw(pos)};

// Heatmap demo: each level starts at a candle and ends where price touches it
const heat=$('heat'),read=$('read'),K=series(84,29,.01),[LO,HI]=range(K),lo=LO-7,hi=HI+7;
let s=97;const rnd=()=>(s=s*16807%2147483647)/2147483647;
const levels=[];K.forEach((x,i)=>{for(let j=0;j<2;j++){const p=x[3]+(rnd()<.5?-1:1)*(2.5+rnd()*9),q=rnd();
  let e=K.findIndex((y,n)=>n>i&&y[2]<=p&&y[1]>=p);if(p>lo&&p<hi)levels.push({i,p,q,short:p>x[3],e:e<0?K.length:e,open:e<0})}});
let mx=-1,my=-1,bass=0,D=1,asLevels=false;
const SIDE={true:['#f0dc3c','#ff9a1f','#ff5a5a'],false:['#2f8f3a','#6cf07a','#2f62ff']};
const radar=()=>{const g=heat.getContext('2d'),w=heat.width,h=heat.height,Y=v=>h-(v-lo)/(hi-lo)*h,cw=w/K.length;
  g.fillStyle='#000';g.fillRect(0,0,w,h);let near=null,nd=h*.05;
  for(const l of levels){const y=Y(l.p),a=.25+l.q*.5+bass*.5,t=(1.5+l.q*3.5+bass*4)*D;if(asLevels){if(l.q>.45){g.fillStyle=SIDE[l.short][Math.min(2,(l.q-.45)/.19|0)];g.globalAlpha=l.open?1:.5;g.fillRect(l.i*cw,y-D,(l.e-l.i)*cw,2*D);g.beginPath();g.arc(l.i*cw,y,(2+(l.q-.45)*6)*D,0,7);g.fill();g.globalAlpha=1}else continue}
    else{g.fillStyle=`rgba(${ramp(l.q)},${Math.min(a,1)})`;g.fillRect(l.i*cw,y-t/2,(l.e-l.i)*cw,t)}
    const dy=Math.abs(my-y);if(mx>=l.i*cw&&mx<=l.e*cw&&dy<nd){nd=dy;near=l}}
  drawCandles(g,K,w,Y,D);
  if(mx>=0){g.strokeStyle='#f0e8dc88';g.lineWidth=D;g.setLineDash([4*D,4*D]);g.beginPath();g.moveTo(mx,0);g.lineTo(mx,h);g.moveTo(0,my);g.lineTo(w,my);g.stroke();g.setLineDash([]);
    if(near){g.strokeStyle='#f0e8dc';g.lineWidth=2*D;g.strokeRect(near.i*cw,Y(near.p)-5*D,(near.e-near.i)*cw,10*D)}
    read.textContent=near?`${near.short?'Short':'Long'} level at ${near.p.toFixed(1)}, ${near.open?'still open':'already hit'}`:`Price ${(lo+(1-my/h)*(hi-lo)).toFixed(1)}, no level here`}
  else read.textContent='Move across the chart to scan it'};
heat.addEventListener('pointermove',e=>{const r=heat.getBoundingClientRect();mx=(e.clientX-r.left)*D;my=(e.clientY-r.top)*D;radar()});
heat.addEventListener('pointerdown',e=>{const r=heat.getBoundingClientRect();mx=(e.clientX-r.left)*D;my=(e.clientY-r.top)*D;radar()});
heat.addEventListener('pointerleave',()=>{mx=my=-1;radar()});

const CAP=['Demo with made-up data. Brighter means more money would be closed there.','Demo with made-up data. Yellow to red: shorts above price. Green to blue: longs below it. A faded line was already hit.'];
const modes=[...$('mode').children],setMode=i=>{asLevels=!!i;modes.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));$('modecap').textContent=CAP[i];if(heat.width>300)radar()};
modes.forEach((b,i)=>b.onclick=()=>setMode(i));

// SK sequence: B depth decides the entry zone, same limits as in the app
const skc=$('skc'),depth=$('depth');
const sk=()=>{const r=+depth.value,g=skc.getContext('2d'),q=fit(skc),w=skc.width,h=skc.height,Y=v=>h*.9-v/2.75*h*.83,X=v=>v*w,B=1-r;
  const on=r>=.48&&r<=.92&&!(r>.7&&r<.74);
  const band=(a,b,x0,x1,col,txt,low)=>{g.fillStyle=col+'38';g.fillRect(X(x0),Y(a),X(x1-x0),Y(b)-Y(a));g.strokeStyle=col;g.lineWidth=q;g.strokeRect(X(x0),Y(a),X(x1-x0),Y(b)-Y(a));g.fillStyle=col;g.font=`600 ${13*q}px "Avenir Next","Segoe UI",sans-serif`;g.textAlign='left';g.fillText(txt,X(x0),low?Y(b)+16*q:Y(a)-6*q)};
  g.clearRect(0,0,w,h);band(.5,.333,.6,.97,UP,'Entry 0.5 to 0.667');band(.214,.118,.6,.97,DOWN,'Second 0.786 to 0.882',true);
  if(on)band(B+2,B+1.618,.6,.97,'#f0e8dc','Target 1.618 to 2.0');
  g.setLineDash([5*q,5*q]);g.strokeStyle='#f0e8dc55';g.lineWidth=q;g.beginPath();g.moveTo(X(.3),Y(1));g.lineTo(X(.97),Y(1));g.stroke();
  const P=[[.07,0],[.32,1],[.54,B]],line=(a,col,dash)=>{g.setLineDash(dash?[7*q,6*q]:[]);g.strokeStyle=col;g.lineWidth=3*q;g.lineJoin='round';g.beginPath();a.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](X(x),Y(y)));g.stroke();g.setLineDash([])};
  line(P,on?'#e2b468':'#8d8374');if(on)line([P[2],[.8,B+1.809]],'#e2b468',true);
  g.textAlign='center';g.font=`700 ${19*q}px Futura,"Century Gothic",sans-serif`;g.fillStyle='#f0e8dc';[['0',0,22],['A',1,-12],['B',2,24]].forEach(([t,i,o])=>g.fillText(t,X(P[i][0]),Y(P[i][1])+o*q));
  $('skmsg').textContent=`B at ${r.toFixed(2)}. `+(r<.48?'Too shallow. The app sees no entry zone here.':r<=.7?'In the normal entry zone.':r<.74?'Between the two zones. The app tells you so.':r<=.92?'In the second zone, for wild markets.':'Almost back at the start. The app calls this a risky liquidity zone.')};
depth.addEventListener('input',sk);

// Exploded view: the chart comes apart into seven plates while you scroll
const lab=$('layers').firstElementChild,pile=lab.querySelector('.pile'),tags=[...lab.querySelectorAll('li')],TW=1040,TH=660;
const plates=tags.map((_,i)=>{const e=document.createElement('div'),c=document.createElement('canvas');e.style.zIndex=7-i;e.className='plate'+(i<2?' glass':i===6?' case':'');c.width=TW;c.height=TH;e.append(c,...[0,1].map(()=>document.createElement('i')));pile.append(e);return e});
{const G=plates.map(e=>e.firstChild.getContext('2d')),Y=v=>TH-(v-lo)/(hi-lo)*TH,cw=TW/K.length,font=(g,s,c,w=600)=>{g.font=`${w} ${s}px "Avenir Next","Segoe UI",sans-serif`;g.fillStyle=c};
  // 1 SK sequence
  {const g=G[0],P=[[90,560],[360,300],[560,450],[930,90]];g.fillStyle='#f0e8dc30';g.strokeStyle='#f0e8dc';g.lineWidth=3;g.fillRect(800,50,210,90);g.strokeRect(800,50,210,90);g.fillStyle='#e2b46840';g.fillRect(480,425,210,48);
    g.strokeStyle='#f3c878';g.lineWidth=9;g.lineJoin='round';g.beginPath();P.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke();g.textAlign='center';font(g,54,'#f0e8dc',700);['0','A','B'].forEach((t,i)=>g.fillText(t,P[i][0]+(i?0:-48),P[i][1]+[10,-26,66][i]))}
  // 2 price
  drawCandles(G[1],K,TW,Y,2);
  // 3 heatmap
  {const g=G[2];g.fillStyle='#000';g.fillRect(0,0,TW,TH);for(const l of levels){g.fillStyle=`rgba(${ramp(l.q)},${.3+l.q*.6})`;const t=4+l.q*13;g.fillRect(l.i*cw,Y(l.p)-t/2,(l.e-l.i)*cw,t)}}
  // 4 levels
  {const g=G[3];g.fillStyle='#07070a';g.fillRect(0,0,TW,TH);for(const l of levels){if(l.q<.5)continue;g.fillStyle=SIDE[l.short][Math.min(2,(l.q-.5)/.17|0)];g.fillRect(l.i*cw,Y(l.p)-2.5,(l.e-l.i)*cw,5);g.beginPath();g.arc(l.i*cw,Y(l.p),6+(l.q-.5)*14,0,7);g.fill()}}
  // 5 order flow: open interest, CVD, funding
  {const g=G[4];g.fillStyle='#120d08';g.fillRect(0,0,TW,TH);const a=series(90,17,.05),b=series(90,53,-.02),pane=(k,y0,h,col)=>{const [m,n]=range(k),f=v=>y0+h-(v-m)/(n-m)*h;g.beginPath();k.forEach((x,i)=>g.lineTo(i/(k.length-1)*TW,f(x[3])));g.strokeStyle=col;g.lineWidth=6;g.stroke();g.lineTo(TW,y0+h);g.lineTo(0,y0+h);g.fillStyle=col+'35';g.fill()};
    pane(a,60,160,UP);pane(b,285,150,DOWN);a.forEach((x,i)=>{const v=Math.sin(i/9)*45+(x[3]-x[0])*14;g.fillStyle=v>0?UP:DOWN;g.fillRect(i/90*TW+2,570-Math.max(v,0),8,Math.abs(v))});
    ['Open interest','CVD','Funding'].forEach((t,i)=>{font(g,30,'#f0e8dc');g.fillText(t,24,[44,272,500][i])})}
  // 6 AI chat and notes
  {const g=G[5];g.fillStyle='#14101f';g.fillRect(0,0,TW,TH);const box=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,26);g.fill()};
    box(300,50,330,90,'#e2b468');font(g,42,'#17110a');g.fillText('/orderflow',345,109);box(40,175,520,200,'#2b2340');box(40,410,400,180,'#2b2340');g.fillStyle='#b3a8d8';[[75,220,420],[75,262,370],[75,304,440],[75,455,320],[75,497,270]].forEach(([x,y,w])=>g.fillRect(x,y,w,14));
    const N=[[830,320],[720,190],[930,170],[980,330],[900,480],[730,470],[660,330],[830,90]];g.strokeStyle='#8b76ee';g.lineWidth=4;N.slice(1).forEach(([x,y])=>{g.beginPath();g.moveTo(...N[0]);g.lineTo(x,y);g.stroke()});N.forEach(([x,y],i)=>{g.fillStyle=i?'#8b76ee':'#e2b468';g.beginPath();g.arc(x,y,i?17:34,0,7);g.fill()})}
  // 7 keyboard
  {const g=G[6];g.fillStyle='#1b1438';g.fillRect(0,0,TW,TH);const key=(x,y,w,t,c,f)=>{g.fillStyle='#0c0820';g.beginPath();g.roundRect(x,y+8,w,104,14);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,102,14);g.fill();g.textAlign='center';font(g,44,f,700);g.fillText(t,x+w/2,y+66)};
    ['qwertyuiop','asdfghjkl','zxcvbnm'].forEach((r,j)=>[...r].forEach((t,i)=>{const on='hjkl'.includes(t);key(28+j*46+i*99,60+j*130,88,t,on?'#8b76ee':'#3a2f6b',on?'#0c0820':'#d8cdf8')}));key(250,460,540,'Space','#e2b468','#17110a')}
}
let lpos=0,laim=0,lrun=false,LS=0,step=0,ly=0,thin=false;
const labSize=()=>{const r=lab.getBoundingClientRect();thin=innerWidth<=860;LS=thin?Math.min(r.width*.72,r.height*.5):Math.min(r.width*.35,r.height*.56);step=(r.height*(thin?.8:.95)-LS*.55-(thin?130:120))/6;
  const set=(k,v)=>lab.style.setProperty(k,v+'px'),lx=thin?r.width/2:r.width*.37;ly=r.height*(thin?.48:.54);set('--pw',LS);set('--ph',LS*TH/TW);set('--lx',lx);set('--ly',ly);set('--tx',Math.min(lx+LS*.86,r.width-300));set('--lw',LS*.13);
  // Slanted view from above as plain 2D matrices: top face, front edge, left edge
  const A=-Math.PI/5,a=Math.cos(A),b=Math.sin(A)/2,c=-Math.sin(A),e=Math.cos(A)/2,PH=LS*TH/TW,at=(x,y)=>[a*x+c*y,b*x+e*y].join(',');
  plates.forEach((p,i)=>{const m=i===6?1.06:1,w=LS/2*m,h=PH/2*m,t=i===6?LS*.07:LS*.016,[f,u,v]=p.children;f.style.transform=`matrix(${a*m},${b*m},${c*m},${e*m},${at(-w,-h)})`;
    u.style.cssText=`width:${2*w}px;height:${t}px;transform:matrix(${a},${b},0,1,${at(-w,h)})`;v.style.cssText=`width:${2*h}px;height:${t}px;transform:matrix(${c},${e},0,1,${at(-w,-h)})`})};
const labDraw=p=>{const o=smooth(part(p,.06,.32)),n=part(p,.36,.93),act=p<.36?-1:n>=1?(thin?6:-1):n*7|0;
  plates.forEach((e,i)=>{const y=(i-3)*(LS*.018+(step-LS*.018)*o),on=i===act;e.style.transform=`translate3d(${on?-LS*.07:0}px,${y}px,0)`;e.style.opacity=act<0||on?1:.28;
    const t=tags[i];t.style.top=ly+y-14+'px';t.style.opacity=thin?+on:part(o,.8+i*.015,.9+i*.015)*(act<0||on?1:.45);t.style.visibility=t.style.opacity>0?'':'hidden';t.classList.toggle('on',on)})};
const labAim=()=>{const s=lab.parentElement;return calm?1:clamp((64-s.getBoundingClientRect().top)/Math.max(1,s.offsetHeight-lab.offsetHeight))};
const labTick=()=>{lpos=Math.abs(laim-lpos)<.0004?laim:lpos+(laim-lpos)*.16;labDraw(lpos);if(lpos!==laim)requestAnimationFrame(labTick);else lrun=false};
addEventListener('scroll',()=>{laim=labAim();if(laim!==lpos&&!lrun){lrun=true;requestAnimationFrame(labTick)}},{passive:true});
const layers=()=>{labSize();lpos=laim=labAim();labDraw(lpos)};

// Music
const aud=$('aud'),play=$('play'),viz=$('viz');let ctx,an,data;
const bars=()=>{const g=viz.getContext('2d'),w=viz.width,h=viz.height,n=48,b=w/n;g.clearRect(0,0,w,h);
  for(let j=0;j<n;j++){const v=an&&!aud.paused?data[Math.floor(j*data.length/n*.8)]/255:.1+.08*Math.sin(j/2.5);g.fillStyle=j%2?UP:DOWN;g.fillRect(j*b+b*.15,h-Math.max(3,v*h),b*.7,Math.max(3,v*h))}};
const loop=()=>{if(aud.paused){bass=0;bars();radar();return}
  if(an){an.getByteFrequencyData(data);let t=0;for(let i=0;i<6;i++)t+=data[i];bass=calm?0:bass*.8+t/6/255*.2}bars();radar();requestAnimationFrame(loop)};
const toggle=()=>{if(!aud.paused)return aud.pause();
  if(!ctx)try{ctx=new(window.AudioContext||window.webkitAudioContext)();const src=ctx.createMediaElementSource(aud);an=ctx.createAnalyser();an.fftSize=256;src.connect(an);an.connect(ctx.destination);data=new Uint8Array(an.frequencyBinCount)}catch{ctx=null}
  ctx?.resume();aud.play().catch(()=>{})};
play.addEventListener('click',toggle);
aud.addEventListener('play',()=>{play.textContent='Pause';requestAnimationFrame(loop)});aud.addEventListener('pause',()=>{play.textContent='Play'});
aud.volume=.7;$('vol').addEventListener('input',e=>{aud.volume=+e.target.value});

const size=()=>{hero();D=fit(heat);setMode(+asLevels);sk();layers();fit(viz);bars()};size();
let lastW=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lastW){lastW=innerWidth;size()}});

// Agent commands, as they exist in the app
const CMDS=[['/heatmap','Reads the estimated liquidation zones above and below price and tells you where they cluster.'],
['/liquidation','Reads the liquidations that really happened: longs against shorts, the biggest spikes, flush or squeeze.'],
['/orderflow','Combines price, open interest, CVD and funding into one reading of the current move.'],
['/wave','Reads the Monkey Wave on six timeframes at once, from the week down to the hour, using closed candles only. You get both scenarios.'],
['/whales','Compares how top traders are positioned with everyone else.'],
['/sq','Looks for a bullish SK sequence and draws it on your chart. If it is not active yet, the first words are "no trade".'],
['/watch','Suggests nearby price zones and watches the one you agree to.']];
const box=$('cmds'),pick=i=>{[...box.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));$('answer').textContent=CMDS[i][1]};
CMDS.forEach(([c],i)=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>pick(i);box.append(b)});pick(0);

// Leader menu and keyboard
const go=id=>$(id).scrollIntoView({behavior:calm?'auto':'smooth'});
const MENU={l:['Seven layers',()=>go('layers')],h:['Liquidation heatmap',()=>go('heatmap')],o:['Order flow',()=>go('orderflow')],a:['AI agent',()=>go('agent')],s:['SK system',()=>go('sk')],t:['Trailer',()=>go('trailer')],m:['Music on or off',toggle],i:["I'm in",()=>go('interest')],g:['Back to top',()=>go('top')]};
const VIM={j:['Scroll down',()=>scrollBy({top:240,behavior:calm?'auto':'smooth'})],k:['Scroll up',()=>scrollBy({top:-240,behavior:calm?'auto':'smooth'})],g:['Back to top',()=>go('top')]};
const leader=$('leader'),board=$('board'),HINT='Lit keys do something on this page.';
Object.entries(MENU).forEach(([k,[t]])=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<kbd>${k}</kbd>${t}`;b.onclick=()=>press(k);leader.append(b)});
const open=v=>{leader.hidden=!v;paint()};
const note=document.createElement('p');
['qwertyuiop','asdfghjkl','zxcvbnm'].forEach(r=>{const d=document.createElement('div');[...r].forEach(k=>{const b=document.createElement('button');b.type='button';b.textContent=k;b.dataset.k=k;b.onclick=()=>press(k);d.append(b)});board.append(d)});
{const d=document.createElement('div'),b=document.createElement('button');b.type='button';b.className='space';b.dataset.k=' ';b.textContent='Space';b.onclick=()=>press(' ');d.append(b);board.append(d,note)}
function paint(){const set=leader.hidden?VIM:MENU;board.querySelectorAll('button:not(.space)').forEach(b=>b.classList.toggle('on',b.dataset.k in set));note.textContent=leader.hidden?HINT:'Now press a lit key. Esc closes the menu.'}
function press(k){const b=board.querySelector(`[data-k="${k}"]`);if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),140)}
  if(k===' ')return open(leader.hidden);const a=(leader.hidden?VIM:MENU)[k];if(!leader.hidden)open(false);if(a)a[1]()}
paint();
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='Escape')return open(false);
  const el=e.target;if((/INPUT|TEXTAREA|SELECT/.test(el.tagName)&&el.type!=='range')||(e.key===' '&&el.closest?.('a,button,summary')))return;
  const k=e.key.toLowerCase();if(k===' '||k==='?'){e.preventDefault();press(' ')}else if(/^[a-z]$/.test(k))press(k)});
addEventListener('pointerdown',e=>{if(!leader.hidden&&!leader.contains(e.target)&&!board.contains(e.target))open(false)});

// Trailer loads from YouTube only on click
$('ytbtn').addEventListener('click',()=>{aud.pause();$('yt').innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/h1ILLfQ7GYk?autoplay=1&rel=0" title="Monkey Trader trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'});

// Interest: one anonymous click, counted in Google Forms, once per browser. Local previews never send.
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSeMh-h-YcpVrfB2KpfMY4_z_z3Vb7WqQvVvj7GXDESOvECrhg/formResponse',FIELD='entry.56931788';
const inbtn=$('inbtn'),inmsg=$('inmsg'),local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const done=()=>{inbtn.disabled=true;inmsg.textContent='You are in. Welcome to the jungle.'};
try{if(localStorage.getItem('mt_in'))done()}catch{}
inbtn.addEventListener('click',()=>{if(local){inmsg.textContent='Preview only: this click was not counted.';return}
  inbtn.disabled=true;inmsg.textContent='Sending…';
  fetch(FORM,{method:'POST',mode:'no-cors',body:new URLSearchParams({[FIELD]:'in'})}).then(()=>{try{localStorage.setItem('mt_in','1')}catch{}done()},()=>{inbtn.disabled=false;inmsg.textContent='That did not work. Please try again.'})});
}
