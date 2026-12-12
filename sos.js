// Shizuka v10.0 · RAKSHA SOS: poori tarah chhupa. Sirf "bachao / help me / madad karo" bolne par chalta hai.
// Turant live location (Maps link + track.html live tracking) + 30 sec voice note -> sirf aapke khaas log. Police/helpline nahi.
(function(){
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const CK='shz10_contacts';
function contacts(){try{return JSON.parse(localStorage.getItem(CK)||'[]')}catch(_){return[]}}
function setContacts(a){localStorage.setItem(CK,JSON.stringify((a||[]).slice(0,5)))}
// v9 ke trusted log v10 mein le aao
try{if(!localStorage.getItem(CK)){const o=JSON.parse(localStorage.getItem('aura2_raksha_contacts')||'null');if(Array.isArray(o)&&o.length)setContacts(o.map(c=>({name:String(c.name||'').slice(0,30),phone:String(c.phone||'').slice(0,16)})))}}catch(_){}
const HELP=/(\b(bachao|bachaao|bachaaw|bacha lo|mujhe bachao|help me|helpme|madad karo|madad kro)\b|बचाओ|बचा लो|मदद करो|हेल्प मी)/i;

const R={on:false,test:false,pos:null,watch:null,rec:null,chunks:[],audio:null,timer:null,sent:0};
const FBV='https://www.gstatic.com/firebasejs/10.14.1/';
const L={F:null,db:null,auth:null,id:null,url:'',last:0,busy:null,err:''};
function rid(){const a=new Uint8Array(20);crypto.getRandomValues(a);const c='abcdefghijkmnpqrstuvwxyz23456789';return Array.from(a,b=>c[b%32]).join('')}
async function liveInit(){if(L.db)return;const C=window.SHIZUKA_FB;if(!C)throw new Error('no-config');
 const [A,U,F]=await Promise.all([import(FBV+'firebase-app.js'),import(FBV+'firebase-auth.js'),import(FBV+'firebase-firestore.js')]);
 const app=A.getApps().find(a=>a.name==='raksha')||A.initializeApp(C,'raksha');L.F=F;L.auth=U.getAuth(app);
 await L.auth.authStateReady();if(!L.auth.currentUser)await U.signInAnonymously(L.auth);
 try{L.db=F.initializeFirestore(app,{experimentalAutoDetectLongPolling:true})}catch(_){L.db=F.getFirestore(app)}}
function pos(){return{lat:R.pos.lat,lng:R.pos.lng,acc:Math.round(R.pos.acc||0)}}
async function livePush(force){if(!R.on||R.test||!R.pos||L.busy)return;if(L.id&&!force&&Date.now()-L.last<15000)return;
 L.busy=(async()=>{try{await liveInit();const F=L.F;
  if(!L.id){const id=rid();await F.setDoc(F.doc(L.db,'sos',id),{uid:L.auth.currentUser.uid,name:'Shizuka user',...pos(),active:true,at:F.serverTimestamp(),started:F.serverTimestamp()});
   L.id=id;L.url=new URL('track.html?id='+id,location.href).href}
  else await F.updateDoc(F.doc(L.db,'sos',L.id),{...pos(),at:F.serverTimestamp()});L.last=Date.now();L.err=''}
 catch(e){L.err='net';console.warn('raksha live',e)}finally{L.busy=null;paint()}})();return L.busy}
async function liveStop(){const id=L.id;L.id=null;L.url='';L.last=0;if(!id||!L.db)return;try{await L.F.deleteDoc(L.F.doc(L.db,'sos',id))}catch(e){}}
function num(p){p=String(p||'').replace(/[^\d+]/g,'');if(/^\d{10}$/.test(p))p='91'+p;return p.replace(/^\+/,'')}
function maps(){return R.pos?`https://maps.google.com/?q=${R.pos.lat.toFixed(6)},${R.pos.lng.toFixed(6)}`:''}
function msg(){let t=(R.test?'[TEST] ':'')+'🆘 SOS! Mujhe abhi madad chahiye.';
 t+=R.pos?`\n📍 Location: ${maps()} (±${Math.round(R.pos.acc)} m)`:'\n📍 Location abhi mil rahi hai...';
 if(L.url)t+=`\n🔴 Live location (har 15 sec): ${L.url}`;t+=`\n🕒 ${new Date().toLocaleString('en-IN')}\n(Shizuka Raksha)`;return t}
function locate(){if(!navigator.geolocation){R.locErr='Is phone mein location nahi hai';paint();return}
 const ok=p=>{R.pos={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};R.locErr='';paint();livePush()};
 navigator.geolocation.getCurrentPosition(ok,e=>{R.locErr=e.code===1?'Location band hai (Settings mein Allow karo)':'Location nahi mili, khuli jagah try karo';paint()},{enableHighAccuracy:true,timeout:9000,maximumAge:20000});
 try{R.watch=navigator.geolocation.watchPosition(ok,()=>{},{enableHighAccuracy:true,maximumAge:10000})}catch(_){}}
function recType(){const M=window.MediaRecorder;if(!M)return'';for(const t of['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'])if(M.isTypeSupported&&M.isTypeSupported(t))return t;return''}
async function record(secs){if(!window.MediaRecorder){R.recErr='Is browser mein recording nahi';paint();return}
 try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});const type=recType();
  R.chunks=[];R.rec=new MediaRecorder(s,type?{mimeType:type}:undefined);R.rec.ondataavailable=e=>{if(e.data&&e.data.size)R.chunks.push(e.data)};
  R.rec.onstop=()=>{s.getTracks().forEach(t=>t.stop());const mt=(R.rec&&R.rec.mimeType)||type||'audio/webm';R.audio=new Blob(R.chunks,{type:mt.split(';')[0]});R.rec=null;clearInterval(R.timer);R.recLeft=0;
   try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(_){}paint()};
  R.rec.start(1000);R.recLeft=secs;R.timer=setInterval(()=>{R.recLeft--;paint();if(R.recLeft<=0&&R.rec&&R.rec.state!=='inactive')R.rec.stop()},1000);paint()}
 catch(e){R.recErr='Mic nahi mila, recording nahi hui';paint()}}
