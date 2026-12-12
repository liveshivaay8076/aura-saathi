// Shizuka v9.6 · RAKSHA SOS + LIVE TRACKING: dabaake rakho -> live location + 112 + trusted log ko WhatsApp/SMS + paas ka police/hospital
(function(){
const $=id=>document.getElementById(id);const K='aura2_raksha_';
const get=(k,d)=>{try{const v=localStorage.getItem(K+k);return v==null?d:JSON.parse(v)}catch(_){return d}};const set=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v))}catch(_){}};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
const R={on:false,pos:null,watch:null,rec:null,chunks:[],started:0};window.RAKSHA=R;
// v9.6 LIVE TRACKING: SOS khulte hi ek secret link banta hai. Jiske paas link hai wo map pe aapki location live dekh sakta hai.
const FBV='https://www.gstatic.com/firebasejs/10.14.1/';
const L={F:null,db:null,auth:null,id:null,url:'',last:0,busy:null,err:''};R.live=L;
function rid(){const a=new Uint8Array(20);crypto.getRandomValues(a);const c='abcdefghijkmnpqrstuvwxyz23456789';return Array.from(a,b=>c[b%32]).join('')}
function myName(){return String((typeof P!=='undefined'&&P&&P.name)||'Shizuka user').slice(0,30)}
async function liveInit(){if(L.db)return;const C=window.SHIZUKA_FB;if(!C)throw new Error('no-config');
 const [A,U,F]=await Promise.all([import(FBV+'firebase-app.js'),import(FBV+'firebase-auth.js'),import(FBV+'firebase-firestore.js')]);
 const app=A.getApps().find(a=>a.name==='raksha')||A.initializeApp(C,'raksha');L.F=F;L.auth=U.getAuth(app);
 await L.auth.authStateReady();if(!L.auth.currentUser)await U.signInAnonymously(L.auth);
 try{L.db=F.initializeFirestore(app,{experimentalAutoDetectLongPolling:true})}catch(_){L.db=F.getFirestore(app)}}
function pos(){return{lat:R.pos.lat,lng:R.pos.lng,acc:Math.round(R.pos.acc||0)}}
async function livePush(force){if(!R.on||!R.pos)return;if(L.busy)return;
 if(L.id&&!force&&Date.now()-L.last<15000)return;
 L.busy=(async()=>{try{await liveInit();const F=L.F;
  if(!L.id){const id=rid();await F.setDoc(F.doc(L.db,'sos',id),{uid:L.auth.currentUser.uid,name:myName(),...pos(),active:true,at:F.serverTimestamp(),started:F.serverTimestamp()});
   L.id=id;L.url=new URL('track.html?id='+id,location.href).href}
  else await F.updateDoc(F.doc(L.db,'sos',L.id),{...pos(),at:F.serverTimestamp()});
  L.last=Date.now();L.err=''}
 catch(e){const c=String(e&&e.code||e&&e.message||e);L.err=/operation-not-allowed|admin-restricted/.test(c)?'off':(/permission/.test(c)?'rules':'net');console.warn('raksha live',e)}
 finally{L.busy=null;setLive()}})();return L.busy}
async function liveStop(){const id=L.id;L.id=null;L.url='';L.last=0;if(!id||!L.db)return;try{await L.F.deleteDoc(L.F.doc(L.db,'sos',id))}catch(e){console.warn('raksha stop',e)}}
function setLive(){const e=$('rkLive');if(!e)return;
 if(L.url){e.innerHTML=`🔴 Live tracking chalu · <a href="${esc(L.url)}" target="_blank" rel="noopener">Live link</a> <button class="rkB" id="rkCopy" style="padding:4px 10px;margin-left:6px">Copy</button>`;
  const b=$('rkCopy');if(b)b.onclick=async()=>{try{await navigator.clipboard.writeText(L.url);toast&&toast('Live link copy ho gaya',2000)}catch(_){prompt('Ye link copy karo',L.url)}};return}
 if(L.err==='off'){e.innerHTML='⚠ Live tracking abhi band hai. Location link phir bhi jayega.';return}
 if(L.err){e.innerHTML='⚠ Live tracking nahi chala (net check karo). Location link phir bhi jayega.';return}
 e.innerHTML=R.pos?'🔴 Live link ban raha hai...':'🔴 Location milte hi live link banega...'}
