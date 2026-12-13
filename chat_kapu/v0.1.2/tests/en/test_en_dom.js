// Co-evolution Chat-Gate v0.1.2 EN — UI (jsdom) tests, mock fetch
const {JSDOM} = require('jsdom');
const fs = require('fs');
const FILE = '/workspace/ignis_kod_csomag/chat_kapu/co-evolution_chat_gate_v0.1.2_EN.html';
let pass=0, fail=0; const ok=(c,m)=>{c?pass++:fail++; console.log(c?'OK  ':'FAIL', m);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
process.on('uncaughtException',e=>console.log('UNCAUGHT', e && e.stack));
process.on('unhandledRejection',e=>console.log('REJ', e && e.stack));
const jres=(obj,status)=>({ok:(status||200)<400,status:status||200,json:async()=>obj,text:async()=>JSON.stringify(obj)});
const COMP=t=>jres({choices:[{message:{role:'assistant',content:t}}]});
const sseRes=t=>{const txt='data: '+JSON.stringify({choices:[{delta:{content:t}}]})+'\n\ndata: [DONE]\n\n';const bytes=new TextEncoder().encode(txt);let i=0;return {ok:true,status:200,body:{getReader:()=>({read:async()=>i++?{done:true}:{done:false,value:bytes}})},json:async()=>({}),text:async()=>txt};};
const refuse=()=>{throw new TypeError('Failed to fetch');};
const SECRET='sk-TEST-1234567890abcdef';
async function open(opts={}){
  const errors=[]; const calls=[];
  const dom=await JSDOM.fromFile(FILE,{runScripts:'dangerously',url:'http://localhost/co-evolution_chat_gate_v0.1.2_EN.html',pretendToBeVisual:true,
    beforeParse(w){
      w.addEventListener('error',e=>errors.push(String(e.error||e.message)));
      if(!w.TextEncoder){w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;}
      for(const [k,v] of Object.entries(opts.storage||{}))w.localStorage.setItem(k,v);
      w.fetch=(url,init)=>{calls.push({url:String(url),init:init||{}});return Promise.resolve().then(()=>(opts.fetch||refuse)(String(url),init||{}));};
      w.HTMLAnchorElement.prototype.click=function(){w.__download=this.download;};
      w.URL.createObjectURL=b=>{const fr=new w.FileReader();fr.onload=()=>{w.__blob=String(fr.result);};fr.readAsText(b);return 'blob:x';};
      w.URL.revokeObjectURL=()=>{};
    }});
  await sleep(150);
  return {dom,w:dom.window,d:dom.window.document,errors,calls};
}
const $= (d,id)=>d.getElementById(id);
const click=(d,id)=>$(d,id).click();
const setv=(w,d,id,v)=>{const e=$(d,id);e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}));};
async function sendText(w,d,t){setv(w,d,'input',t);$(d,'composer').dispatchEvent(new w.Event('submit',{cancelable:true,bubbles:true}));await sleep(150);}
const dataOf=w=>{try{return JSON.parse(w.localStorage.getItem('chat-kapu-v01'));}catch(e){return null;}};
const live=(reply)=>(url,init)=>{if(/\/chat\/completions$/.test(url)){let st=false;try{st=!!JSON.parse(init.body).stream;}catch(e){}return st?sseRes(reply):COMP(reply);}return refuse();};