function audioFile(){if(!R.audio)return null;const ext=/mp4/.test(R.audio.type)?'m4a':/ogg/.test(R.audio.type)?'ogg':'webm';
 try{return new File([R.audio],'sos-awaaz.'+ext,{type:R.audio.type})}catch(_){return null}}
function wa(n){window.open((n?`https://wa.me/${num(n)}`:'https://wa.me/')+'?text='+encodeURIComponent(msg()),'_blank')}
function sms(){const ns=contacts().map(c=>'+'+num(c.phone)).join(',');location.href=`sms:${ns}${ios?'&':'?'}body=${encodeURIComponent(msg())}`}
async function send(){if(R.test){R.testNote='Test: kuch nahi bheja gaya. Asli SOS mein yahi message aur awaaz aapke khaas logon ko jaati.';paint();return}
 livePush(true);const f=audioFile(),text=msg();
 try{if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text,title:'SOS'});R.sent++;R.audioSent=true;paint();return}
  if(navigator.share){await navigator.share({text,title:'SOS'});R.sent++;paint();return}}catch(e){if(e&&e.name==='AbortError')return}
 const c=contacts();if(c[0])wa(c[0].phone);else wa('');R.sent++;paint()}
function panel(){let e=$('rakshaPanel');if(!e){e=document.createElement('div');e.id='rakshaPanel';document.body.appendChild(e)}return e}
function paint(){if(!R.on)return;const e=panel(),c=contacts();
 const loc=R.pos?`📍 Location mil gayi (±${Math.round(R.pos.acc)} m)`:(R.locErr?'⚠ '+esc(R.locErr):'📍 Location dhoondh rahi hoon...');
 const live=R.test?'🔴 Live tracking (test mein band)':L.url?'🔴 Live tracking chalu':L.err?'⚠ Live tracking nahi chala, Maps link phir bhi jayega':'🔴 Live link ban raha hai...';
 const rec=R.rec?`🎙 Awaaz record ho rahi hai... ${R.recLeft}s`:R.audio?'🎙 Voice note taiyaar':R.recErr?'⚠ '+esc(R.recErr):'🎙 Recording shuru ho rahi hai...';
 const big=R.audio&&!R.audioSent?'TAP KARO<small>location + awaaz bhejo</small>':R.sent?'PHIR BHEJO<small>location + live link</small>':'TAP KARO<small>location turant bhejo</small>';
 e.className='on';e.innerHTML=`<div class="rkIn">
 <div class="rkHead"><b>${R.test?'🧪 TEST SOS':'🆘 RAKSHA'}</b><span>${R.test?'Kisi ko kuch nahi jayega':'Shaant raho. Ek tap, aur aapke log jaan jayenge.'}</span></div>
 <button class="rkBig" id="rkSend">${big}</button>
 <div class="rkSt">${loc}</div><div class="rkSt">${live}</div><div class="rkSt">${rec}</div>
 ${R.testNote?`<div class="rkSt">${esc(R.testNote)}</div>`:''}
 ${c.length?`<div class="rkRow">${c.map((x,i)=>`<button class="rkB" data-wa="${i}">💬 ${esc(x.name)}</button>`).join('')}<button class="rkB" id="rkSms">✉ Sabko SMS</button></div>`:`<div class="rkSt">Khaas log save nahi hain. Bada button dabao aur WhatsApp mein kisi ko bhi chuno.</div>`}
 <div class="rkRow"><button class="rkB" id="rkNew">📍 Nayi location bhejo</button></div>
 <button class="rkSafe" id="rkSafe">✅ MAIN SAFE HOON</button></div>`;
 $('rkSend').onclick=send;$('rkSafe').onclick=safe;$('rkNew').onclick=()=>{R.audioSent=true;livePush(true);send()};
 const s=$('rkSms');if(s)s.onclick=()=>{if(R.test){R.testNote='Test: SMS nahi bheja gaya.';paint()}else sms()};
 e.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>{if(R.test){R.testNote='Test: WhatsApp nahi khola gaya.';paint()}else wa(c[+b.dataset.wa].phone)})}
