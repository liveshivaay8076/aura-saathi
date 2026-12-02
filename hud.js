// Shizuka v8.7 · Crimson Core HUD: gauges, ghadi, system info (sab asli data se)
(function(){
const $=id=>document.getElementById(id);
const G=(k,val,txt)=>document.querySelectorAll('[data-g="'+k+'"]').forEach(g=>{const f=g.querySelector('.fg');if(f)f.style.strokeDashoffset=String(100-Math.max(0,Math.min(100,val)));const b=g.querySelector('b');if(b&&b.textContent!==txt)b.textContent=txt});
const T=(id,v)=>{const e=$(id);if(e&&e.textContent!==v)e.textContent=v};
let bat=null;try{navigator.getBattery&&navigator.getBattery().then(b=>{bat=b})}catch(_){}
let callT0=0,sm={mic:0,voice:0};
const pad=n=>String(n).padStart(2,'0');
function tick(){
  let on=false,ready=false;try{on=callOn;ready=liveReady}catch(_){}
  if(on&&!callT0)callT0=Date.now();if(!on)callT0=0;
  const now=new Date();T('hudClock',pad(now.getHours())+':'+pad(now.getMinutes()));
  let bond=0,mood='calm',mv=0,talks=0,streak=0,mem=0;
  try{bond=E.bond||0}catch(_){}
  try{const s=emoState();mood=s.emo;mv=s.v}catch(_){}
  try{talks=STATS.talks||0;streak=STATS.streak||0}catch(_){}
  try{mem=(MEM||[]).length}catch(_){}
  let a=0,u=0;try{a=lvA;u=lvU}catch(_){}
  sm.mic+=(Math.min(1,u*3)-sm.mic)*.3;sm.voice+=(Math.min(1,a*3)-sm.voice)*.3;
  let moodHi=mood;try{moodHi=((EMO[mood]||{}).hi||mood)}catch(_){}
  G('bond',bond,Math.round(bond)+'%');
  G('mood',mood==='calm'?35:Math.max(25,mv*100),String(moodHi).replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,7)||'calm');
  G('mic',sm.mic*100,on?Math.round(sm.mic*100)+'%':'off');
  G('voice',sm.voice*100,on?Math.round(sm.voice*100)+'%':'off');
  const el=on?Math.floor((Date.now()-callT0)/1000):0;
  T('sxCall',on?pad(Math.floor(el/60))+':'+pad(el%60):'--:--');
  try{T('hudVer',APP_VER)}catch(_){}
  T('sxNet',navigator.onLine?'ONLINE':'OFFLINE');
  T('sxBat',bat?Math.round(bat.level*100)+'%'+(bat.charging?' ⚡':''):'—');
  T('sxTalk',String(talks));T('sxStreak',streak+' din');T('sxMem',String(mem));
  T('sxLink',on?(ready?'LIVE':'JUD RAHI'):'STANDBY');
  document.body.classList.toggle('hudOn',on);
}
setInterval(tick,120);tick();
})();