(async()=>{
const html=fs.readFileSync(FILE,'utf8');
let T=await open();
ok(T.errors.length===0,'EN loads without JS errors '+T.errors.join(';'));
ok(T.d.documentElement.lang==='en','EN: html lang="en"');
ok(/Co-evolution Chat-Gate v0\.1\.2 EN/.test(T.d.title)&&$(T.d,'app-title').textContent==='Co-evolution Chat-Gate'&&$(T.d,'ver').textContent==='v0.1.2','EN: title, app name, version');
ok($(T.d,'slogan').textContent.indexOf('Tell it once. Never repeat yourself.')>=0&&$(T.d,'slogan').textContent.indexOf('Your computer. Your memories. No subscription.')>=0,'EN: both slogans in the header');
ok(!$(T.d,'start').hidden,'EN: start screen visible');
const labs=['go-local','go-key','go-demo'].map(id=>$(T.d,id).childNodes[0].textContent.trim());
ok(JSON.stringify(labs)===JSON.stringify(['Free, on my own computer','I have my own key','Just looking']),'EN: the three start buttons: '+labs.join(' | '));
ok($(T.d,'btn-start').textContent==='Start screen','EN: "Start screen" button');
// visible UI text has no Hungarian leftovers
const vis=[...T.d.querySelectorAll('body *')].filter(e=>!['SCRIPT','STYLE'].includes(e.tagName)).flatMap(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent)).concat([...T.d.querySelectorAll('[placeholder]')].map(e=>e.getAttribute('placeholder'))).join(' ');
ok(!/[őűŐŰ]|\b(és|nem|hogy|vagy|ezt|csak)\b/.test(vis.replace(/\[szűrő\]/g,'')),'EN: no Hungarian leftovers in visible UI text');
click(T.d,'go-demo');await sleep(30);
ok($(T.d,'start').hidden&&!$(T.d,'demo-banner').hidden&&$(T.d,'demo-banner-text').textContent.indexOf('DEMO — this is a pre-written sample, not a live AI')===0,'EN: demo banner "DEMO — this is a pre-written sample, not a live AI"');
ok(/Kate/.test($(T.d,'chat').textContent)&&!/Kata\b/.test($(T.d,'chat').textContent),'EN: demo conversation is in English (Kate)');
ok(T.d.querySelector('#chat .msg.assistant .who').textContent==='Sample AI (demo)','EN: demo speaker label');
await sendText(T.w,T.d,'Hello?');
ok(/Demo: no real reply/.test($(T.d,'chat').textContent),'EN: demo note after typing');
ok(!dataOf(T.w)||!dataOf(T.w).chats.length,'EN: demo is not saved to history');
click(T.d,'demo-exit');await sleep(20);
ok($(T.d,'demo-banner').hidden&&/Gate open/.test($(T.d,'chat').textContent),'EN: leaving the demo');
ok($(T.d,'stream').checked===true,'EN: streaming on by default');
ok($(T.d,'model').getAttribute('placeholder')==='e.g. qwen2.5:7b','EN: model placeholder');
ok($(T.d,'input').getAttribute('placeholder')==='Write something…'&&$(T.d,'send').textContent==='Send','EN: composer');
click(T.d,'btn-start');click(T.d,'go-local');await sleep(20);
const hint=$(T.d,'conn-hint').textContent;
ok(!$(T.d,'conn-hint').hidden&&/7–8 billion/.test(hint)&&/qwen2\.5:7b/.test(hint)&&/On a phone/.test(hint),'EN: local hint with 7–8B recommendation and phone note');
ok($(T.d,'preset').value==='ollama'&&$(T.d,'endpoint').value==='http://localhost:11434/v1','EN: "Free, on my own computer" selects Ollama');
ok(JSON.stringify(['nev','foglalkozas','ne_kerdezd','hang','cel'].map(k=>T.d.querySelector('label[for=p-'+k+']').textContent))===JSON.stringify(['What should it call you?','What do you do?','What should it not ask again?','What tone should it use?','What is your current goal?']),'EN: the 5 profile questions');
ok($(T.d,'btn-showprompt').textContent==='What does it know about me now?'&&$(T.d,'btn-summarize').textContent==="Shall we save today's conversation?",'EN: prompt and summary buttons');
ok(/Clean slate \(the old one is archived, not deleted\)/.test($(T.d,'btn-newchat').textContent),'EN: Clean slate button');
ok(T.errors.length===0,'EN: no JS errors in demo/start flow');
T.dom.window.close();

// live chat
T=await open({fetch:live('Hi, Kate!')});
click(T.d,'go-key');
setv(T.w,T.d,'model','qwen2.5:7b');
const P={nev:'Kate',foglalkozas:'teacher',ne_kerdezd:'compost',hang:'friendly',cel:'balcony garden'};
for(const k in P)setv(T.w,T.d,'p-'+k,P[k]);
click(T.d,'btn-showprompt');
const shown=$(T.d,'prompt-view').textContent;
ok(/You are the conversation partner in the Co-evolution Chat-Gate/.test(shown)&&['Kate','teacher','compost','friendly','balcony garden'].every(x=>shown.indexOf(x)>=0)&&/Call me: Kate/.test(shown),'"What does it know about me now?" shows the English system prompt with the 5 answers');
ok(!/Magyarul|Így szólíts/.test(shown),'EN: system prompt has no Hungarian instructions');
await sendText(T.w,T.d,'Hi');
const sent=T.calls.filter(c=>/chat\/completions$/.test(c.url))[0];
const body=JSON.parse(sent.init.body);
ok(body.messages[0].content===shown&&body.stream===true&&body.model==='qwen2.5:7b','EN: request system message identical to the shown prompt, streaming');
ok(T.d.querySelectorAll('#chat .msg').length===2&&T.d.querySelector('#chat .msg.assistant .body').textContent==='Hi, Kate!'&&T.d.querySelector('#chat .msg.user .who').textContent==='Kate'&&T.d.querySelector('#chat .msg.assistant .who').textContent==='AI','EN: reply shown, names correct');
ok(dataOf(T.w).chats[0].messages.length===2&&T.w.localStorage.getItem('chat-kapu-v01')!==null,'EN: saved under the same storage key chat-kapu-v01');
// summary
click(T.d,'btn-summarize');await sleep(200);
const sreq=T.calls.filter(c=>/chat\/completions$/.test(c.url)).slice(-1)[0];
ok(/exactly 5 short lines, in English/.test(JSON.parse(sreq.init.body).messages.slice(-1)[0].content),'EN: summary instruction asks for English');
ok(!$(T.d,'sum-box').hidden,'EN: summary preview shown');
setv(T.w,T.d,'sum-text','Kate is a teacher.\nShe likes balcony gardening.\nNo compost questions.\nFriendly tone.\nGoal: balcony garden.');
click(T.d,'sum-save');await sleep(30);
ok(/^Saved\./.test($(T.d,'sum-status').textContent)&&dataOf(T.w).mems.length===1&&dataOf(T.w).mems[0].src==='chat-kapu-v0.1','EN: summary saved, src marker unchanged (chat-kapu-v0.1)');
click(T.d,'btn-newchat');await sleep(30);
click(T.d,'btn-showprompt');
ok(/Summaries of earlier conversations/.test($(T.d,'prompt-view').textContent)&&/Kate is a teacher/.test($(T.d,'prompt-view').textContent),'EN: saved summary is in the next system prompt');
T.d.querySelector('#archive button[data-restore]').click();await sleep(30);
ok(T.d.querySelectorAll('#chat .msg').length===2,'EN: archived chat can be restored');
click(T.d,'btn-export');await sleep(80);
const ep=JSON.parse(T.w.__blob);
ok(T.w.__download==='chat-kapu-export-v0.1.2.json'&&ep.app==='chat-kapu'&&ep.version==='0.1.2','EN: export works, same format');
ok(T.errors.length===0,'EN: no JS errors in live flow');
T.dom.window.close();

// shared data: HU v0.1.2 data readable by EN
const hu={schema_version:1,chats:[{id:'c1',created:'2026-12-13T10:00:00+01:00',archived:false,messages:[{id:'m1',role:'user',content:'Szia a magyar változatból',ts:'2026-12-13T10:00:01+01:00'}]}],profile:{nev:'Kata',foglalkozas:'',ne_kerdezd:'',hang:'',cel:''},profile_alt:[],horgony:{keys:[],mems:[]},mems:[],echo:[]};
T=await open({storage:{'chat-kapu-v01':JSON.stringify(hu)}});
click(T.d,'go-demo');click(T.d,'demo-exit');await sleep(20);
ok(/Szia a magyar változatból/.test($(T.d,'chat').textContent)&&$(T.d,'p-nev').value==='Kata','EN: data saved by the Hungarian version is read (shared storage keys)');
T.dom.window.close();

// errors
T=await open({fetch:refuse});
click(T.d,'go-key');setv(T.w,T.d,'model','m');
await sendText(T.w,T.d,'Hi');
ok(!$(T.d,'help-box').hidden&&/Could not reach the model/.test($(T.d,'help-box').textContent)&&/On a phone/.test($(T.d,'help-box').textContent)&&/localhost:8000/.test($(T.d,'help-box').textContent),'EN: network/CORS help in English incl. phone note');
ok(/could not reach the model/.test($(T.d,'chat').textContent),'EN: network error message');
T.dom.window.close();
T=await open({fetch:(url)=>/chat\/completions$/.test(url)?jres({error:'bad key'},401):refuse()});
click(T.d,'go-key');setv(T.w,T.d,'model','m');setv(T.w,T.d,'apikey',SECRET);
await sendText(T.w,T.d,'Hi');
ok(/rejected the key \(401\)/.test($(T.d,'chat').textContent),'EN: 401 message');
const allk=[];for(const s of [T.w.localStorage,T.w.sessionStorage])for(let i=0;i<s.length;i++)allk.push(s.getItem(s.key(i)));
ok(!allk.some(v=>String(v).indexOf(SECRET)>=0),'EN: API key stays in memory by default');
T.dom.window.close();
T=await open({fetch:(url)=>/chat\/completions$/.test(url)?jres({error:'rate'},429):refuse()});
click(T.d,'go-key');setv(T.w,T.d,'model','m');
await sendText(T.w,T.d,'Hi');
ok(/returned an error \(429\)/.test($(T.d,'chat').textContent),'EN: 429 message');
T.dom.window.close();

// probe found
T=await open({fetch:(url,init)=>{if(url==='http://localhost:11434/v1/models'&&!init.mode)return jres({data:[{id:'qwen2.5:7b'}]});return refuse();}});
ok(!$(T.d,'probe-found').hidden&&/I found an AI running on your computer: Ollama \(qwen2\.5:7b\)/.test($(T.d,'probe-found-text').textContent),'EN: auto-probe message');
click(T.d,'probe-start');await sleep(30);
ok($(T.d,'start').hidden&&$(T.d,'model').value==='qwen2.5:7b','EN: one-click start');
T.dom.window.close();

// hygiene
ok(!/<script[^>]+src=|<link[^>]+href=/i.test(html),'EN: fully offline, no external scripts');
ok(html.indexOf("LS_DATA='chat-kapu-v01'")>0&&html.indexOf("SUMMARY_SOURCE='chat-kapu-v0.1'")>0,'EN: storage keys and src marker unchanged');
ok(!/Parázs|IBAN|Revolut/i.test(html)&&!/[\w.+-]+@[\w-]+\.[\w.]+/.test(html),'EN: no personal data');
const vers=[...new Set((html.match(/v?\b0\.\d+(\.\d+)?\b/g)||[]))].map(x=>x.replace(/^v/,''));
ok(vers.every(v=>v==='0.1.2'||v==='0.3'||v==='0.1'),'EN: version numbers 0.1.2 (0.3 compat, 0.1 storage/src markers): '+vers.join(','));

console.log('EN    OK='+pass+' FAIL='+fail);
process.exit(0);
})().catch(e=>{console.log('UNCAUGHT',e&&e.stack);process.exit(1);});