function say(t){try{if(typeof ttsSpeak==='function'&&typeof KEY==='function'&&KEY()&&!ios){ttsSpeak(t);return}const u=new SpeechSynthesisUtterance(t);u.lang='hi-IN';speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){}}
function contacts(){return get('contacts',[])}
function num(p){p=String(p||'').replace(/[^\d+]/g,'');if(/^\d{10}$/.test(p))p='91'+p;return p.replace(/^\+/,'')}
function maps(){return R.pos?`https://maps.google.com/?q=${R.pos.lat.toFixed(6)},${R.pos.lng.toFixed(6)}`:''}
function msg(){const me=(typeof P!=='undefined'&&P&&P.name)||'Main';const safe=(()=>{try{return JSON.parse(localStorage.getItem('aura2_milan_safe')||'null')}catch(_){return null}})();
 let t=`🆘 SOS! ${me} musibat mein hai, turant madad karo.`;if(R.pos)t+=`\n📍 Location: ${maps()} (±${Math.round(R.pos.acc)} m)`;else t+='\n📍 Location abhi nahi mili.';
 if(L.url)t+=`\n🔴 Live location (har 15 sec update): ${L.url}`;
 t+=`\n🕒 ${new Date().toLocaleString()}`;if(safe&&safe.w&&Date.now()-safe.at<864e5)t+=`\nℹ Date pe gaye/gayi thi: ${safe.w}`;t+='\n(Shizuka Raksha)';return t}
function locate(){if(!navigator.geolocation){setLoc('Is phone mein location nahi hai');return}
 const ok=p=>{R.pos={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy,at:Date.now()};setLoc();livePush();};
 navigator.geolocation.getCurrentPosition(ok,e=>setLoc(e.code===1?'Location band hai: Settings → Location → Allow karo':'Location nahi mili, khuli jagah pe try karo'),{enableHighAccuracy:true,timeout:9000,maximumAge:20000});
 try{R.watch=navigator.geolocation.watchPosition(ok,()=>{},{enableHighAccuracy:true,maximumAge:10000})}catch(_){}}
function setLoc(err){const e=$('rkLoc');if(!e)return;if(err&&!R.pos){e.innerHTML='⚠ '+esc(err);return}if(!R.pos)return;
 e.innerHTML=`📍 Location mil gayi (±${Math.round(R.pos.acc)} m) · <a href="${maps()}" target="_blank" rel="noopener">Map dekho</a>`;}
function near(q){const c=R.pos?`/@${R.pos.lat},${R.pos.lng},15z`:'';window.open(`https://www.google.com/maps/search/${encodeURIComponent(q)}${c}`,'_blank')}
function wa(n){window.open((n?`https://wa.me/${num(n)}`:'https://wa.me/')+'?text='+encodeURIComponent(msg()),'_blank')}
function smsAll(){const ns=contacts().map(c=>num(c.phone)).filter(Boolean).map(x=>'+'+x).join(',');location.href=`sms:${ns}${ios?'&':'?'}body=${encodeURIComponent(msg())}`}
async function shareIt(){const t=msg();if(navigator.share){try{await navigator.share({title:'SOS',text:t});return}catch(_){}}wa('')}
async function rec(){const b=$('rkRec');if(R.rec){R.rec.stop();return}
 try{const s=await navigator.mediaDevices.getUserMedia({audio:true});R.chunks=[];R.rec=new MediaRecorder(s);R.rec.ondataavailable=e=>R.chunks.push(e.data);
  R.rec.onstop=()=>{s.getTracks().forEach(t=>t.stop());const url=URL.createObjectURL(new Blob(R.chunks,{type:R.rec.mimeType||'audio/webm'}));R.rec=null;b.textContent='🎙 Recording';const a=$('rkRecL');a.href=url;a.download='sos-awaaz-'+Date.now()+'.webm';a.hidden=false};
  R.rec.start();b.textContent='⏹ Recording band karo'}catch(e){if(typeof toast==='function')toast('Mic nahi mila, recording nahi hui',3000)}}