function open(src){if(R.on)return;const test=src==='test';Object.assign(R,{on:true,test,pos:null,audio:null,audioSent:false,sent:0,recErr:'',locErr:'',testNote:''});
 try{window.ShzApp&&window.ShzApp.endCall&&window.ShzApp.endCall(true)}catch(_){}
 try{window.ShzApp&&window.ShzApp.pauseWake&&window.ShzApp.pauseWake()}catch(_){}
 try{navigator.vibrate&&navigator.vibrate([300,120,300,120,600])}catch(_){}
 paint();locate();setTimeout(()=>record(test?5:30),250)}
function safe(){const was=R.test;R.on=false;liveStop();if(R.watch!=null)try{navigator.geolocation.clearWatch(R.watch)}catch(_){}R.watch=null;
 try{if(R.rec&&R.rec.state!=='inactive'){R.rec.onstop=null;R.rec.stream&&R.rec.stream.getTracks().forEach(t=>t.stop());R.rec.stop()}}catch(_){}R.rec=null;clearInterval(R.timer);R.audio=null;
 const c=contacts(),e=panel();
 if(was||!R.sent){e.className='';try{window.ShzApp&&window.ShzApp.resumeWake()}catch(_){}return}
 const t='✅ Main ab safe hoon. Fikar mat karo. (Shizuka Raksha)';
 e.innerHTML=`<div class="rkIn"><div class="rkHead"><b>✅ Shukar hai!</b><span>Apne logon ko bata do ki aap safe ho</span></div>
 <button class="rkBig ok" id="rkOk">"MAIN SAFE HOON" BHEJO</button><button class="rkB wide" id="rkClose">Band karo</button></div>`;
 $('rkOk').onclick=async()=>{try{if(navigator.share){await navigator.share({text:t});return}}catch(err){if(err&&err.name==='AbortError')return}window.open((c[0]?`https://wa.me/${num(c[0].phone)}`:'https://wa.me/')+'?text='+encodeURIComponent(t),'_blank')};
 $('rkClose').onclick=()=>{e.className='';try{window.ShzApp&&window.ShzApp.resumeWake()}catch(_){}}}
window.Raksha={open,safe,test:()=>open('test'),HELP,contacts,setContacts,get on(){return R.on}};
})();
