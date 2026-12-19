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

// Hero: candle strip in front of Zero
const strip=$('strip');
const hero=()=>{const d=fit(strip),g=strip.getContext('2d'),w=strip.width,h=strip.height,k=series(Math.max(30,Math.round(w/d/15)),11,.05),[lo,hi]=range(k);
  const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#0a090700');f.addColorStop(1,'#0a0907');g.fillStyle=f;g.fillRect(0,0,w,h);
  drawCandles(g,k,w,v=>h*.95-(v-lo)/(hi-lo)*h*.85,d)};

// Radar: each level starts at a candle and ends where price touches it
const heat=$('heat'),read=$('read'),K=series(84,29,.01),[LO,HI]=range(K),lo=LO-7,hi=HI+7;
let s=97;const rnd=()=>(s=s*16807%2147483647)/2147483647;
const levels=[];K.forEach((x,i)=>{for(let j=0;j<2;j++){const p=x[3]+(rnd()<.5?-1:1)*(2.5+rnd()*9),q=rnd();
  let e=K.findIndex((y,n)=>n>i&&y[2]<=p&&y[1]>=p);if(p>lo&&p<hi)levels.push({i,p,q,e:e<0?K.length:e,open:e<0})}});
const ramp=q=>q<.45?[150,32,20]:q<.75?[226,104,30]:q<.92?[247,192,84]:[255,246,222];
let mx=-1,my=-1,bass=0,D=1;
const radar=()=>{const g=heat.getContext('2d'),w=heat.width,h=heat.height,Y=v=>h-(v-lo)/(hi-lo)*h,cw=w/K.length;
  g.fillStyle='#000';g.fillRect(0,0,w,h);let near=null,nd=h*.05;
  for(const l of levels){const y=Y(l.p),a=.25+l.q*.5+bass*.5,t=(1.5+l.q*3.5+bass*4)*D;g.fillStyle=`rgba(${ramp(l.q)},${Math.min(a,1)})`;g.fillRect(l.i*cw,y-t/2,(l.e-l.i)*cw,t);
    const dy=Math.abs(my-y);if(mx>=l.i*cw&&mx<=l.e*cw&&dy<nd){nd=dy;near=l}}
  drawCandles(g,K,w,Y,D);
  if(mx>=0){g.strokeStyle='#f0e8dc88';g.lineWidth=D;g.setLineDash([4*D,4*D]);g.beginPath();g.moveTo(mx,0);g.lineTo(mx,h);g.moveTo(0,my);g.lineTo(w,my);g.stroke();g.setLineDash([]);
    if(near){g.strokeStyle='#f0e8dc';g.lineWidth=2*D;g.strokeRect(near.i*cw,Y(near.p)-5*D,(near.e-near.i)*cw,10*D)}
    read.textContent=near?`Level at ${near.p.toFixed(1)}, ${near.open?'still open':'already hit'}`:`Price ${(lo+(1-my/h)*(hi-lo)).toFixed(1)}, no level here`}
  else read.textContent='Move across the chart to scan it'};
heat.addEventListener('pointermove',e=>{const r=heat.getBoundingClientRect();mx=(e.clientX-r.left)*D;my=(e.clientY-r.top)*D;radar()});
heat.addEventListener('pointerdown',e=>{const r=heat.getBoundingClientRect();mx=(e.clientX-r.left)*D;my=(e.clientY-r.top)*D;radar()});
heat.addEventListener('pointerleave',()=>{mx=my=-1;radar()});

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

const size=()=>{hero();D=fit(heat);radar();fit(viz);bars()};size();
let lastW=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lastW){lastW=innerWidth;size()}});
if(!calm){const z=document.querySelector('.zero');addEventListener('scroll',()=>{if(scrollY<1000)z.style.transform=`translateY(${scrollY*z.dataset.speed}px)`},{passive:true})}

// Agent commands, as they exist in the app
const CMDS=[['/liquidation','Reads the estimated liquidation levels around price and tells you where they cluster.'],
['/orderflow','Combines price, open interest, CVD and funding into one reading of the current move.'],
['/wave','Reads the Monkey Wave on six timeframes at once, from the week down to the hour, using closed candles only. You get both scenarios.'],
['/whales','Compares how top traders are positioned with everyone else.'],
['/sq','Looks for a bullish SK sequence and draws it on your chart. If it is not active yet, the first words are "no trade".'],
['/watch','Suggests nearby price zones and watches the one you agree to.']];
const box=document.querySelector('.cmds'),pick=i=>{[...box.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));$('answer').textContent=CMDS[i][1]};
CMDS.forEach(([c],i)=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>pick(i);box.append(b)});pick(0);

// Leader menu and keyboard
const go=id=>$(id).scrollIntoView({behavior:calm?'auto':'smooth'});
const MENU={b:['Banana Radar',()=>go('radar')],f:['Jungle Flow',()=>go('flow')],a:['AI agent',()=>go('agent')],t:['Trailer',()=>go('trailer')],m:['Music on or off',toggle],i:["I'm in",()=>go('interest')],g:['Back to top',()=>go('top')]};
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
  const el=e.target;if(/INPUT|TEXTAREA|SELECT/.test(el.tagName)||(e.key===' '&&el.closest?.('a,button,summary')))return;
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