function panel(){let e=$('rakshaPanel');if(!e){e=document.createElement('div');e.id='rakshaPanel';document.body.appendChild(e)}return e}
function open(src){R.on=true;R.started=Date.now();try{navigator.vibrate&&navigator.vibrate([300,120,300,120,600])}catch(_){}
 const cs=contacts();const e=panel();e.className='on';
 e.innerHTML=`<div class="rkIn"><div class="rkHead"><b>🆘 RAKSHA SOS</b><span>Shaant raho, madad aa rahi hai</span></div>
 <div id="rkLoc" class="rkLoc">📍 Location dhoondh rahi hoon...</div>
 <div id="rkLive" class="rkLoc"></div>
 <a class="rkBig" href="tel:112">📞 112 CALL KARO<small>Police · Ambulance · Fire</small></a>
 <div class="rkRow">${cs.length?`<button class="rkB" id="rkWaAll">💬 ${esc(cs[0].name)} ko WhatsApp</button><button class="rkB" id="rkSms">✉ Sabko SMS (${cs.length})</button>`:`<button class="rkB" id="rkShare">💬 Location bhejo</button><button class="rkB" id="rkAdd2">➕ Trusted log jodo</button>`}</div>
 ${cs.length>1?`<div class="rkRow rkSm">${cs.slice(1).map((c,i)=>`<button class="rkB" data-wa="${i+1}">💬 ${esc(c.name)}</button>`).join('')}</div>`:''}
 <div class="rkRow"><button class="rkB" id="rkPol">🚓 Paas ka police station</button><button class="rkB" id="rkHos">🏥 Paas ka hospital</button></div>
 <div class="rkNums"><a href="tel:108">🚑 108</a><a href="tel:1091">👩 1091</a><a href="tel:181">👩 181</a><a href="tel:1930">💳 1930</a><a href="tel:14416">💚 14416</a></div>
 <div class="rkRow"><button class="rkB" id="rkRec">🎙 Recording</button><button class="rkB" id="rkNew">📍 Nayi location bhejo</button></div><a id="rkRecL" hidden class="rkLink">⬇ Recording save karo</a>
 <p class="rkTip">Screen on rakho. Roshni wali, logon wali jagah ki taraf jao. 112 pe apni location bolo.</p>
 <div class="rkRow"><button class="rkSafe" id="rkSafe">✅ MAIN SAFE HOON</button><button class="rkB" id="rkSet">⚙ Trusted log</button></div></div>`;
 const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('rkWaAll',()=>wa(cs[0].phone));on('rkSms',smsAll);on('rkShare',shareIt);on('rkAdd2',settings);on('rkSet',settings);
 e.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>wa(cs[+b.dataset.wa].phone));
 on('rkPol',()=>near('police station'));on('rkHos',()=>near('hospital'));on('rkRec',rec);on('rkNew',()=>{livePush(true);cs.length?wa(cs[0].phone):shareIt()});on('rkSafe',safe);
 if(R.pos)setLoc();setLive();if(R.pos)livePush();locate();say('Main yahin hoon. Shaant raho. Abhi 112 dabao, aur apne logon ko location bhejo.')}
function safe(){R.on=false;liveStop();if(R.watch!=null)try{navigator.geolocation.clearWatch(R.watch)}catch(_){}R.watch=null;if(R.rec)R.rec.stop();
 const cs=contacts();const t='✅ Main ab safe hoon. Fikar mat karo. (Shizuka Raksha)';
 const e=panel();e.innerHTML=`<div class="rkIn"><div class="rkHead"><b>✅ Shukar hai!</b><span>Apne logon ko bata do ki aap safe ho</span></div>
 <div class="rkRow"><button class="rkB" id="rkOkWa">💬 WhatsApp pe "Main safe hoon"</button></div><div class="rkRow"><button class="rkB" id="rkClose">Band karo</button></div></div>`;
 $('rkOkWa').onclick=()=>window.open((cs[0]?`https://wa.me/${num(cs[0].phone)}`:'https://wa.me/')+'?text='+encodeURIComponent(t),'_blank');$('rkClose').onclick=()=>{e.className=''}}
function settings(){const e=panel();e.className='on';const cs=contacts();
 e.innerHTML=`<div class="rkIn"><div class="rkHead"><b>⚙ Mere trusted log</b><span>Musibat mein inhe location jayegi (max 5)</span></div>
 <div id="rkList">${cs.map((c,i)=>`<div class="rkC"><span>${esc(c.name)} · ${esc(c.phone)}</span><button data-del="${i}">✕</button></div>`).join('')||'<p class="rkTip">Abhi koi nahi. Mummy, Papa, bhai-behen ya pakka dost jodo.</p>'}</div>
 ${cs.length<5?`<input class="inp" id="rkN" maxlength="30" placeholder="Naam (jaise: Mummy)"><input class="inp" id="rkP" type="tel" maxlength="16" placeholder="Phone (jaise: 98xxxxxx10)" style="margin-top:8px"><button class="rkB" id="rkAdd" style="margin-top:8px;width:100%">➕ Jodo</button>`:''}
 <p class="rkTip">Ye number sirf aapke phone mein rehte hain. SOS: laal 🆘 button 2 second dabaake rakho, ya Shizuka ko bolo "bachao".</p>
 <div class="rkRow"><button class="rkB" id="rkTest">🧪 Test SOS (kisi ko nahi jayega)</button><button class="rkB" id="rkClose2">Band karo</button></div></div>`;
 e.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const c=contacts();c.splice(+b.dataset.del,1);set('contacts',c);settings()});
 const a=$('rkAdd');if(a)a.onclick=()=>{const n=$('rkN').value.trim(),p=$('rkP').value.replace(/[^\d+]/g,'');if(!n||p.replace(/\D/g,'').length<10){toast&&toast('Naam aur 10 digit number daalo',2500);return}const c=contacts();c.push({name:n.slice(0,30),phone:p.slice(0,16)});set('contacts',c);settings()};
 $('rkTest').onclick=()=>{open('test');toast&&toast('Ye sirf test hai. Kuch bhi apne aap nahi jata, aap khud button dabate ho.',4000)};$('rkClose2').onclick=()=>{e.className=R.on?'on':'';if(R.on)open('back')}}
