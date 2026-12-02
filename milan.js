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
 else if(v==='chat'){r.innerHTML=tabs+`<div class="card glass mlChat"><div id="mlChatHead"></div><div class="mlSafe">🛡 Kabhi paise, OTP ya password mat bhejo. Pehli mulaqaat public jagah pe.</div><div id="mlMsgs"></div><div id="mlShare"></div><div class="mlComp"><input class="inp" id="mlIn" maxlength="1000" placeholder="Kuch pyaara likho..." autocomplete="off"><button id="mlSend">➤</button></div></div>`;openChat()}
 wire()}
function wire(){const r=root();if(!r)return;r.querySelectorAll('.mlTabs button').forEach(b=>b.onclick=()=>view(b.dataset.v));
 const L=$('mlLogin');if(L)L.onclick=signIn;const R=$('mlRetry');if(R)R.onclick=()=>window.milanOpen(true)}

// ---------- profile ----------
let photoData=null;
function renderProfile(tabs){const m=S.me||{};photoData=m.photo||null;const sel=new Set(m.interests||[]);const first=!m.adult;
 root().innerHTML=tabs+`<div class="card glass"><h3>${first?'Apni profile banao':'Meri profile'} <small>sab sach likhna</small></h3>
 <div class="row" style="align-items:center;margin-bottom:10px"><img id="mlPic" alt="" class="mlAv big" src="${esc(photoData||ph(m.name||'?'))}"><button class="btn" id="mlPicB">📷 Photo lagao</button><input type="file" id="mlPicF" accept="image/*" hidden></div>
 <span class="lbl">Naam</span><input class="inp" id="mlName" maxlength="30" value="${esc(m.name||(S.user.displayName||'').split(' ')[0]||'')}">
 <span class="lbl">Janam tareekh (kisi ko nahi dikhegi, sirf umar)</span><input class="inp" id="mlDob" type="date" value="${esc(lget('dob',''))}">
 <span class="lbl">Main hoon</span><div class="chips" id="mlG">${['Ladka','Ladki','Other'].map(x=>`<button class="chip ${m.gender===x?'on':''}" data-x="${x}">${x}</button>`).join('')}</div>
 <span class="lbl">Mujhe milna hai</span><div class="chips" id="mlS">${['Ladka','Ladki','Sab'].map(x=>`<button class="chip ${m.seeking===x?'on':''}" data-x="${x}">${x}</button>`).join('')}</div>
 <span class="lbl">Shehar</span><input class="inp" id="mlCity" maxlength="40" value="${esc(m.city||'')}" placeholder="Jaise: Sonipat">
 <span class="lbl">Apne baare mein</span><textarea class="inp" id="mlBio" maxlength="400" placeholder="2-3 line, jo aapko khaas banata hai...">${esc(m.bio||'')}</textarea>
 <span class="lbl">Pasand (3-8 chuno)</span><div class="chips" id="mlI">${INTERESTS.map(x=>`<button class="chip ${sel.has(x)?'on':''}" data-x="${x}">${x}</button>`).join('')}</div>
 <label class="check" style="margin-top:14px"><input type="checkbox" id="mlAdult" ${m.adult?'checked':''}> Main 18 saal ya usse bada/badi hoon, sach likh raha/rahi hoon, aur kisi ko pareshan nahi karunga/karungi.</label>
 <button class="cta" id="mlSave" style="margin-top:14px">${first?'PROFILE BANAO':'SAVE KARO'}</button></div>
 ${first?'':`<div class="card glass"><h3>Account</h3><div class="row"><button class="btn" id="mlPause">${m.active===false?'▶ Profile wapas dikhao':'⏸ Profile chhupao'}</button><button class="btn" id="mlOut">Logout</button></div><div class="row" style="margin-top:8px"><button class="btn red" id="mlDel">🗑 Milan profile delete</button></div></div>`}`;
 const one=(id)=>$(id).onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$(id).querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b))};one('mlG');one('mlS');
 $('mlI').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;if(!b.classList.contains('on')&&$('mlI').querySelectorAll('.on').length>=8)return toast2('Max 8');b.classList.toggle('on')};
 $('mlPicB').onclick=()=>$('mlPicF').click();$('mlPicF').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photoData=await shrink(f);$('mlPic').src=photoData}catch(_){toast2('Photo nahi lagi')}};
 $('mlSave').onclick=saveProfile;
 if($('mlOut'))$('mlOut').onclick=()=>S.fb.signOut(S.auth);
 if($('mlPause'))$('mlPause').onclick=async()=>{const f=S.fb;const a=S.me.active===false;await f.setDoc(f.doc(S.db,'users',S.user.uid),{...S.me,active:a,updated:f.serverTimestamp()});S.me.active=a;view('profile')};
 if($('mlDel'))$('mlDel').onclick=async()=>{if(!confirm('Milan profile hamesha ke liye delete karein?'))return;const f=S.fb;try{await f.deleteDoc(f.doc(S.db,'users',S.user.uid));lset('dob','');S.me=null;await f.signOut(S.auth);toast2('Profile delete ho gayi')}catch(e){toast2('Delete nahi hui: '+e.code)}}}
