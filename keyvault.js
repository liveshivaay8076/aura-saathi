// Shizuka v10.0 · Key suraksha: Gemini key AES-GCM se encrypt. Encrypt karne wali key non-extractable hai aur IndexedDB mein rehti hai.
// Code mein koi API key nahi hai. User apni key Settings mein daalta hai.
(function(){
const DB='shizuka10',ST='kv';
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function get(k){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction(ST,'readonly').objectStore(ST).get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error)})}
async function put(k,v){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction(ST,'readwrite');t.objectStore(ST).put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function del(k){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction(ST,'readwrite');t.objectStore(ST).delete(k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function master(){let k=await get('mk');if(!k){k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await put('mk',k)}return k}
let cache=null;
const V={
  async save(plain){plain=String(plain||'').trim();if(!plain){await del('gk');cache='';return}
    const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await master(),new TextEncoder().encode(plain));
    await put('gk',{iv,ct});cache=plain},
  async load(){if(cache!==null)return cache;try{const r=await get('gk');if(!r){cache='';return ''}
    const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv},await master(),r.ct);cache=new TextDecoder().decode(pt);return cache}catch(e){console.warn('key load',e);cache='';return ''}},
  async has(){return !!(await V.load())},
  // purani v9 plain key ko encrypt karke localStorage se hatao
  async migrate(){try{const raw=localStorage.getItem('aura2_profile');if(!raw)return false;const p=JSON.parse(raw);const k=(p&&(p.key||p.key2))||'';
    if(k&&!(await V.has()))await V.save(k);
    if(p){delete p.key;delete p.key2;localStorage.setItem('aura2_profile',JSON.stringify(p))}return !!k}catch(e){return false}},
  get,put,del,
  async wipe(){cache=null;try{(await idb()).close()}catch(_){}await new Promise(r=>{const q=indexedDB.deleteDatabase(DB);q.onsuccess=q.onerror=q.onblocked=()=>r()})}
};
window.ShzVault=V;
})();
