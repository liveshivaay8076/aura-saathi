// Shizuka v9.2 · MILAN 2040 (LIK jaisa: Nice ya Noise, Love Coach, Shizuka intro, Date safety, Izzat se Alvida)
// Shizuka v8.2 · MILAN: asli logon se dosti/dating (sirf 18+). Firebase free (Spark) plan.
// Profile, match, chat, block/report. Number tabhi dikhe jab DONO "haan" bolein (Firestore rules bhi yahi enforce karte hain).
(function(){
const FB_CONFIG=window.SHIZUKA_FB||null; // fbconfig.js se aata hai
const SDK='https://www.gstatic.com/firebasejs/10.14.1/';
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const INTERESTS=['Music','Movies','Cricket','Gaming','Travel','Food','Gym','Books','Anime','Dance','Coding','Photography','Shayari','Spiritual','Pets','Fashion','Bikes','Study'];
const LSK='aura2_milan_';const lget=(k,d)=>{try{const v=localStorage.getItem(LSK+k);return v==null?d:JSON.parse(v)}catch(_){return d}};const lset=(k,v)=>{try{localStorage.setItem(LSK+k,JSON.stringify(v))}catch(_){}};
const S={fb:null,app:null,auth:null,db:null,user:null,me:null,view:'',deck:[],people:{},blocked:new Set(),likedMe:new Set(),myLikes:new Set(),matches:[],chatId:null,unsub:[],chatUnsub:null};
window.MILAN=S;
function root(){return $('milanRoot')}
function toast2(t){if(typeof toast==='function')toast(t,3000);else alert(t)}
function ph(n){const c=encodeURIComponent((String(n||'?').trim()[0]||'?').toUpperCase());return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 110'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23241a4a'/%3E%3Cstop offset='1' stop-color='%23552a55'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='110' fill='url(%23g)'/%3E%3Ctext x='50' y='66' font-size='44' text-anchor='middle' fill='%23f3c97a' font-family='serif'%3E"+c+"%3C/text%3E%3C/svg%3E"}
function age(dob){const d=new Date(dob+'T12:00:00');if(isNaN(d))return 0;const n=new Date();let a=n.getFullYear()-d.getFullYear();const m=n.getMonth()-d.getMonth();if(m<0||(m===0&&n.getDate()<d.getDate()))a--;return a}
function pairId(a,b){return a<b?a+'_'+b:b+'_'+a}
function other(m){return m.users[0]===S.user.uid?m.users[1]:m.users[0]}

// ---------- Firebase load (sirf jab Milan tab khule) ----------
async function load(){if(S.fb)return S.fb;
 const [A,U,F]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]);
 S.fb={...A,...U,...F};S.app=A.initializeApp(FB_CONFIG,'milan');S.auth=U.getAuth(S.app);
 try{await U.setPersistence(S.auth,U.browserLocalPersistence)}catch(_){}
 S.db=F.initializeFirestore(S.app,{experimentalAutoDetectLongPolling:true});
 if(window.SHIZUKA_FB_EMU){U.connectAuthEmulator(S.auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(S.db,'127.0.0.1',8080)} // sirf test ke liye
 try{await U.getRedirectResult(S.auth)}catch(e){console.warn('redirect',e)}
 U.onAuthStateChanged(S.auth,u=>{S.user=u;if(!u){cleanup();S.me=null;view('login')}else afterLogin()});
 return S.fb}
function cleanup(){S.unsub.forEach(f=>{try{f()}catch(_){}});S.unsub=[];if(S.chatUnsub){S.chatUnsub();S.chatUnsub=null}}
async function signIn(){const f=S.fb;const p=new f.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
 try{if(standalone&&ios){await f.signInWithRedirect(S.auth,p);return}await f.signInWithPopup(S.auth,p)}
 catch(e){const c=String(e.code||e.message);if(/popup-blocked|popup-closed-by-user|operation-not-supported|web-storage/.test(c)&&!/closed-by-user/.test(c))try{await f.signInWithRedirect(S.auth,p)}catch(e2){toast2('Login nahi hua: '+(e2.code||e2.message))}else if(!/closed-by-user|cancelled-popup/.test(c))toast2('Login nahi hua: '+c)}}
async function afterLogin(){const f=S.fb;try{const d=await f.getDoc(f.doc(S.db,'users',S.user.uid));S.me=d.exists()?d.data():null}catch(e){S.me=null;console.warn(e)}
 if(!S.me||!S.me.adult){view('profile');return}
 listen();view('discover')}

// ---------- live data ----------
function listen(){cleanup();const f=S.fb,db=S.db,uid=S.user.uid;
 S.unsub.push(f.onSnapshot(f.query(f.collection(db,'matches'),f.where('users','array-contains',uid)),q=>{S.matches=q.docs.map(d=>({id:d.id,...d.data()}));S.matches.sort((a,b)=>((b.last&&b.last.at&&b.last.at.seconds)||0)-((a.last&&a.last.at&&a.last.at.seconds)||0));fetchPeople(S.matches.map(other));badge();if(S.view==='matches')renderMatches();if(S.view==='chat')renderChatHead()},e=>console.warn('m',e)));
 S.unsub.push(f.onSnapshot(f.query(f.collection(db,'likes'),f.where('to','==',uid)),q=>{S.likedMe=new Set(q.docs.map(d=>d.data().from));badge()},e=>console.warn('l',e)));
 S.unsub.push(f.onSnapshot(f.query(f.collection(db,'likes'),f.where('from','==',uid)),q=>{S.myLikes=new Set(q.docs.map(d=>d.data().to))},e=>console.warn('l2',e)));
 const bl=q=>q.docs.forEach(d=>{const x=d.data();S.blocked.add(x.by===uid?x.who:x.by)});
 S.unsub.push(f.onSnapshot(f.query(f.collection(db,'blocks'),f.where('by','==',uid)),bl,()=>{}));
 S.unsub.push(f.onSnapshot(f.query(f.collection(db,'blocks'),f.where('who','==',uid)),q=>{bl(q);if(S.view==='discover')renderCard()},()=>{}));}
async function fetchPeople(ids){const f=S.fb;for(const id of ids){if(S.people[id])continue;try{const d=await f.getDoc(f.doc(S.db,'users',id));S.people[id]=d.exists()?d.data():{name:'(profile hata di)',gone:true}}catch(_){}}if(S.view==='matches')renderMatches()}
function badge(){const n=S.matches.filter(m=>!m.blocked&&m.last&&m.last.from&&m.last.from!==S.user.uid&&!(lget('seen',{})[m.id]>=((m.last.at&&m.last.at.seconds)||0))).length;const b=document.querySelector('nav button[data-p=pMilan] b');if(b)b.dataset.n=n||'';}

// ---------- views ----------
function view(v){S.view=v;const r=root();if(!r)return;if(v!=='chat'&&S.chatUnsub){S.chatUnsub();S.chatUnsub=null;S.chatId=null}
 const tabs=S.me&&S.me.adult&&['discover','matches','profile','chat'].includes(v)?`<div class="mlTabs"><button data-v="discover" class="${v==='discover'?'on':''}">✨ Dhundo</button><button data-v="matches" class="${v==='matches'||v==='chat'?'on':''}">💞 Matches</button><button data-v="profile" class="${v==='profile'?'on':''}">👤 Meri profile</button></div>`:'';
 if(v==='nocfg')r.innerHTML=`<div class="card glass mlHero"><div class="mlSak">桜</div><h3>Milan jaldi aa raha hai</h3><p class="hint">Asli logon se milne wala hissa abhi set ho raha hai. Thodi der mein yahin khulega.</p></div>`;
 else if(v==='loading')r.innerHTML=`<div class="card glass mlHero"><div class="mlSak spin">桜</div><p class="hint">Milan khul raha hai...</p></div>`;
 else if(v==='error')r.innerHTML=`<div class="card glass mlHero"><h3>Milan nahi khula</h3><p class="hint">Internet check karo, phir dobara kholo.</p><button class="cta" id="mlRetry">DOBARA</button></div>`;
 else if(v==='login')r.innerHTML=`<div class="card glass mlHero"><div class="mlSak">桜</div><h3>Milan · asli log, asli rishte</h3>
  <p class="hint" style="text-align:left">• Sirf <b>18+</b> ke liye.<br>• Match tabhi jab <b>dono</b> ek-doosre ko pasand karein.<br>• Number tabhi dikhega jab <b>dono haan</b> bolein.<br>• Koi pareshan kare to turant <b>Block / Report</b>.</p>
  <button class="cta" id="mlLogin">GOOGLE SE AAGE BADHO</button><p class="hint">Google sirf aapki pehchaan ke liye hai. Aapki email kisi ko nahi dikhegi.</p></div>`;
 else if(v==='profile')renderProfile(tabs);
 else if(v==='discover'){r.innerHTML=tabs+`<div id="mlDeck"></div>`;buildDeck()}
 else if(v==='matches'){r.innerHTML=tabs+`<div id="mlMatches"></div>`;renderMatches()}
 else if(v==='chat'){r.innerHTML=tabs+`<div class="card glass mlChat"><div id="mlChatHead"></div><div class="mlSafe">🛡 Kabhi paise, OTP ya password mat bhejo. Pehli mulaqaat public jagah pe.</div><div id="mlMsgs"></div><div id="mlShare"></div><div id="mlSug"></div><div class="mlTools"><button data-t="ice">💡 Kya bolun?</button><button data-t="date">📅 Date plan</button><button data-t="safe">🛡 Safety check-in</button><button data-t="health">💗 Rishta check</button><button data-t="bye">👋 Izzat se alvida</button></div><div class="mlComp"><input class="inp" id="mlIn" maxlength="1000" placeholder="Kuch pyaara likho..." autocomplete="off"><button id="mlSend">➤</button></div></div>`;openChat()}
 wire()}
function wire(){const r=root();if(!r)return;r.querySelectorAll('.mlTabs button').forEach(b=>b.onclick=()=>view(b.dataset.v));
 const L=$('mlLogin');if(L)L.onclick=signIn;const R=$('mlRetry');if(R)R.onclick=()=>window.milanOpen(true)}

// ---------- profile ----------
let photoData=null;
function renderProfile(tabs){const m=S.me||{};photoData=m.photo||null;const sel=new Set(m.interests||[]);const first=!m.adult;
 root().innerHTML=tabs+`<div class="card glass"><h3>${first?'Apni profile banao':'Meri profile'} <small>sab sach likhna</small></h3>${first?'':meter(m)}
 <div class="row" style="align-items:center;margin-bottom:10px"><img id="mlPic" alt="" class="mlAv big" src="${esc(photoData||ph(m.name||'?'))}"><button class="btn" id="mlPicB">📷 Photo lagao</button><input type="file" id="mlPicF" accept="image/*" hidden></div>
 <span class="lbl">Naam</span><input class="inp" id="mlName" maxlength="30" value="${esc(m.name||(S.user.displayName||'').split(' ')[0]||'')}">
 <span class="lbl">Janam tareekh (kisi ko nahi dikhegi, sirf umar)</span><input class="inp" id="mlDob" type="date" value="${esc(lget('dob',''))}">
 <span class="lbl">Main hoon</span><div class="chips" id="mlG">${['Ladka','Ladki','Other'].map(x=>`<button class="chip ${m.gender===x?'on':''}" data-x="${x}">${x}</button>`).join('')}</div>
 <span class="lbl">Mujhe milna hai</span><div class="chips" id="mlS">${['Ladka','Ladki','Sab'].map(x=>`<button class="chip ${m.seeking===x?'on':''}" data-x="${x}">${x}</button>`).join('')}</div>
 <span class="lbl">Shehar</span><input class="inp" id="mlCity" maxlength="40" value="${esc(m.city||'')}" placeholder="Jaise: Sonipat">
 <span class="lbl">Apne baare mein <button class="mini" id="mlBioAI" type="button">✨ Shizuka se likhwao</button></span><textarea class="inp" id="mlBio" maxlength="400" placeholder="2-3 line, jo aapko khaas banata hai...">${esc(m.bio||'')}</textarea>
 <span class="lbl">Pasand (3-8 chuno)</span><div class="chips" id="mlI">${INTERESTS.map(x=>`<button class="chip ${sel.has(x)?'on':''}" data-x="${x}">${x}</button>`).join('')}</div>
 <div class="mlPromiseBox"><b>🛡 Shizuka Promise</b><br>Main izzat se baat karunga/karungi, kisi se paise, OTP ya gandi photo nahi maangunga/maangungi, aur pehli mulaqaat public jagah pe hogi.<label class="check" style="margin-top:8px"><input type="checkbox" id="mlProm" ${m.promise?'checked':''}> Main ye Promise leta/leti hoon (profile pe 🛡 badge lagega)</label></div>
 <label class="check" style="margin-top:14px"><input type="checkbox" id="mlAdult" ${m.adult?'checked':''}> Main 18 saal ya usse bada/badi hoon, sach likh raha/rahi hoon, aur kisi ko pareshan nahi karunga/karungi.</label>
 <button class="cta" id="mlSave" style="margin-top:14px">${first?'PROFILE BANAO':'SAVE KARO'}</button></div>
 ${first?'':`<div class="card glass"><h3>Account</h3><div class="row"><button class="btn" id="mlPause">${m.active===false?'▶ Profile wapas dikhao':'⏸ Profile chhupao'}</button><button class="btn" id="mlOut">Logout</button></div><div class="row" style="margin-top:8px"><button class="btn red" id="mlDel">🗑 Milan profile delete</button></div></div>`}`;
 const one=(id)=>$(id).onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$(id).querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b))};one('mlG');one('mlS');
 $('mlI').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;if(!b.classList.contains('on')&&$('mlI').querySelectorAll('.on').length>=8)return toast2('Max 8');b.classList.toggle('on')};
 $('mlPicB').onclick=()=>$('mlPicF').click();$('mlPicF').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photoData=await shrink(f);$('mlPic').src=photoData}catch(_){toast2('Photo nahi lagi')}};
 $('mlSave').onclick=saveProfile;$('mlBioAI').onclick=bioCoach;
 if($('mlOut'))$('mlOut').onclick=()=>S.fb.signOut(S.auth);
 if($('mlPause'))$('mlPause').onclick=async()=>{const f=S.fb;const a=S.me.active===false;await f.setDoc(f.doc(S.db,'users',S.user.uid),{...S.me,active:a,updated:f.serverTimestamp()});S.me.active=a;view('profile')};
 if($('mlDel'))$('mlDel').onclick=async()=>{if(!confirm('Milan profile hamesha ke liye delete karein?'))return;const f=S.fb;try{await f.deleteDoc(f.doc(S.db,'users',S.user.uid));lset('dob','');S.me=null;await f.signOut(S.auth);toast2('Profile delete ho gayi')}catch(e){toast2('Delete nahi hui: '+e.code)}}}