function shrink(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');let q=.8,side=360;for(let k=0;k<6;k++){const s=Math.min(1,side/Math.max(img.width,img.height));c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q);if(u.length<85000)return res(u);q-=.12;side-=40}rej('big')};img.onerror=rej;img.src=URL.createObjectURL(file)})}
async function saveProfile(){const f=S.fb;const name=$('mlName').value.trim(),dob=$('mlDob').value,a=age(dob);
 const g=$('mlG').querySelector('.on'),s=$('mlS').querySelector('.on');const ints=[...$('mlI').querySelectorAll('.on')].map(b=>b.dataset.x);
 if(!name)return toast2('Naam likho');if(!dob)return toast2('Janam tareekh daalo');
 if(a<18){return toast2('Maaf karna, Milan sirf 18+ ke liye hai.')}if(a>99)return toast2('Tareekh sahi daalo');
 if(!g||!s)return toast2('"Main hoon" aur "Milna hai" chuno');if(ints.length<3)return toast2('Kam se kam 3 pasand chuno');if(!$('mlAdult').checked)return toast2('18+ wala box tick karo');
 const d={name:name.slice(0,30),age:a,adult:true,gender:g.dataset.x,seeking:s.dataset.x,city:$('mlCity').value.trim().slice(0,40),bio:$('mlBio').value.trim().slice(0,400),interests:ints,active:S.me&&S.me.active===false?false:true,updated:f.serverTimestamp()};
 if(photoData)d.photo=photoData;$('mlSave').textContent='SAVE HO RAHA HAI...';
 try{await f.setDoc(f.doc(S.db,'users',S.user.uid),d);lset('dob',dob);const first=!(S.me&&S.me.adult);S.me=d;toast2(first?'🌸 Profile ban gayi!':'Save ho gaya');if(first){listen();view('discover')}else view('profile')}
 catch(e){$('mlSave').textContent='SAVE KARO';toast2('Save nahi hua: '+(e.code||e.message))}}

// ---------- discover ----------
function wants(a,b){return a.seeking==='Sab'||a.seeking===b.gender||(b.gender==='Other'&&a.seeking==='Sab')}
function score(p){const me=S.me;let sc=40;const mi=new Set(me.interests||[]);const common=(p.interests||[]).filter(x=>mi.has(x));sc+=Math.min(36,common.length*12);
 if(me.city&&p.city&&me.city.trim().toLowerCase()===p.city.trim().toLowerCase())sc+=14;const ad=Math.abs((me.age||0)-(p.age||0));sc+=ad<=3?10:ad<=6?5:ad>12?-10:0;if(S.likedMe.has(p.uid))sc+=5;return{sc:Math.max(5,Math.min(99,sc)),common}}
async function buildDeck(){const f=S.fb,box=$('mlDeck');box.innerHTML='<p class="hint" style="text-align:center">🌸 Log dhoondh rahi hoon...</p>';
 try{const q=await f.getDocs(f.query(f.collection(S.db,'users'),f.where('active','==',true),f.limit(300)));const skip=new Set(lget('skip',[]));const uid=S.user.uid;
  S.deck=q.docs.map(d=>({uid:d.id,...d.data()})).filter(p=>p.uid!==uid&&p.adult&&p.age>=18&&!S.blocked.has(p.uid)&&!S.myLikes.has(p.uid)&&!skip.has(p.uid)&&wants(S.me,p)&&wants(p,S.me))
   .map(p=>({...p,...score(p)})).sort((a,b)=>b.sc-a.sc);S.deck.forEach(p=>S.people[p.uid]=p);renderCard()}
 catch(e){box.innerHTML=`<div class="card glass"><p class="hint">Log nahi mile (${esc(e.code||e.message)}). Thodi der baad aao.</p></div>`}}
function renderCard(){const box=$('mlDeck');if(!box)return;S.deck=S.deck.filter(p=>!S.blocked.has(p.uid));const p=S.deck[0];
 if(!p){box.innerHTML=`<div class="card glass mlHero"><div class="mlSak">桜</div><h3>Abhi aur koi nahi</h3><p class="hint">Naye log roz judte hain. Kal phir dekhna, ya apni profile mein aur pasand jodo.</p><button class="btn" id="mlReskip">↺ Chhode hue log dobara dikhao</button></div>`;$('mlReskip').onclick=()=>{lset('skip',[]);buildDeck()};return}
 box.innerHTML=`<div class="mlCard"><div class="mlPhoto" style="background-image:url(&quot;${esc(p.photo||ph(p.name))}&quot;)"><div class="mlScore">${p.sc}% <small>match</small></div>${S.likedMe.has(p.uid)?'<div class="mlLikedMe">💌 Inhone aapko pasand kiya</div>':''}
  <div class="mlInfo"><b>${esc(p.name)}, ${p.age}</b><span>${esc(p.city||'')}</span></div></div>
  <div class="mlBody">${p.bio?`<p>${esc(p.bio)}</p>`:''}<div class="mlTags">${(p.interests||[]).map(x=>`<i class="${p.common.includes(x)?'c':''}">${esc(x)}</i>`).join('')}</div>
  <div class="mlActs"><button id="mlNo" title="Aage">✕</button><button id="mlRep" class="sm" title="Report">⚑</button><button id="mlYes" title="Pasand">♥</button></div></div></div>
  <p class="hint" style="text-align:center">${S.deck.length} log aapke hisaab se · sunehre tag = dono ki pasand</p>`;
 $('mlNo').onclick=()=>{const sk=lget('skip',[]);sk.push(p.uid);lset('skip',sk.slice(-500));S.deck.shift();renderCard()};
 $('mlYes').onclick=()=>like(p);$('mlRep').onclick=()=>report(p.uid,null)}
async function like(p){const f=S.fb,uid=S.user.uid;$('mlYes').disabled=true;
 try{await f.setDoc(f.doc(S.db,'likes',uid+'_'+p.uid),{from:uid,to:p.uid,at:f.serverTimestamp()});S.myLikes.add(p.uid);
  let mutual=S.likedMe.has(p.uid);if(!mutual){try{mutual=(await f.getDoc(f.doc(S.db,'likes',p.uid+'_'+uid))).exists()}catch(_){mutual=false}}
  if(mutual){const users=[uid,p.uid].sort();const mid=users[0]+'_'+users[1];let exists=false;try{exists=(await f.getDoc(f.doc(S.db,'matches',mid))).exists()}catch(_){}
   if(!exists)await f.setDoc(f.doc(S.db,'matches',mid),{users,created:f.serverTimestamp(),share:{},blocked:false});
   S.deck.shift();celebrate(p,mid);return}
  S.deck.shift();renderCard();toast2('💗 Pasand bhej di. Agar unhe bhi pasand aaye to match!')}
 catch(e){toast2('Nahi hua: '+(e.code||e.message));const b=$('mlYes');if(b)b.disabled=false}}
function celebrate(p,mid){$('mlDeck').innerHTML=`<div class="card glass mlHero mlMatchFx"><div class="mlSak">🌸</div><h3>It's a match!</h3><p class="hint">Aap aur ${esc(p.name)} dono ne ek-doosre ko pasand kiya.</p><button class="cta" id="mlGoChat">BAAT SHURU KARO</button><button class="btn" id="mlMore" style="margin-top:8px;width:100%">Aur log dekho</button></div>`;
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
  box.innerHTML=q.docs.map(d=>{const x=d.data();const t=x.at&&x.at.toDate?x.at.toDate():new Date();return `<div class="msg ${x.from===S.user.uid?'u':'a'}">${esc(x.text)}<span class="t">${t.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></div>`}).join('')||'<p class="hint" style="text-align:center">Pehla message bhejo 🌸</p>';
  box.scrollTop=1e9;const seen=lget('seen',{});seen[m.id]=Math.floor(Date.now()/1000)+5;lset('seen',seen);badge()},e=>toast2('Chat: '+e.code));
 const send=async()=>{const i=$('mlIn');const t=i.value.trim();if(!t)return;i.value='';const uid=S.user.uid;
  try{await f.addDoc(f.collection(S.db,'matches',m.id,'msgs'),{from:uid,text:t.slice(0,1000),at:f.serverTimestamp()});f.updateDoc(f.doc(S.db,'matches',m.id),{last:{text:t.slice(0,80),from:uid,at:f.serverTimestamp()}}).catch(()=>{})}catch(e){i.value=t;toast2('Nahi gaya: '+e.code)}};
 $('mlSend').onclick=send;$('mlIn').onkeydown=e=>{if(e.key==='Enter')send()}}
