// Shizuka v10.0 · Wake word: "Shizuka" bolo to call shuru. "bachao / help me / madad karo" -> Raksha SOS. "contacts badlo" -> khaas log.
// Call ke dauraan ye band rehta hai (mic Gemini ke paas hota hai); tab ye shabd call ki transcription se pakde jaate hain.
(function(){
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const WAKE=/(shi?[sz]h?u+ka|shiz|sizuka|shijuka|शिज़ुका|शिजुका|सिजुका|सिज़ुका|शीजुका|शिज़ूका)/i;
const CONTACTS=/(contacts? badlo|contact change|kontact badlo|कॉन्टैक्ट बदलो|कांटेक्ट बदलो|संपर्क बदलो)/i;
let rec=null,want=false,busy=false,lastStart=0,paused=false;
const A=()=>window.ShzApp||{};
function ok(){return SR&&!isIOS&&want&&!paused&&!busy&&!document.hidden&&!(A().inCall&&A().inCall())&&localStorage.getItem('shz10_wakeOff')!=='1'}
function start(){if(!ok())return;if(Date.now()-lastStart<1500){setTimeout(start,1600);return}lastStart=Date.now();
 try{rec=new SR();rec.lang='hi-IN';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=3;
  rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)for(let k=0;k<e.results[i].length;k++){const t=e.results[i][k].transcript||'';
   if(window.Raksha&&window.Raksha.HELP.test(t)){stop(true);window.Raksha.open('voice');return}
   if(CONTACTS.test(t)){stop(true);A().editContacts&&A().editContacts();return}
   if(WAKE.test(t)&&!/bye|बाय/i.test(t)){stop(true);A().startCall&&A().startCall('wake');return}}};
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')want=false};
  rec.onend=()=>{busy=false;rec=null;document.body.classList.remove('wakeOn');if(ok())setTimeout(start,400)};
  rec.start();busy=true;document.body.classList.add('wakeOn')}catch(e){busy=false}}
function stop(keepWant){if(!keepWant)want=false;document.body.classList.remove('wakeOn');try{rec&&rec.abort()}catch(_){}rec=null;busy=false}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(start,500)});
window.ShzWake={supported:!!SR&&!isIOS,start(){want=true;paused=false;start()},stop(){stop(false)},pause(){paused=true;stop(true)},resume(){paused=false;want=true;setTimeout(start,800)},WAKE,CONTACTS};
})();