function shrink(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');let q=.8,side=360;for(let k=0;k<6;k++){const s=Math.min(1,side/Math.max(img.width,img.height));c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q);if(u.length<85000)return res(u);q-=.12;side-=40}rej('big')};img.onerror=rej;img.src=URL.createObjectURL(file)})}
async function saveProfile(){const f=S.fb;const name=$('mlName').value.trim(),dob=$('mlDob').value,a=age(dob);
 const g=$('mlG').querySelector('.on'),s=$('mlS').querySelector('.on');const ints=[...$('mlI').querySelectorAll('.on')].map(b=>b.dataset.x);
 if(!name)return toast2('Naam likho');if(!dob)return toast2('Janam tareekh daalo');
 if(a<18){return toast2('Maaf karna, Milan sirf 18+ ke liye hai.')}if(a>99)return toast2('Tareekh sahi daalo');
 if(!g||!s)return toast2('"Main hoon" aur "Milna hai" chuno');if(ints.length<3)return toast2('Kam se kam 3 pasand chuno');if(!$('mlAdult').checked)return toast2('18+ wala box tick karo');
 const d={name:name.slice(0,30),age:a,adult:true,gender:g.dataset.x,seeking:s.dataset.x,city:$('mlCity').value.trim().slice(0,40),bio:$('mlBio').value.trim().slice(0,400),interests:ints,promise:!!($('mlProm')&&$('mlProm').checked),active:S.me&&S.me.active===false?false:true,updated:f.serverTimestamp()};
 if(photoData)d.photo=photoData;$('mlSave').textContent='SAVE HO RAHA HAI...';
 try{await f.setDoc(f.doc(S.db,'users',S.user.uid),d);lset('dob',dob);const first=!(S.me&&S.me.adult);S.me=d;toast2(first?'🌸 Profile ban gayi!':'Save ho gaya');if(first){listen();view('discover')}else view('profile')}
 catch(e){$('mlSave').textContent='SAVE KARO';toast2('Save nahi hua: '+(e.code||e.message))}}

// ---------- discover ----------
function wants(a,b){return a.seeking==='Sab'||a.seeking===b.gender||(b.gender==='Other'&&a.seeking==='Sab')}
function score(p){const me=S.me;let sc=40;const mi=new Set(me.interests||[]);const common=(p.interests||[]).filter(x=>mi.has(x));sc+=Math.min(36,common.length*12);
 if(me.city&&p.city&&me.city.trim().toLowerCase()===p.city.trim().toLowerCase())sc+=14;const ad=Math.abs((me.age||0)-(p.age||0));sc+=ad<=3?10:ad<=6?5:ad>12?-10:0;if(S.likedMe.has(p.uid))sc+=5;return{sc:Math.max(5,Math.min(99,sc)),common}}
async function buildDeck(){const f=S.fb,box=$('mlDeck');box.innerHTML='<p class="hint" style="text-align:center">🌸 Log dhoondh rahi hoon...</p>';
 try{const q=await f.getDocs(f.query(f.collection(S.db,'users'),f.where('active','==',true),f.limit(300)));const skip=new Set(lget('skip',[]));const uid=S.user.uid;
  const F=flt();S.deck=q.docs.map(d=>({uid:d.id,...d.data()})).filter(p=>p.uid!==uid&&p.adult&&p.age>=18&&p.age>=F.min&&p.age<=F.max&&(!F.city||!S.me.city||String(p.city||'').trim().toLowerCase()===S.me.city.trim().toLowerCase())&&!S.blocked.has(p.uid)&&!S.myLikes.has(p.uid)&&!skip.has(p.uid)&&wants(S.me,p)&&wants(p,S.me))
   .map(p=>({...p,...score(p)})).sort((a,b)=>b.sc-a.sc);S.deck.forEach(p=>S.people[p.uid]=p);renderCard()}
 catch(e){box.innerHTML=`<div class="card glass"><p class="hint">Log nahi mile (${esc(e.code||e.message)}). Thodi der baad aao.</p></div>`}}
function renderCard(){const box=$('mlDeck');if(!box)return;S.deck=S.deck.filter(p=>!S.blocked.has(p.uid));const p=S.deck[0];
 if(!p){box.innerHTML=`<div class="card glass mlHero"><div class="mlSak">桜</div><h3>Abhi aur koi nahi</h3><p class="hint">Naye log roz judte hain. Kal phir dekhna, ya apni profile mein aur pasand jodo.</p><button class="btn" id="mlReskip">↺ Chhode hue log dobara dikhao</button></div>`;$('mlReskip').onclick=()=>{lset('skip',[]);buildDeck()};return}
 box.innerHTML=picksHtml()+`<div class="mlBar"><button class="btn sm2" id="mlFlt">⚙ Filter: ${flt().min}–${flt().max} saal${flt().city?' · mera shehar':''}</button></div><div class="mlCard"><div class="mlPhoto" style="background-image:url(&quot;${esc(p.photo||ph(p.name))}&quot;)"><div class="mlScore">${p.sc}% <small>match</small></div>${S.likedMe.has(p.uid)?'<div class="mlLikedMe">💌 Inhone aapko pasand kiya</div>':''}
  <div class="mlInfo"><b>${esc(p.name)}, ${p.age}${p.promise?' <em class="mlPromise" title="Shizuka Promise liya hai">🛡</em>':''}</b><span>${esc(p.city||'')}</span></div></div>
  <div class="mlBody">${p.bio?`<p>${esc(p.bio)}</p>`:''}<div class="mlTags">${(p.interests||[]).map(x=>`<i class="${p.common.includes(x)?'c':''}">${esc(x)}</i>`).join('')}</div>
  <div class="mlAI"><button class="btn" id="mlNN">🔮 Nice ya Noise?</button><button class="btn" id="mlIntro">🔊 Shizuka se suno</button></div><div class="mlActs"><button id="mlNo" title="Aage">✕</button><button id="mlRep" class="sm" title="Report">⚑</button><button id="mlYes" title="Pasand">♥</button></div></div></div>
  <p class="hint" style="text-align:center">${S.deck.length} log aapke hisaab se · sunehre tag = dono ki pasand</p>`;
 $('mlNo').onclick=()=>{const sk=lget('skip',[]);sk.push(p.uid);lset('skip',sk.slice(-500));S.deck.shift();renderCard()};
 $('mlYes').onclick=()=>like(p);$('mlRep').onclick=()=>report(p.uid,null);
 $('mlNN').onclick=()=>niceNoise(p);$('mlIntro').onclick=()=>introVoice(p);$('mlFlt').onclick=fltSheet;
 box.querySelectorAll('.mlPick').forEach(b=>b.onclick=()=>{const i=S.deck.findIndex(x=>x.uid===b.dataset.u);if(i>0){const [x]=S.deck.splice(i,1);S.deck.unshift(x)}renderCard()})}
async function like(p){const f=S.fb,uid=S.user.uid;$('mlYes').disabled=true;
 try{await f.setDoc(f.doc(S.db,'likes',uid+'_'+p.uid),{from:uid,to:p.uid,at:f.serverTimestamp()});S.myLikes.add(p.uid);
  let mutual=S.likedMe.has(p.uid);if(!mutual){try{mutual=(await f.getDoc(f.doc(S.db,'likes',p.uid+'_'+uid))).exists()}catch(_){mutual=false}}
  if(mutual){const users=[uid,p.uid].sort();const mid=users[0]+'_'+users[1];let exists=false;try{exists=(await f.getDoc(f.doc(S.db,'matches',mid))).exists()}catch(_){}
   if(!exists)await f.setDoc(f.doc(S.db,'matches',mid),{users,created:f.serverTimestamp(),share:{},blocked:false});
   S.deck.shift();celebrate(p,mid);return}
  S.deck.shift();renderCard();toast2('💗 Pasand bhej di. Agar unhe bhi pasand aaye to match!')}
 catch(e){toast2('Nahi hua: '+(e.code||e.message));const b=$('mlYes');if(b)b.disabled=false}}
function celebrate(p,mid){say('Wah! Aap aur '+p.name+' ka match ho gaya. Pehla message pyaar se bhejna.');$('mlDeck').innerHTML=`<div class="card glass mlHero mlMatchFx"><div class="mlSak">🌸</div><h3>It's a match!</h3><p class="hint">Aap aur ${esc(p.name)} dono ne ek-doosre ko pasand kiya.</p><button class="cta" id="mlGoChat">BAAT SHURU KARO</button><button class="btn" id="mlMore" style="margin-top:8px;width:100%">Aur log dekho</button></div>`;
 $('mlGoChat').onclick=()=>{S.chatId=mid;view('chat')};$('mlMore').onclick=()=>renderCard()}

// ---------- matches ----------
function renderMatches(){const box=$('mlMatches');if(!box)return;const list=S.matches.filter(m=>!m.blocked);const seen=lget('seen',{});
 const lm=[...S.likedMe].filter(x=>!S.myLikes.has(x)&&!S.blocked.has(x)).length;
 box.innerHTML=(lm?`<div class="card glass"><p class="hint" style="margin:0">💌 ${lm} log aapko pasand karte hain. "Dhundo" mein unke card pe sunehra nishaan hai.</p></div>`:'')+
 (list.length?`<div class="card glass">${list.map(m=>{const o=S.people[other(m)]||{};const unread=m.last&&m.last.from!==S.user.uid&&!(seen[m.id]>=((m.last.at&&m.last.at.seconds)||0));
  return `<div class="mlRow" data-id="${m.id}"><img class="mlAv" src="${esc(o.photo||ph(o.name))}" alt=""><div><b>${esc(o.name||'...')}${o.age?', '+o.age:''}</b><span>${esc(m.last?m.last.text:'Match ho gaya! Pehle aap hi bolo 🌸')}</span></div>${unread?'<i class="mlDot"></i>':''}</div>`}).join('')}</div>`
 :`<div class="card glass mlHero"><div class="mlSak">桜</div><h3>Abhi koi match nahi</h3><p class="hint">"Dhundo" mein jao aur jo pasand aaye unhe ♥ do.</p></div>`);
 box.querySelectorAll('.mlRow').forEach(r=>r.onclick=()=>{S.chatId=r.dataset.id;view('chat')})}

// ---------- chat ----------
function M(){return S.matches.find(m=>m.id===S.chatId)}
function renderChatHead(){const m=M();if(!m||!$('mlChatHead'))return;if(m.blocked){toast2('Ye chat band ho gayi');view('matches');return}const o=S.people[other(m)]||{};
 $('mlChatHead').innerHTML=`<button class="mlBack" id="mlBack">‹</button><img class="mlAv" src="${esc(o.photo||ph(o.name))}" alt=""><div class="mlWho"><b>${esc(o.name||'')}</b><span>${o.age?o.age+' · ':''}${esc(o.city||'')}</span></div><button class="mlMenu" id="mlRepC" title="Report">⚑</button><button class="mlMenu" id="mlBlk" title="Block">⛔</button>`;
 $('mlBack').onclick=()=>view('matches');$('mlBlk').onclick=()=>block(other(m),m.id);$('mlRepC').onclick=()=>report(other(m),m.id);renderShare()}
async function renderShare(){const m=M(),box=$('mlShare');if(!m||!box)return;const me=S.user.uid,o=other(m);const sh=m.share||{};const mine=!!sh[me],theirs=!!sh[o];
 if(mine&&theirs){let ph='';try{const d=await S.fb.getDoc(S.fb.doc(S.db,'matches',m.id,'contacts',o));ph=d.exists()?d.data().phone:''}catch(_){}
  box.innerHTML=`<div class="mlShareBox ok">📞 Dono ne haan kaha. Number: <b>${esc(ph||'abhi nahi daala')}</b> ${ph?`<a href="tel:${esc(ph)}">Call</a>`:''}<button id="mlUnshare">Mera number hatao</button></div>`}
 else if(mine)box.innerHTML=`<div class="mlShareBox">📞 Aapne number share karne ki haan kahi. Unki haan ka intezaar hai. Tab tak koi number nahi dikhega. <button id="mlUnshare">Haan wapas lo</button></div>`;
 else box.innerHTML=`<div class="mlShareBox">${theirs?'💌 Ye aapse number share karna chahte hain. ':''}📞 Number tabhi dikhega jab dono haan bolein. <button id="mlShareB">Haan, share karo</button></div>`;
 const b=$('mlShareB');if(b)b.onclick=async()=>{const ph=(prompt('Apna phone number (sirf match ko dikhega, jab woh bhi haan bole):','+91')||'').replace(/[^\d+]/g,'');if(ph.length<8)return;const f=S.fb;
  try{await f.setDoc(f.doc(S.db,'matches',m.id,'contacts',me),{phone:ph.slice(0,20),at:f.serverTimestamp()});await f.updateDoc(f.doc(S.db,'matches',m.id),{['share.'+me]:true});toast2('Haan bhej di')}catch(e){toast2('Nahi hua: '+e.code)}};
 const u=$('mlUnshare');if(u)u.onclick=async()=>{const f=S.fb;try{await f.updateDoc(f.doc(S.db,'matches',m.id),{['share.'+me]:false});await f.deleteDoc(f.doc(S.db,'matches',m.id,'contacts',me));toast2('Number hata diya')}catch(e){toast2('Nahi hua: '+e.code)}}}
function openChat(){const f=S.fb,m=M();if(!m){view('matches');return}fetchPeople([other(m)]).then(renderChatHead);renderChatHead();
 S.chatUnsub=f.onSnapshot(f.query(f.collection(S.db,'matches',m.id,'msgs'),f.orderBy('at','asc'),f.limitToLast(150)),q=>{const box=$('mlMsgs');if(!box)return;
  S.lastMsgs=q.docs.slice(-8).map(d=>{const x=d.data();return (x.from===S.user.uid?'Main':'Woh')+': '+x.text});box.innerHTML=q.docs.map(d=>{const x=d.data();const t=x.at&&x.at.toDate?x.at.toDate():new Date();return `<div class="msg ${x.from===S.user.uid?'u':'a'}">${esc(x.text)}<span class="t">${t.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></div>`}).join('')||'<p class="hint" style="text-align:center">Pehla message bhejo 🌸</p>';
  box.scrollTop=1e9;const seen=lget('seen',{});seen[m.id]=Math.floor(Date.now()/1000)+5;lset('seen',seen);badge()},e=>toast2('Chat: '+e.code));
 root().querySelectorAll('.mlTools button').forEach(b=>b.onclick=()=>tool(b.dataset.t));
 const send=async()=>{const i=$('mlIn');const t=i.value.trim();if(!t)return;if(!safeText(t))return;i.value='';const uid=S.user.uid;
  try{await f.addDoc(f.collection(S.db,'matches',m.id,'msgs'),{from:uid,text:t.slice(0,1000),at:f.serverTimestamp()});f.updateDoc(f.doc(S.db,'matches',m.id),{last:{text:t.slice(0,80),from:uid,at:f.serverTimestamp()}}).catch(()=>{})}catch(e){i.value=t;toast2('Nahi gaya: '+e.code)}};
 $('mlSend').onclick=send;$('mlIn').onkeydown=e=>{if(e.key==='Enter')send()}}
async function block(who,mid){if(!confirm('Block karein? Ye aapko kabhi nahi dikhenge aur chat band ho jayegi.'))return;const f=S.fb,uid=S.user.uid;
 try{await f.setDoc(f.doc(S.db,'blocks',uid+'_'+who),{by:uid,who,at:f.serverTimestamp()});S.blocked.add(who);
  const id=mid||pairId(uid,who);if(S.matches.find(m=>m.id===id))await f.updateDoc(f.doc(S.db,'matches',id),{blocked:true}).catch(()=>{});
  toast2('Block ho gaya');S.deck=S.deck.filter(p=>p.uid!==who);view(mid?'matches':'discover')}catch(e){toast2('Block nahi hua: '+e.code)}}
async function report(who,mid){const reason=prompt('Kya galat hua? (jaise: fake profile, gandi baat, paise maange, 18 se kam lagta hai)');if(!reason)return;const f=S.fb;
 try{await f.addDoc(f.collection(S.db,'reports'),{by:S.user.uid,who,mid:mid||'',reason:reason.slice(0,500),at:f.serverTimestamp()});toast2('Report mil gayi. Shukriya 🌸');if(confirm('Inhe block bhi karein?'))block(who,mid)}catch(e){toast2('Report nahi gayi: '+e.code)}}


// ================= v9.2 · LIK jaisa 2040 Milan =================
function say(t){try{if(typeof speakerOn!=='undefined'&&!speakerOn)return;if(typeof ttsSpeak==='function'&&typeof KEY==='function'&&KEY())ttsSpeak(t);else if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance(t);u.lang='hi-IN';speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(_){}}
function hasAI(){return typeof gen==='function'&&typeof KEY==='function'&&!!KEY()}
async function ai(prompt){if(!hasAI())throw new Error('nokey');const j=await gen({contents:[{role:'user',parts:[{text:prompt+'\n\nSirf JSON do, aur kuch nahi. Hinglish (Roman Hindi) mein, pyaara aur izzat bhara. Kabhi bhi gandi ya sexual baat nahi.'}]}],generationConfig:{temperature:.85,responseMimeType:'application/json'}});
 const t=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[]).map(x=>x.text||'').join('');return JSON.parse(t.replace(/```json|```/g,'').trim())}
function pub(p){return {naam:p.name,umar:p.age,shehar:p.city||'',bio:(p.bio||'').slice(0,300),pasand:p.interests||[],hoon:p.gender,dhundh:p.seeking}}
function sheet(html,onOpen){let e=$('mlSheet');if(!e){e=document.createElement('div');e.id='mlSheet';document.body.appendChild(e)}
 e.innerHTML=`<div class="mlSheetBg"></div><div class="mlSheetIn card glass"><button class="mlX" aria-label="band">✕</button>${html}</div>`;e.classList.add('on');
 const close=()=>e.classList.remove('on');e.querySelector('.mlSheetBg').onclick=close;e.querySelector('.mlX').onclick=close;if(onOpen)onOpen(e,close);return close}
const busy='<div class="mlBusy"><span class="mlSak spin">桜</span> Shizuka soch rahi hai...</div>';
const noKey='<p class="hint">Iske liye Settings mein Gemini key chahiye. Key daalo, phir dobara try karo.</p>';
function flt(){return Object.assign({min:18,max:45,city:false},lget('flt',{}))}
function fltSheet(){const F=flt();sheet(`<h3>⚙ Filter</h3><span class="lbl">Umar se</span><input class="inp" id="fMin" type="number" min="18" max="99" value="${F.min}"><span class="lbl">Umar tak</span><input class="inp" id="fMax" type="number" min="18" max="99" value="${F.max}"><label class="check" style="margin-top:10px"><input type="checkbox" id="fCity" ${F.city?'checked':''}> Sirf mere shehar ke log</label><button class="cta" id="fOk" style="margin-top:14px">LAGAO</button>`,(e,close)=>{e.querySelector('#fOk').onclick=()=>{let a=Math.max(18,+$('fMin').value||18),b=Math.min(99,+$('fMax').value||45);if(b<a)[a,b]=[b,a];lset('flt',{min:a,max:b,city:$('fCity').checked});close();buildDeck()}})}
function picksHtml(){const top=S.deck.slice(0,30).filter(p=>p.sc>=60).slice(0,5);if(top.length<2)return '';
 return `<div class="mlPicks"><span>🌟 Aaj ke Nice picks</span><div>${top.map(p=>`<button class="mlPick" data-u="${esc(p.uid)}"><img src="${esc(p.photo||ph(p.name))}" alt=""><i>${p.sc}%</i></button>`).join('')}</div></div>`}
function meter(m){const c=[!!m.photo,(m.bio||'').length>=40,(m.interests||[]).length>=5,!!m.city,!!m.promise];const n=Math.round(c.filter(Boolean).length/c.length*100);
 const tip=!c[0]?'Ek achhi photo lagao':!c[1]?'Bio thoda lamba likho (✨ Shizuka madad karegi)':!c[2]?'5 ya zyada pasand chuno':!c[3]?'Shehar likho':!c[4]?'Shizuka Promise lo':'Profile ekdam perfect hai';
 return `<div class="mlMeter"><div><i style="width:${n}%"></i></div><span>Profile ${n}% poori · ${tip}</span></div>`}

async function niceNoise(p){const key='nn_'+p.uid;const cache=lget('nn',{});const show=r=>{const nice=r.score>=55;
  return `<div class="mlNN ${nice?'nice':'noise'}"><div class="mlNNv">${nice?'NICE':'NOISE'}</div><div class="mlNNs">${r.score}%</div></div><h3>${esc(p.name)} aur aap</h3>
  <p><b>✅ Kya milta hai:</b> ${esc((r.milta||[]).join(', '))}</p><p><b>⚡ Kya alag hai:</b> ${esc((r.alag||[]).join(', '))}</p><p class="mlTip">💬 ${esc(r.tip||'')}</p>
  <p class="hint">Ye sirf Shizuka ki raay hai. Aakhri faisla aapke dil ka. ❤</p><div class="row"><button class="cta" id="nnLike">♥ DIL KI SUNO</button></div>`};
 if(cache[key]){sheet(show(cache[key]),(e,close)=>{e.querySelector('#nnLike').onclick=()=>{close();like(p)}});return}
 const close=sheet('<h3>🔮 Nice ya Noise?</h3>'+busy);
 if(!hasAI()){const r={score:p.sc,milta:p.common.length?p.common:['Dono naye logon se milna chahte ho'],alag:['Baat karke pata chalega'],tip:'Unki pasand ke baare mein ek sawaal poocho.'};cache[key]=r;lset('nn',cache);sheet(show(r)+noKey,(e,c)=>{e.querySelector('#nnLike').onclick=()=>{c();like(p)}});return}
 try{const r=await ai(`Tum Shizuka ho, ek pyaari matchmaker. Do logon ki compatibility jaancho, jaise film "Love Insurance Kompany" ka app "Nice ya Noise" batata hai, par imaandaari aur pyaar se.
Main: ${JSON.stringify(pub(S.me))}
Woh: ${JSON.stringify(pub(p))}
Basic score (pasand+shehar+umar se): ${p.sc}
JSON: {"score": 5-99 number (basic score ke aas paas, 15 se zyada farq nahi), "milta": [2-3 chhoti baatein], "alag": [1-2 chhoti baatein], "tip": "pehla message kya bhejein, 1 line"}`);
  r.score=Math.max(5,Math.min(99,Math.round(+r.score||p.sc)));cache[key]=r;lset('nn',cache);sheet(show(r),(e,c)=>{e.querySelector('#nnLike').onclick=()=>{c();like(p)}});say(`${p.name} ke saath aapka ${r.score} percent match hai. ${r.score>=55?'Nice!':'Thoda noise hai, par dil ki suno.'}`)}
 catch(e){sheet('<h3>🔮 Nice ya Noise?</h3><p class="hint">Abhi nahi ho paya ('+esc(e.message)+'). Thodi der baad try karo.</p>')}}

async function introVoice(p){const t=`Ye hain ${p.name}, ${p.age} saal${p.city?', '+p.city+' se':''}. ${p.common&&p.common.length?'Aap dono ko '+p.common.slice(0,2).join(' aur ')+' pasand hai.':''} ${p.bio?'Inke baare mein: '+p.bio.slice(0,140):''}`;toast2('🔊 Shizuka bata rahi hai...');say(t)}

async function bioCoach(){const ints=[...$('mlI').querySelectorAll('.on')].map(b=>b.dataset.x);const cur=$('mlBio').value.trim();
 const close=sheet('<h3>✨ Shizuka Love Coach</h3>'+busy);if(!hasAI()){sheet('<h3>✨ Shizuka Love Coach</h3>'+noKey);return}
 try{const r=await ai(`Ek dating profile ka bio likho (har ek 2-3 line, max 300 akshar, sach jaisa, thoda mazedaar, koi jhooth nahi). Naam: ${$('mlName').value}, shehar: ${$('mlCity').value}, pasand: ${ints.join(', ')}. Abhi ka bio: "${cur}". JSON: {"options":["bio1","bio2","bio3"]}`);
  sheet(`<h3>✨ Inme se chuno</h3>${(r.options||[]).slice(0,3).map((o,i)=>`<button class="mlOpt" data-i="${i}">${esc(o)}</button>`).join('')}<p class="hint">Chun ke apne hisaab se badal bhi sakte ho.</p>`,(e,c)=>e.querySelectorAll('.mlOpt').forEach(b=>b.onclick=()=>{$('mlBio').value=String(r.options[+b.dataset.i]).slice(0,400);c();toast2('Bio laga diya, SAVE dabana')}))}
 catch(e){sheet('<h3>✨ Shizuka Love Coach</h3><p class="hint">Abhi nahi ho paya. Thodi der baad try karo.</p>')}}

function safeText(t){const digits=(t.match(/\d/g)||[]).length;
 if(digits>=9&&/(\d[\s-]?){9,}/.test(t)){toast2('📞 Number chat mein mat likho. Upar "Haan, share karo" se dono ki haan ke baad hi number dikhega.',5000);return false}
 if(/(https?:\/\/|www\.|\.com\b|bit\.ly|t\.me)/i.test(t)){if(!confirm('Link bhej rahe ho. Anjaan link se dhokha ho sakta hai. Phir bhi bhejein?'))return false}
 if(/\b(otp|upi|paytm|gpay|phonepe|paise bhej|paisa bhej|money|loan|password|bank)\b/i.test(t)){if(!confirm('🛡 Paise, OTP ya bank ki baat? Dating mein ye sabse bada dhokha hota hai. Phir bhi bhejein?'))return false}
 return true}

async function tool(t){const m=M();if(!m)return;const o=S.people[other(m)]||{};const hist=(S.lastMsgs||[]).join('\n');
 if(t==='ice'){const box=$('mlSug');box.innerHTML=busy;if(!hasAI()){const base=(o.interests||[])[0];box.innerHTML=chips([`Hi ${o.name||''} 🌸 aapka din kaisa gaya?`,base?`Aapko ${base} pasand hai, sabse favourite kya hai?`:'Weekend pe aapko kya karna pasand hai?','Aapki profile padh ke achha laga 😊']);return}
  try{const r=await ai(`Tum Shizuka ho, ek love coach. Main ek dating chat mein hoon. Unki profile: ${JSON.stringify(pub(o))}. Abhi tak ki baat:\n${hist||'(abhi koi baat nahi hui)'}\nMujhe agla message bhejne ke liye 3 chhote, pyaare, izzat wale options do (har ek max 120 akshar). JSON: {"options":["","",""]}`);box.innerHTML=chips(r.options||[])}catch(e){box.innerHTML='<p class="hint">Abhi idea nahi aaya, thodi der baad try karo.</p>'}return}
 if(t==='date'){const city=(S.me.city||o.city||'aapke shehar');sheet('<h3>📅 Date plan</h3>'+busy);if(!hasAI()){sheet(`<h3>📅 Date plan</h3><p>☕ Kisi achhe cafe mein coffee<br>🌳 Park mein shaam ki walk<br>🍦 Mall mein ice-cream aur movie</p><p class="hint">Hamesha public jagah, din ke waqt, aur ghar wapsi ka apna intezaam.</p>`);return}
  try{const r=await ai(`${city} mein pehli date ke liye 3 safe, public, budget-friendly ideas do. Dono ki pasand: ${JSON.stringify(S.me.interests||[])} aur ${JSON.stringify(o.interests||[])}. Organic aur phone-free waqt pe zor do (jaise film Love Insurance Kompany ka organic world). JSON: {"ideas":[{"kya":"","kyun":""}],"safety":"1 line"}`);
   sheet(`<h3>📅 Date plan · ${esc(city)}</h3>${(r.ideas||[]).slice(0,3).map(x=>`<div class="mlIdea"><b>${esc(x.kya)}</b><span>${esc(x.kyun)}</span></div>`).join('')}<p class="mlTip">🛡 ${esc(r.safety||'Pehli mulaqaat public jagah pe.')}</p><p class="hint">📵 Organic tip: milne pe dono phone 1 ghante ke liye bag mein rakho.</p>`)}catch(e){sheet('<h3>📅 Date plan</h3><p class="hint">Abhi nahi ho paya, thodi der baad try karo.</p>')}return}
 if(t==='safe'){sheet(`<h3>🛡 Date Safety Check-in</h3><p class="hint">Milne ja rahe ho? Kisi bharose wale ko jagah aur time bhej do.</p><span class="lbl">Kahan</span><input class="inp" id="sWhere" maxlength="80" placeholder="Jaise: CCD, Sector 12"><span class="lbl">Kab</span><input class="inp" id="sWhen" type="datetime-local"><button class="cta" id="sGo" style="margin-top:12px">WHATSAPP PE BHEJO</button><button class="btn" id="sOk" style="margin-top:8px;width:100%">✅ Main safe hoon (bhejo)</button>`,(e,close)=>{
   e.querySelector('#sGo').onclick=()=>{const w=$('sWhere').value.trim(),d=$('sWhen').value;if(!w)return toast2('Jagah likho');const msg=`🛡 Shizuka Safety: Main ${o.name||'ek dost'} se milne ja raha/rahi hoon. Jagah: ${w}. Time: ${d?new Date(d).toLocaleString():'abhi'}. Agar 2 ghante mein message na aaye to call karna.`;lset('safe',{w,d,at:Date.now()});window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
    if(d&&'Notification' in window){Notification.requestPermission().then(p=>{if(p!=='granted')return;const ms=new Date(d).getTime()+90*6e4-Date.now();if(ms>0&&ms<864e5)setTimeout(()=>{try{new Notification('Shizuka 🛡',{body:'Sab theek? "Main safe hoon" bhej do.'})}catch(_){}},ms)})}toast2('Bhej do. Shizuka baad mein yaad dilayegi.')};
   e.querySelector('#sOk').onclick=()=>{const sv=lget('safe',null);if(sv){sv.ok=true;lset('safe',sv)}window.open('https://wa.me/?text='+encodeURIComponent('✅ Main safe hoon, sab badhiya raha. (Shizuka Safety)'),'_blank');close()}});return}
 if(t==='health'){const Q=['Baat karke aapko kaisa lagta hai?','Kya woh aapki izzat karte hain aur aapki "naa" maante hain?','Kya kabhi paise, photo ya personal cheez ka dabaav aaya?'];const A=[['😍 Bahut achha','🙂 Theek','😕 Ajeeb'],['✅ Haan','🤔 Pata nahi','❌ Nahi'],['✅ Kabhi nahi','⚠ Thoda','❌ Haan']];const ans=[];
  const step=i=>{if(i>=Q.length){const bad=ans.filter(x=>x===2).length,mid=ans.filter(x=>x===1).length;const sc=Math.max(10,100-bad*35-mid*15);
    const msg=ans[2]===2?'🚩 Paise ya photo ka dabaav khatre ka nishaan hai. Turant ⚑ Report aur ⛔ Block karo. Aapki koi galti nahi.':bad?'⚠ Kuch baatein theek nahi lag rahi. Apni seemayein saaf bolo, aur jaldi mat karo.':mid?'🙂 Achhi shuruaat hai. Thoda aur jaano, sawaal poocho.':'💗 Badhiya chal raha hai! Izzat aur bharosa banaye rakho.';
    const h=lget('health',{});h[m.id]={sc,at:Date.now()};lset('health',h);sheet(`<h3>💗 Rishta check</h3><div class="mlNN ${sc>=60?'nice':'noise'}"><div class="mlNNv">${sc>=60?'HEALTHY':'DHYAN DO'}</div><div class="mlNNs">${sc}%</div></div><p class="mlTip">${msg}</p><p class="hint">Ye sirf aapke phone mein rehta hai, kisi ko nahi dikhta.</p>`);return}
   sheet(`<h3>💗 Rishta check ${i+1}/3</h3><p>${Q[i]}</p>${A[i].map((a,j)=>`<button class="mlOpt" data-j="${j}">${a}</button>`).join('')}`,e=>e.querySelectorAll('.mlOpt').forEach(b=>b.onclick=()=>{ans.push(+b.dataset.j);step(i+1)}))};step(0);return}
 if(t==='bye'){let txt=`Hi ${o.name||''}, aapse baat karke achha laga. Mujhe lagta hai hum dono alag cheezein dhundh rahe hain, isliye main yahin rukna chahta/chahti hoon. Aapko aapka sahi saathi jald mile 🌸`;
  sheet(`<h3>👋 Izzat se alvida</h3><p class="hint">Ghosting ki jagah ek pyaara sa message bhejo, phir chat band ho jayegi.</p><textarea class="inp" id="byeT" maxlength="500">${esc(txt)}</textarea><button class="cta" id="byeGo" style="margin-top:12px">BHEJO AUR CHAT BAND KARO</button>`,(e,close)=>{e.querySelector('#byeGo').onclick=async()=>{const f=S.fb,uid=S.user.uid,t2=$('byeT').value.trim().slice(0,1000);if(!t2)return;
   try{await f.addDoc(f.collection(S.db,'matches',m.id,'msgs'),{from:uid,text:t2,at:f.serverTimestamp()});await f.updateDoc(f.doc(S.db,'matches',m.id),{blocked:true,last:{text:'👋 Alvida',from:uid,at:f.serverTimestamp()}});close();toast2('Izzat se alvida ho gayi 🌸');view('matches')}catch(err){toast2('Nahi hua: '+(err.code||err.message))}}});return}}
function chips(arr){const box=`<div class="mlSugs">${arr.slice(0,3).map(x=>`<button class="mlSugB">${esc(x)}</button>`).join('')}</div>`;setTimeout(()=>document.querySelectorAll('.mlSugB').forEach(b=>b.onclick=()=>{const i=$('mlIn');i.value=b.textContent;i.focus();$('mlSug').innerHTML=''}),0);return box}

// ---------- entry ----------
window.milanOpen=async function(force){if(!root())return;if(!FB_CONFIG||!FB_CONFIG.apiKey){view('nocfg');return}
 if(S.fb&&!force){if(S.user&&S.me&&S.me.adult){if(!S.view||['loading','login','error','nocfg'].includes(S.view))view('discover')}else if(!S.user)view('login');return}
 view('loading');try{await load();if(!S.auth.currentUser)setTimeout(()=>{if(!S.user&&S.view==='loading')view('login')},2500)}catch(e){console.warn(e);view('error')}};
window.milanTool=async function(a){a=a||{};if(typeof showPage==='function')showPage('pMilan');return{ok:true,note:'Milan khul gaya. Batao ki card pe 🔮 Nice ya Noise, 🔊 intro, chat mein 💡 Kya bolun, 📅 Date plan, 🛡 Safety check-in, 💗 Rishta check aur 👋 Izzat se alvida hai. User khud like/chat karega; tum pyaar se guide karo aur safety yaad dilao.'}};
})();