async function block(who,mid){if(!confirm('Block karein? Ye aapko kabhi nahi dikhenge aur chat band ho jayegi.'))return;const f=S.fb,uid=S.user.uid;
 try{await f.setDoc(f.doc(S.db,'blocks',uid+'_'+who),{by:uid,who,at:f.serverTimestamp()});S.blocked.add(who);
  const id=mid||pairId(uid,who);if(S.matches.find(m=>m.id===id))await f.updateDoc(f.doc(S.db,'matches',id),{blocked:true}).catch(()=>{});
  toast2('Block ho gaya');S.deck=S.deck.filter(p=>p.uid!==who);view(mid?'matches':'discover')}catch(e){toast2('Block nahi hua: '+e.code)}}
async function report(who,mid){const reason=prompt('Kya galat hua? (jaise: fake profile, gandi baat, paise maange, 18 se kam lagta hai)');if(!reason)return;const f=S.fb;
 try{await f.addDoc(f.collection(S.db,'reports'),{by:S.user.uid,who,mid:mid||'',reason:reason.slice(0,500),at:f.serverTimestamp()});toast2('Report mil gayi. Shukriya 🌸');if(confirm('Inhe block bhi karein?'))block(who,mid)}catch(e){toast2('Report nahi gayi: '+e.code)}}

// ---------- entry ----------
window.milanOpen=async function(force){if(!root())return;if(!FB_CONFIG||!FB_CONFIG.apiKey){view('nocfg');return}
 if(S.fb&&!force){if(S.user&&S.me&&S.me.adult){if(!S.view||['loading','login','error','nocfg'].includes(S.view))view('discover')}else if(!S.user)view('login');return}
 view('loading');try{await load();if(!S.auth.currentUser)setTimeout(()=>{if(!S.user&&S.view==='loading')view('login')},2500)}catch(e){console.warn(e);view('error')}};
window.milanTool=async function(a){a=a||{};if(typeof showPage==='function')showPage('pMilan');return{ok:true,note:'Milan khul gaya. User khud profile/match/chat karega; tum sirf pyaar se guide karo aur safety yaad dilao.'}};
})();
