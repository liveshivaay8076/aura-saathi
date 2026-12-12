// Shizuka v9.6 · Awaaz se ON/OFF + 'bachao' bolne pe SOS + ek baar mein saari permission
(function(){
const $=id=>document.getElementById(id);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const WAKE=/(shi?[sz]h?u+ka|shiz|sizuka|shijuka|शि?ज़?ु?का|सि?ज़?ुका|शिजुका|शिज़ुका|सिजुका|सिज़ुका|शीजुका|जुका|jaago|jago|जागो|जाग जाओ|उठो)/i;
let rec=null,want=false,busy=false,lastStart=0;
function callIsOn(){try{return callOn}catch(_){return false}}
function hasProfile(){try{return !!P}catch(_){return false}}
function wake(){if(callIsOn()||!hasProfile())return;stopWake();
  try{if(typeof showPage==='function')showPage('pCall')}catch(_){}
  const b=$('hexBtn');if(b)b.click()}
function startWake(){
  if(!SR||isIOS||localStorage.getItem('aura2_wakeOff')==='1'||busy||callIsOn()||!hasProfile()||document.hidden)return;
  if(Date.now()-lastStart<1500){setTimeout(startWake,1600);return}
  lastStart=Date.now();
  try{rec=new SR();rec.lang='hi-IN';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=3;
    rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){for(let k=0;k<e.results[i].length;k++){const tx=e.results[i][k].transcript||'';if(window.RAKSHA_HELP&&window.RAKSHA_HELP.test(tx)&&typeof window.rakshaOpen==='function'){if(!(window.RAKSHA&&window.RAKSHA.on))window.rakshaOpen('voice');return}if(WAKE.test(tx)){wake();return}}}};
    rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){want=false;document.body.classList.remove('wakeOn')}};
    rec.onend=()=>{busy=false;rec=null;if(want&&!callIsOn())setTimeout(startWake,400)};
    rec.start();busy=true;document.body.classList.add('wakeOn')}catch(e){busy=false}}
function stopWake(){want=false;document.body.classList.remove('wakeOn');try{rec&&rec.abort()}catch(_){}rec=null;busy=false}
window.shizukaWake={start(){want=true;startWake()},stop:stopWake};
// call band hote hi wake-word wapas chalu
let prev=false;setInterval(()=>{const on=callIsOn();if(on&&busy)stopWake();if(prev&&!on){setTimeout(()=>{if(!callIsOn())window.shizukaWake.start()},1200)}prev=on},500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!callIsOn())window.shizukaWake.start()});
// ---- ek baar mein saari permission
async function permState(n){try{return (await navigator.permissions.query({name:n})).state}catch(_){return 'unknown'}}
async function askAll(){
  try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:true});s.getTracks().forEach(t=>t.stop())}
  catch(e){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop())}catch(_){}}
  try{if('Notification' in window&&Notification.permission==='default')await Notification.requestPermission()}catch(_){}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
  try{if(typeof ensureOut==='function'){ensureOut();outCtx.resume()}}catch(_){}
  localStorage.setItem('aura2_permAsked','1');
}
async function boot(){
  if(!hasProfile()){setTimeout(boot,1500);return}
  const mic=await permState('microphone');
  const need=mic!=='granted';
  if(need){
    const ov=document.createElement('div');ov.id='permGate';
    ov.innerHTML='<div class="pgBox"><div class="pgOrb"></div><h2>SHIZUKA</h2><p>Ek baar <b>Allow</b> daba do, phir kabhi nahi poochungi.<br>Uske baad bas bolo <b>"Shizuka"</b> aur main jaag jaungi.</p><button id="pgGo">SAB ALLOW KARO</button><small>Mic · Camera · Notifications</small></div>';
    document.body.appendChild(ov);
    $('pgGo').onclick=async()=>{$('pgGo').textContent='...';await askAll();ov.remove();window.shizukaWake.start()};
  }else{
    // permission pehle se hai: chupchaap wake-word chalu
    window.shizukaWake.start();
    // audio unlock: pehli kisi bhi tap/key par
    const un=()=>{try{ensureOut();outCtx.resume()}catch(_){}removeEventListener('pointerdown',un,true);removeEventListener('keydown',un,true)};
    addEventListener('pointerdown',un,true);addEventListener('keydown',un,true);
  }
}
if(document.readyState==='complete')setTimeout(boot,800);else addEventListener('load',()=>setTimeout(boot,800));
})();
