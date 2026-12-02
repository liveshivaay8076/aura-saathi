// Shizuka v8.9 · Reference video jaisa HUD: bada clock+date, status pills, world map, activity graph, memory bars, modules toggles
(function(){
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const g=(fn,d)=>{try{return fn()}catch(_){return d}};
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function el(tag,attrs,html){const e=document.createElement(tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e}

function build(){
  const app=$('app');if(!app||$('mxClock'))return;
  // 1) header: beech mein bada clock + date, right mein status pills
  const top=app.querySelector('.top');
  if(top){
    const c=el('div',{id:'mxCenter'},'<b id="mxClock">--:--:--</b><span id="mxDate"></span>');
    const tb=top.querySelector('.tbtns');top.insertBefore(c,tb);
    const pills=el('div',{id:'mxPills'},'<span class="mxP" id="mxPL"><i></i><em>STANDBY</em></span><span class="mxP" id="mxPA"><i></i><em>AI READY</em></span><span class="mxP" id="mxPN"><i></i><em>ONLINE</em></span>');
    tb.insertBefore(pills,tb.firstChild);
  }
  // 2) orb ke peeche world map + mini card
  const stage=document.querySelector('#pCall .stage');
  if(stage){
    stage.insertBefore(el('div',{class:'mxMap'}),stage.firstChild);
    stage.appendChild(el('div',{id:'mxMini'},'<div class="mh">SESSION</div><b id="mxSess">00:00</b><div class="mr"><span>LINK</span><em id="mxLink">STANDBY</em></div><div class="mr"><span>MODE</span><em id="mxMode">VOICE</em></div>'));
  }
  // 3) left panel: activity graph + memory bars
  const L=$('hudL');
  if(L){
    const card=el('div',{id:'mxCard'},'<div class="ct"><div class="av">S</div><div><b id="mxCS">SHIZUKA ONLINE</b><small id="mxCS2">Tumhari AI saathi</small></div></div><div class="mh">MODE</div><div id="mxTabs"><button data-m="voice" class="on">VOICE</button><button data-m="chat">CHAT</button><button data-m="vision">VISION</button></div>');
    L.insertBefore(card,L.firstChild);
    card.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;const m=b.dataset.m;
      if(m==='voice'){if(!g(()=>callOn,false)){const h=$('hexBtn');h&&h.click()}}
      else if(m==='chat'){const i=$('inp');i&&i.focus()}
      else if(m==='vision'){const e2=$('eyeBtn');e2&&e2.click()}});
    const stat=[...L.querySelectorAll('.lh')].find(x=>x.textContent.trim()==='STATUS');
    const blk=el('div',{id:'mxLeft'},
      '<div class="lh">MEMORY CORE</div>'+
      '<div class="mxBar"><div class="mxBl"><span>BOND</span><b id="mxBondT">0%</b></div><div class="mxTr"><i id="mxBond"></i></div></div>'+
      '<div class="mxBar"><div class="mxBl"><span>YAADEIN</span><b id="mxMemT">0</b></div><div class="mxTr"><i id="mxMem"></i></div></div>'+
      '<div class="lh">ACTIVITY</div>'+
      '<div class="mxGr"><div class="mxBl"><span>MIC</span><b id="mxMicT">OFF</b></div><canvas id="mxGMic" width="240" height="38"></canvas></div>'+
      '<div class="mxGr"><div class="mxBl"><span>AWAAZ</span><b id="mxVoT">OFF</b></div><canvas id="mxGVo" width="240" height="38"></canvas></div>');
    if(stat)L.insertBefore(blk,stat);else L.appendChild(blk);
  }
  // 4) right panel (computer): modules toggles chat ke upar
  const pc=$('pChat');
  if(pc){
    const m=el('div',{id:'mxMods'},'<div class="lh">MODULES</div>'+
      row('wake','🎙️','WAKE WORD','"Shizuka" bolo')+row('spk','🔊','SPEAKER','awaaz bahar')+row('cam','👁','CAMERA','dekh sakti hai')+row('ntf','🔔','NOTIFICATIONS','reminders')+
      '<div class="lh mxChatH">BAATCHEET</div>');
    pc.insertBefore(m,pc.firstChild);
    m.addEventListener('click',e=>{const r=e.target.closest('.mxRow');if(!r)return;toggle(r.dataset.k)});
  }
  document.body.classList.add('mx');
}
function row(k,ic,n,s){return '<div class="mxRow" data-k="'+k+'"><span class="ic">'+ic+'</span><div class="tx"><b>'+n+'</b><small>'+s+'</small></div><span class="sw"><i></i></span></div>'}
function wakeOff(){return localStorage.getItem('aura2_wakeOff')==='1'}
async function toggle(k){
  if(k==='wake'){
    const off=!wakeOff();localStorage.setItem('aura2_wakeOff',off?'1':'0');
    try{off?window.shizukaWake.stop():window.shizukaWake.start()}catch(_){}
  }else if(k==='spk'){const b=$('bSpk');b&&b.click()}
  else if(k==='cam'){const b=$('eyeBtn');b&&b.click()}
  else if(k==='ntf'){try{if('Notification' in window&&Notification.permission==='default')await Notification.requestPermission()}catch(_){}}
  paint();
}
function setSw(k,on,dis){const r=document.querySelector('.mxRow[data-k="'+k+'"]');if(!r)return;r.classList.toggle('on',!!on);r.classList.toggle('dis',!!dis)}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function camOn(){const v=$('eyeV');return !!(v&&v.srcObject&&v.srcObject.getTracks().some(t=>t.readyState==='live'))}
function paint(){
  setSw('wake',!wakeOff()&&!!SR&&!isIOS,!SR||isIOS);
  setSw('spk',g(()=>speakerOn,true));
  setSw('cam',camOn());
  setSw('ntf',('Notification' in window)&&Notification.permission==='granted',!('Notification' in window)||Notification.permission==='denied');
}
// graphs
const H={mic:[],vo:[]};const N=60;let sm={u:0,a:0};
function spark(id,arr,col){const c=$(id);if(!c||!c.offsetParent)return;const x=c.getContext('2d'),w=c.width,h=c.height;x.clearRect(0,0,w,h);
  x.strokeStyle='rgba(255,45,85,.15)';x.lineWidth=1;for(let i=0;i<w;i+=20){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}
  x.beginPath();arr.forEach((v,i)=>{const px=i/(N-1)*w,py=h-2-v*(h-4);i?x.lineTo(px,py):x.moveTo(px,py)});
  x.strokeStyle=col;x.lineWidth=1.6;x.shadowColor=col;x.shadowBlur=6;x.stroke();x.shadowBlur=0;
  x.lineTo(w,h);x.lineTo(0,h);x.closePath();const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,col.replace(')',',.35)').replace('rgb','rgba'));gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fill()}