window.rakshaSettings=settings;window.rakshaOpen=open;
// laal button: 2 second dabaake rakho
function btnOn(){return get('showBtn',false)===true}
function btnSync(){const b=$('rakshaBtn');if(btnOn()){if(!b)btn()}else if(b)b.remove()}
function btn(){if($('rakshaBtn')||!btnOn())return;const b=document.createElement('button');b.id='rakshaBtn';b.setAttribute('aria-label','SOS');b.innerHTML='<i></i><span>SOS</span>';document.body.appendChild(b);
 let t=null;const start=ev=>{ev.preventDefault();b.classList.add('hold');t=setTimeout(()=>{b.classList.remove('hold');open('button')},2000)};const stop=()=>{if(t){clearTimeout(t);t=null}if(b.classList.contains('hold')){b.classList.remove('hold');toast&&toast('🆘 SOS ke liye 2 second dabaake rakho',2200)}};
 b.addEventListener('pointerdown',start);['pointerup','pointerleave','pointercancel'].forEach(x=>b.addEventListener(x,stop));b.addEventListener('contextmenu',e=>e.preventDefault())}
// "bachao" bolne/likhne pe
const HELP=/(\b(bachao|bachaao|bachaaw|bacha lo|sos|s o s|help me|helpme|madad karo|mujhe bachao|khatre mein|musibat mein hoon)\b|बचाओ|बचाव|बचा लो|मदद करो|हेल्प मी|एसओएस|खतरे में)/i;window.RAKSHA_HELP=HELP;
const oc=window.crisisCheck;if(typeof oc==='function')window.crisisCheck=function(t){if(HELP.test(t||'')&&!R.on)setTimeout(()=>open('voice'),50);return oc.apply(this,arguments)};
// date check-in ke baad poochho
function dateCheck(){let s=null;try{s=JSON.parse(localStorage.getItem('aura2_milan_safe')||'null')}catch(_){}if(!s||!s.d||s.ok)return;const due=new Date(s.d).getTime()+90*6e4;if(Date.now()<due||Date.now()>due+12*36e5)return;
 const e=panel();e.className='on';e.innerHTML=`<div class="rkIn"><div class="rkHead"><b>🛡 Date ke baad sab theek?</b><span>${esc(s.w||'')}</span></div><div class="rkRow"><button class="rkSafe" id="dcOk">✅ Haan, safe hoon</button><button class="rkB" id="dcSos">🆘 Madad chahiye</button></div></div>`;
 $('dcOk').onclick=()=>{s.ok=true;localStorage.setItem('aura2_milan_safe',JSON.stringify(s));safe()};$('dcSos').onclick=()=>open('date')}
// v9.6: Setting mein Raksha card (button ab chhupa rehta hai, awaaz se chalta hai)
function card(){if($('rkSetCard'))return;const anchor=$('setCard');if(!anchor){setTimeout(card,1500);return}
 const c=document.createElement('div');c.className='card glass';c.id='rkSetCard';
 c.innerHTML=`<h3>🆘 Raksha SOS <small>awaaz se chalta hai</small></h3>
 <p class="hint" style="margin-top:0">Musibat mein bolo <b>"bachao"</b>, <b>"help me"</b> ya <b>"madad karo"</b>. SOS panel khul jayega, live location link ke saath.</p>
 <label class="check" style="margin-top:8px;display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" id="rkShowBtn"> Laal SOS button screen pe dikhao</label>
 <div class="row" style="margin-top:10px"><button class="btn" id="rkSetOpen">⚙ Trusted log</button><button class="btn" id="rkSetTest">🧪 Test SOS</button></div>
 <p class="hint">${ios?'iPhone pe awaaz se SOS sirf tab chalta hai jab Shizuka se call chal rahi ho.':'App khuli ho to awaaz se SOS hamesha sunta hai (Shizuka wake-word ke saath).'}</p>`;
 anchor.after(c);
 const cb=$('rkShowBtn');cb.checked=btnOn();cb.onchange=()=>{set('showBtn',cb.checked);btnSync();toast&&toast(cb.checked?'SOS button dikh raha hai':'SOS button chhup gaya, awaaz se chalega',2200)};
 $('rkSetOpen').onclick=settings;$('rkSetTest').onclick=()=>{open('test');toast&&toast('Ye sirf test hai. Kuch bhi apne aap nahi jata.',3500)}}
function init(){card();btn();setTimeout(dateCheck,3000);setInterval(dateCheck,5*6e4)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