function T(id,v){const e=$(id);if(e&&e.textContent!==v)e.textContent=v}
let t0=0,lastP=0;
function tick(){
  const on=g(()=>callOn,false),ready=g(()=>liveReady,false);
  const now=new Date();
  T('mxClock',pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds()));
  T('mxDate',DAYS[now.getDay()]+', '+now.getDate()+' '+MON[now.getMonth()]+' '+now.getFullYear());
  const u=Math.min(1,g(()=>lvU,0)*3),a=Math.min(1,g(()=>lvA,0)*3);sm.u+=(u-sm.u)*.4;sm.a+=(a-sm.a)*.4;
  H.mic.push(on?sm.u:0);H.vo.push(on?sm.a:0);if(H.mic.length>N){H.mic.shift();H.vo.shift()}
  spark('mxGMic',H.mic,'rgb(255,45,85)');spark('mxGVo',H.vo,'rgb(255,181,71)');
  T('mxMicT',on?Math.round(sm.u*100)+'%':'OFF');T('mxVoT',on?Math.round(sm.a*100)+'%':'OFF');
  const speaking=on&&sm.a>.08,listen=on&&!speaking;
  const pl=$('mxPL');if(pl){pl.className='mxP '+(speaking?'hot':listen?'live':'');pl.querySelector('em').textContent=speaking?'SPEAKING':listen?'LISTENING':(document.body.classList.contains('wakeOn')?'WAKE ON':'STANDBY')}
  const pa=$('mxPA');if(pa){pa.className='mxP '+(on&&ready?'live':'');pa.querySelector('em').textContent=on?(ready?'AI LIVE':'CONNECTING'):'AI READY'}
  const pn=$('mxPN');if(pn){pn.className='mxP '+(navigator.onLine?'live':'hot');pn.querySelector('em').textContent=navigator.onLine?'ONLINE':'OFFLINE'}
  if(on&&!t0)t0=Date.now();if(!on)t0=0;const s=on?Math.floor((Date.now()-t0)/1000):0;
  T('mxSess',pad(Math.floor(s/60))+':'+pad(s%60));T('mxLink',on?(ready?'LIVE':'JUD RAHI'):'STANDBY');
  T('mxMode',camOn()?'VISION':'VOICE');
  const md=camOn()?'vision':(on?'voice':(document.activeElement&&document.activeElement.id==='inp'?'chat':'voice'));
  document.querySelectorAll('#mxTabs button').forEach(b=>b.classList.toggle('on',b.dataset.m===md));
  T('mxCS',on?(ready?'SHIZUKA LIVE':'JUD RAHI HAI'):'SHIZUKA ONLINE');T('mxCS2',speaking?'bol rahi hai...':on?'sun rahi hai...':'Tumhari AI saathi');
  const bond=Math.round(g(()=>E.bond,0)||0),mem=(g(()=>MEM,[])||[]).length;
  const b=$('mxBond');if(b)b.style.width=Math.max(2,Math.min(100,bond))+'%';T('mxBondT',bond+'%');
  const m=$('mxMem');if(m)m.style.width=Math.max(2,Math.min(100,mem))+'%';T('mxMemT',String(mem));
  if(Date.now()-lastP>700){lastP=Date.now();paint()}
}
function start(){build();setInterval(tick,80);tick()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

// ---- v9.0: har screen ke hisaab se auto-fit (computer/laptop/ultrawide)
(function(){
  const BW=1440,BH=860;
  function fit(){const w=innerWidth,h=innerHeight;let z=1;
    if(w>=980){z=Math.min(w/BW,h/BH);z=Math.max(.72,Math.min(2.4,z));}
    document.documentElement.style.setProperty('--fz',z.toFixed(3));}
  addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,300));fit();
})();
