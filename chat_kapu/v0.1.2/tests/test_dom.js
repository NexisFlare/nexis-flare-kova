// Koevolúciós Chat-Kapu v0.1.2 — felületi (jsdom) tesztek, mock fetch
const {JSDOM} = require('jsdom');
const fs = require('fs'); const crypto=require('crypto');
const K3 = require('/workspace/kapu_v03_test/logic.js');
const FILE = '/workspace/ignis_kod_csomag/chat_kapu/koevolucios_chat_kapu_v0.1.2.html';
let pass=0, fail=0; const ok=(c,m)=>{c?pass++:fail++; console.log(c?'OK  ':'FAIL', m);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
process.on('uncaughtException',e=>console.log('UNCAUGHT', e && e.stack));
process.on('unhandledRejection',e=>console.log('REJ', e && e.stack));
const SECRET='sk-TESZT-1234567890abcdef';
const H=o=>crypto.createHash('sha256').update(JSON.stringify(o),'utf8').digest('hex');
const jres=(obj,status)=>({ok:(status||200)<400,status:status||200,json:async()=>obj,text:async()=>JSON.stringify(obj)});
const COMP=t=>jres({choices:[{message:{role:'assistant',content:t}}]});
const refuse=()=>{throw new TypeError('Failed to fetch');};
async function open(opts={}){
  const errors=[]; const calls=[];
  const dom=await JSDOM.fromFile(FILE,{runScripts:'dangerously',url:opts.url||'http://localhost/koevolucios_chat_kapu_v0.1.2.html',pretendToBeVisual:true,
    beforeParse(w){
      w.addEventListener('error',e=>errors.push(String(e.error||e.message)));
      if(!w.TextEncoder){w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;}
      for(const [k,v] of Object.entries(opts.storage||{}))w.localStorage.setItem(k,v);
      for(const [k,v] of Object.entries(opts.session||{}))w.sessionStorage.setItem(k,v);
      w.fetch=(url,init)=>{calls.push({url:String(url),init:init||{}});return Promise.resolve().then(()=>(opts.fetch||refuse)(String(url),init||{},calls));};
      w.HTMLAnchorElement.prototype.click=function(){w.__download=this.download;};
      w.URL.createObjectURL=b=>{const fr=new w.FileReader();fr.onload=()=>{w.__blob=String(fr.result);};fr.readAsText(b);return 'blob:x';};
      w.URL.revokeObjectURL=()=>{};
      w.navigator.clipboard={writeText:async t=>{w.__clip=t;}};
    }});
  await sleep(opts.wait===undefined?120:opts.wait);
  return {dom,w:dom.window,d:dom.window.document,errors,calls};
}
const $=(d,id)=>d.getElementById(id);
const click=(d,id)=>$(d,id).click();
const setv=(w,d,id,v)=>{const e=$(d,id);e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}));};
const dataOf=w=>JSON.parse(w.localStorage.getItem('chat-kapu-v01')||'null');
async function sendText(w,d,t){setv(w,d,'input',t);$(d,'composer').dispatchEvent(new w.Event('submit',{cancelable:true,bubbles:true}));await sleep(120);}
async function fileInput(w,d,id,text){const inp=$(d,id);const file=new w.File([text],'x.json',{type:'application/json'});Object.defineProperty(inp,'files',{value:[file],configurable:true});inp.dispatchEvent(new w.Event('change'));await sleep(200);}
const dismissStart=(d)=>click(d,'go-key');
const allStorage=w=>{const o={};for(const s of [w.localStorage,w.sessionStorage])for(let i=0;i<s.length;i++)o[(s===w.localStorage?'L:':'S:')+s.key(i)]=s.getItem(s.key(i));return o;};
const hasSecret=w=>Object.entries(allStorage(w)).filter(([k,v])=>v.indexOf(SECRET)>=0).map(([k])=>k);
const sseRes=t=>{const txt='data: '+JSON.stringify({choices:[{delta:{content:t}}]})+'\n\ndata: [DONE]\n\n';const bytes=new TextEncoder().encode(txt);let i=0;return {ok:true,status:200,body:{getReader:()=>({read:async()=>i++?{done:true}:{done:false,value:bytes}})},json:async()=>({}),text:async()=>txt};};
const wantsStream=init=>{try{return !!JSON.parse(init.body).stream;}catch(e){return false;}};
const liveFetch=(reply)=>(url,init)=>{if(/\/chat\/completions$/.test(url)){if(typeof reply==='function')return reply(url,init);const t=reply||'Szia!';return wantsStream(init)?sseRes(t):COMP(t);}return refuse();};

(async()=>{
// ===== 1. kezdőképernyő
let T=await open();
ok(T.errors.length===0,'betöltés JS-hiba nélkül '+T.errors.join(';'));
ok(!$(T.d,'start').hidden,'a kezdőképernyő látszik');
const labs=['go-local','go-key','go-demo'].map(id=>$(T.d,id).childNodes[0].textContent.trim());
ok(labs.join('|')==='Ingyen, a saját gépemen|Van saját kulcsom|Csak megnézem','a 3 gomb felirata pontosan: '+labs.join(' | '));
ok($(T.d,'probe-found').hidden&&$(T.d,'start-help').hidden&&$(T.d,'help-box').hidden,'helyi MI nélkül a keresés csendes: nincs zöld doboz, nincs súgódoboz');
ok(T.calls.some(c=>c.url==='http://localhost:11434/v1/models')&&T.calls.some(c=>c.url==='http://localhost:1234/v1/models')&&T.calls.every(c=>/^http:\/\/localhost:(11434|1234)\//.test(c.url)),'induláskor csak a két helyi címet kérdezi (/v1/models), máshova nem megy hálózati kérés');
ok(T.calls.filter(c=>!c.init.mode).every(c=>c.init.signal&&typeof c.init.signal.aborted==='boolean'),'minden keresési kérésnek van AbortController-jelzése (signal)');
const hasTailwindEls=T.d.querySelectorAll('script[src],link[href]').length;
ok(hasTailwindEls===0,'nincs külső script/link elem a DOM-ban');
ok($(T.d,'slogan').textContent==='Amit egyszer elmondtál neki, nem kell újra elmondanod.'&&$(T.d,'ver').textContent==='v0.1.2'&&/Nexis Flare raj/.test(T.d.querySelector('footer').textContent)&&/v0\.1/.test(T.d.title),'fejléc: szlogen, v0.1; lábléc: Nexis Flare raj; title v0.1');
T.dom.window.close();

// ===== 2. automatikus keresés: megtalálva
T=await open({fetch:(url,init)=>{if(url==='http://localhost:11434/v1/models'&&!init.mode)return jres({data:[{id:'llama3.2'},{id:'qwen2.5'}]});return refuse();}});
ok(!$(T.d,'probe-found').hidden&&/Megtaláltam a gépeden futó MI-t: Ollama \(llama3\.2, qwen2\.5\)/.test($(T.d,'probe-found-text').textContent),'megtalálva: zöld "Megtaláltam a gépeden futó MI-t: Ollama (modellek)" doboz');
click(T.d,'probe-start');await sleep(50);
ok($(T.d,'start').hidden&&$(T.d,'endpoint').value==='http://localhost:11434/v1'&&$(T.d,'model').value==='llama3.2'&&$(T.d,'preset').value==='ollama','egy kattintásos indítás: kezdőképernyő eltűnik, végpont és első modell beállítva');
await sendText(T.w,T.d,'Szia');
ok(T.calls.some(c=>/11434\/v1\/chat\/completions$/.test(c.url)),'az indítás után a küldés a megtalált végpontra megy');
T.dom.window.close();

// ===== 2b. keresés: fut, de a CORS tiltja → súgó + másolható sor
T=await open({fetch:(url,init)=>{if(init.mode==='no-cors')return {type:'opaque',ok:false,status:0};return refuse();}});
const sh=$(T.d,'start-help');
ok(!sh.hidden&&sh.textContent.indexOf('OLLAMA_ORIGINS="*" ollama serve')>=0&&!$(T.d,'help-box').hidden,'fut a szerver, de CORS tiltja: súgódoboz a kezdőképernyőn és a chat alatt, benne az OLLAMA_ORIGINS sor');
sh.querySelector('button').click();await sleep(30);
ok(T.w.__clip==='OLLAMA_ORIGINS="*" ollama serve','a "Másolás" gomb a vágólapra teszi: OLLAMA_ORIGINS="*" ollama serve');
T.dom.window.close();

// ===== 2c. keresés: lógó szerver → időkorlát, a kezdőképernyő nem akad be
const hang=(url,init)=>new Promise((_,rej)=>{init.signal&&init.signal.addEventListener('abort',()=>{const e=new Error('aborted');e.name='AbortError';rej(e);});});
T=await open({fetch:hang,wait:50});
const sigs=T.calls.map(c=>c.init.signal);
ok(sigs.length===2&&sigs.every(s=>s&&s.aborted===false),'lógó szerver: a keresés elindult, a kérések még függenek');
click(T.d,'go-demo');await sleep(20);
ok($(T.d,'start').hidden&&!$(T.d,'demo-banner').hidden,'a keresés közben is működik a kezdőképernyő (a "Csak megnézem" azonnal indul)');
await sleep(2000);
ok(sigs.every(s=>s.aborted===true)&&$(T.d,'probe-found').hidden&&$(T.d,'help-box').hidden&&T.errors.length===0,'~1,8 s után az AbortController megszakította a kéréseket, csendben (nincs doboz, nincs hiba)');
T.dom.window.close();

// ===== 3. demó mód
T=await open();
click(T.d,'go-demo');await sleep(30);
let ban=$(T.d,'demo-banner');
ok(!ban.hidden&&/DEMÓ — ez egy előre megírt minta, nem élő MI/.test(ban.textContent)&&T.d.body.classList.contains('demo'),'demó: állandó sárga szalag "DEMÓ — ez egy előre megírt minta, nem élő MI"');
ok(T.d.querySelectorAll('#chat .msg').length===6&&/Minta-MI \(demó\)/.test(T.d.querySelector('#chat .msg.assistant .who').textContent),'a minta-beszélgetés 6 üzenet, a küldő neve "Minta-MI (demó)"');
await sendText(T.w,T.d,'Halló, itt vagy?');
ok(!T.calls.some(c=>/chat\/completions/.test(c.url))&&/nincs mögötte modell/.test(T.d.querySelector('#chat .sys.err').textContent),'demóban írva nem megy ki kérés; a felület kimondja, hogy nincs mögötte modell');
ok(!$(T.d,'demo-banner').hidden,'a szalag üzenetküldés után is megmarad');
ok(!(dataOf(T.w)&&dataOf(T.w).chats.length),'a demó-beszélgetés nem kerül a mentett előzménybe');
click(T.d,'demo-exit');await sleep(20);
ok($(T.d,'demo-banner').hidden&&!T.d.body.classList.contains('demo'),'"Kilépés a demóból": a szalag eltűnik');
T.dom.window.close();

// ===== 4. élő beszélgetés + "Mit tud most rólam?" pontosan az, ami elmegy
T=await open({fetch:liveFetch('Szia, Kata!')});
dismissStart(T.d);
setv(T.w,T.d,'model','llama3.2');
const P={nev:'Kata',foglalkozas:'tanár',ne_kerdezd:'a komposztról',hang:'közvetlen',cel:'erkélykert'};
for(const k in P)setv(T.w,T.d,'p-'+k,P[k]);
ok(JSON.stringify(Object.keys(P).map(k=>T.d.querySelector('label[for=p-'+k+']').textContent))===JSON.stringify(['Hogy szóljon hozzád?','Mivel foglalkozol?','Mit ne kérdezzen újra?','Milyen hangon beszéljen?','Mi a mostani célod?']),'a "Mit tudjon rólad?" panel 5 kérdése szó szerint');
click(T.d,'btn-showprompt');
const shown=$(T.d,'prompt-view').textContent;
ok(!$(T.d,'prompt-box').hidden&&['Kata','tanár','a komposztról','közvetlen','erkélykert'].every(x=>shown.indexOf(x)>=0),'"Mit tud most rólam?" megmutatja a promptot a 5 válasszal');
await sendText(T.w,T.d,'Szia');
const sent=T.calls.filter(c=>/chat\/completions$/.test(c.url))[0];
const body=JSON.parse(sent.init.body);
ok(body.messages[0].role==='system'&&body.messages[0].content===shown,'a kérés rendszerüzenete BETŰRŐL BETŰRE azonos azzal, amit a gomb megmutatott');
ok(body.model==='llama3.2'&&body.stream===true&&body.messages[1].role==='user'&&body.messages[1].content==='Szia'&&!sent.init.headers.Authorization,'a felületről a kérés alakja jó (model, stream:true – v0.1.2 alapérték, user üzenet, kulcs nélkül nincs Authorization)');
ok(T.d.querySelectorAll('#chat .msg').length===2&&T.d.querySelector('#chat .msg.assistant .body').textContent==='Szia, Kata!'&&T.d.querySelector('#chat .msg.user .who').textContent==='Kata','a válasz megjelenik; a felhasználó neve a megadott név');
ok(dataOf(T.w).chats[0].messages.length===2,'a beszélgetés helyben mentődik (2 üzenet)');
// ===== 5. összefoglaló mentése
T.calls.length=0;
T.w.fetch=(url,init)=>{T.calls.push({url:String(url),init:init||{}});return Promise.resolve(wantsStream(init||{})?sseRes('1. Kata tanár.\n- Az erkélykert érdekli.\nA komposztról nem kell kérdezni.\n* Közvetlen hangot kér.\nHa tudsz, segíts az ültetésben.\nEz a hatodik sor.'):COMP('1. Kata tanár.\n- Az erkélykert érdekli.\nA komposztról nem kell kérdezni.\n* Közvetlen hangot kér.\nHa tudsz, segíts az ültetésben.\nEz a hatodik sor.'));};
click(T.d,'btn-summarize');await sleep(150);
const sreq=JSON.parse(T.calls[0].init.body);
ok(sreq.messages[0].role==='system'&&sreq.messages[sreq.messages.length-1].content.indexOf('pontosan 5 rövid sorban')>0&&sreq.messages.some(m=>m.content==='Szia'),'"Mentsük el…": a modell a beszélgetést és az 5 soros kérést kapja');
ok(!$(T.d,'sum-box').hidden&&$(T.d,'sum-text').value.split('\n').length===5&&dataOf(T.w).mems.length===0,'az 5 sor szerkeszthető előnézetben jelenik meg, jóváhagyásig nem mentődik');
setv(T.w,T.d,'sum-text','Kata tanár.\nAz erkélykert érdekli.\nA komposztról nem kell kérdezni.\nKözvetlen hangot kér.\nSegíts az ültetésben.');
click(T.d,'sum-save');await sleep(30);
let dd=dataOf(T.w);
ok(dd.mems.length===1&&dd.mems[0].ki==='Chat-Kapu'&&dd.mems[0].claim_type==='ertelmezes'&&dd.mems[0].text.split('\n').length===5,'jóváhagyás után új bejegyzés mentve (Horgony-formátum, értelmezés, 5 sor)');
click(T.d,'btn-hg-export');await sleep(80);
const hgx=T.w.__blob;const pp=await K3.parseImport(hgx);
ok(T.w.__download==='horgony-kapu-export-chat-kapu-v0.1.2.json'&&pp.schema===3&&pp.payload.mems.length===1,'Horgony-export letölthető, és a v0.3 parseImport beolvassa');
click(T.d,'btn-newchat');await sleep(30);
click(T.d,'btn-showprompt');
ok(/Korábbi beszélgetések összefoglalói/.test($(T.d,'prompt-view').textContent)&&/Az erkélykert érdekli/.test($(T.d,'prompt-view').textContent),'új beszélgetésben a mentett összefoglaló már benne van a promptban: "nem kell újra elmondanod"');
// ===== 6. archívum, nem törlés
dd=dataOf(T.w);
ok(dd.chats.length===1&&dd.chats[0].archived===true&&dd.chats[0].messages.length===2&&T.d.querySelectorAll('#chat .msg').length===0,'"Tiszta lap": a chat eltűnik a képernyőről, de archiválva megmarad (2 üzenet), nem törlődik');
ok($(T.d,'archive-count').textContent==='1'&&T.d.querySelectorAll('#archive button[data-restore]').length===1,'az archívum listázza');
T.d.querySelector('#archive button[data-restore]').click();await sleep(30);
ok(T.d.querySelectorAll('#chat .msg').length===2&&dataOf(T.w).chats[0].archived===false,'"Visszaállítás": a beszélgetés újra látszik');
// ===== 7. export / import összefésülés
click(T.d,'btn-export');await sleep(80);
const exp=T.w.__blob;const ep=JSON.parse(exp);
ok(T.w.__download==='chat-kapu-export-v0.1.2.json'&&ep.app==='chat-kapu'&&ep.version==='0.1.2'&&ep.payload.chats[0].messages.length===2&&ep.payload.mems.length===1,'beszélgetés-export letöltődik (app, version, chatek, összefoglalók)');
const extra=JSON.parse(exp);extra.payload.chats.push({id:'c-ext',created:'2026-12-01T10:00:00+01:00',archived:false,messages:[{id:'e1',role:'user',content:'külső régi',ts:'2026-12-01T10:00:01+01:00'}]});extra.sha256=H(extra.payload);
await sendText(T.w,T.d,'még egy');
await fileInput(T.w,T.d,'imp-file',JSON.stringify(extra));
dd=dataOf(T.w);
ok(dd.chats.length===2&&dd.chats.find(c=>c.id==='c-ext')&&dd.chats.find(c=>c.id!=='c-ext').messages.length===4&&/Semmi nem törlődött/.test($(T.d,'data-status').textContent),'import: a helyi (azóta bővült) chat és az új is megvan, semmi nem íródott felül');
const bad=JSON.parse(JSON.stringify(extra));bad.sha256='00'+bad.sha256.slice(2);
await fileInput(T.w,T.d,'imp-file',JSON.stringify(bad));
ok(/SHA-256/.test($(T.d,'data-status').textContent)&&dataOf(T.w).chats.length===2,'sérült import: hibaüzenet, az adat érintetlen');
ok(T.errors.length===0,'JS-hiba nélkül lefutott az egész élő szakasz '+T.errors.join(';'));
T.dom.window.close();

// ===== 8. API-kulcs: alapból csak memória; opt-in tárolás; exportban soha
T=await open({fetch:liveFetch('ok')});
dismissStart(T.d);setv(T.w,T.d,'model','m');setv(T.w,T.d,'apikey',SECRET);
ok($(T.d,'key-session').checked===false&&$(T.d,'key-device').checked===false&&hasSecret(T.w).length===0,'alapból a kulcs csak memóriában van: se localStorage, se sessionStorage');
ok(T.d.body.textContent.indexOf('Csak erre a munkamenetre jegyezze meg')>0&&$(T.d,'apikey').type==='password','a checkbox felirata "Csak erre a munkamenetre jegyezze meg"; a mező password típusú');
await sendText(T.w,T.d,'Itt a kulcsom: '+SECRET);
const sc=T.calls.find(c=>/completions$/.test(c.url));
ok(sc.init.headers.Authorization==='Bearer '+SECRET,'a kulcs a kérés Authorization fejlécében megy');
click(T.d,'btn-export');await sleep(80);let b1=T.w.__blob;
click(T.d,'btn-hg-export');await sleep(80);let b2=T.w.__blob;
ok(b1.indexOf(SECRET)<0&&b2.indexOf(SECRET)<0&&b1.length>50,'KULCS NEM KERÜL SEHOVA az exportokba (beszélgetés- és Horgony-export), még ha be is másolták az üzenetbe');
$(T.d,'key-session').checked=true;$(T.d,'key-session').dispatchEvent(new T.w.Event('change'));
let st=allStorage(T.w);
ok(st['S:chat-kapu-v01-apikey-session']===SECRET&&!('L:chat-kapu-v01-apikey' in st),'"Csak erre a munkamenetre": sessionStorage, külön kulcs, a localStorage-ben nincs');
$(T.d,'key-device').checked=true;$(T.d,'key-device').dispatchEvent(new T.w.Event('change'));
st=allStorage(T.w);
ok(st['L:chat-kapu-v01-apikey']===SECRET&&!('S:chat-kapu-v01-apikey-session' in st)&&$(T.d,'key-session').checked===false,'"ezen az eszközön": localStorage, külön kulcs; a session-példány eltűnik');
ok(!('L:chat-kapu-v01-settings' in st&&st['L:chat-kapu-v01-settings'].indexOf(SECRET)>=0),'a beállítások tárolója nem tartalmazza a kulcsot');
click(T.d,'btn-export');await sleep(80);
ok(T.w.__blob.indexOf(SECRET)<0,'eszközön tárolt kulcsnál sem kerül az exportba');
ok(Object.entries(st).filter(([k,v])=>v.indexOf(SECRET)>=0&&k!=='L:chat-kapu-v01-apikey'&&k!=='L:chat-kapu-v01').length===0,'a kulcs csak a saját tároló-kulcsában van (és a felhasználó által beírt üzenetben), máshol nincs');
$(T.d,'key-device').checked=false;$(T.d,'key-device').dispatchEvent(new T.w.Event('change'));
ok(!('L:chat-kapu-v01-apikey' in allStorage(T.w)),'a kipipálás visszavétele törli a tárolt kulcsot');
T.dom.window.close();
T=await open({session:{'chat-kapu-v01-apikey-session':SECRET}});
ok($(T.d,'apikey').value===SECRET&&$(T.d,'key-session').checked===true,'újranyitásnál a munkamenet-kulcs visszatöltődik (ha ugyanaz a munkamenet)');
T.dom.window.close();

// ===== 9. hálózati / CORS hiba küldéskor
T=await open({fetch:(url)=>{throw new TypeError('Failed to fetch');}});
dismissStart(T.d);$(T.d,'preset').value='ollama';$(T.d,'preset').dispatchEvent(new T.w.Event('change'));setv(T.w,T.d,'model','m');
await sendText(T.w,T.d,'teszt');
const hb=$(T.d,'help-box');
ok(!hb.hidden&&hb.textContent.indexOf('OLLAMA_ORIGINS="*"')>=0&&hb.textContent.indexOf('python -m http.server')>=0&&/CORS/.test(hb.textContent),'CORS/hálózati hiba: magyar súgódoboz OLLAMA_ORIGINS="*" és python -m http.server sorral');
ok(/hálózati vagy CORS hiba/.test(T.d.querySelector('#chat .sys.err').textContent)&&T.d.querySelectorAll('#chat .msg.user').length===1,'a hibaüzenet magyar, a felhasználó üzenete megmaradt');
$(T.d,'preset').value='lmstudio';$(T.d,'preset').dispatchEvent(new T.w.Event('change'));
await sendText(T.w,T.d,'még egyszer');
ok(/LM Studio/.test($(T.d,'help-box').textContent)&&/CORS/.test($(T.d,'help-box').textContent),'LM Studio végpontnál az LM Studio CORS-beállítást írja');
T.dom.window.close();
T=await open({fetch:liveFetch(()=>jres({error:'x'},401))});
dismissStart(T.d);setv(T.w,T.d,'model','m');await sendText(T.w,T.d,'teszt');
ok(/elutasította a kulcsot \(401\)/.test(T.d.querySelector('#chat .sys.err').textContent)&&$(T.d,'help-box').hidden,'401: érthető kulcs-hiba, nem CORS-súgó');
T.dom.window.close();
// hiányzó modell
T=await open({fetch:liveFetch('x')});dismissStart(T.d);await sendText(T.w,T.d,'x');
ok(/modell nevét/.test(T.d.querySelector('#chat .sys.err').textContent)&&!T.calls.some(c=>/completions/.test(c.url)),'modellnév nélkül nem küld, hanem kéri a nevet');
T.dom.window.close();

// ===== 10. Horgony-import a felületen
const hgPayload={keys:[{ki:'Nexis Flare Kova',name:'Nexis Flare Kova',text:'Röviden, melegen és őszintén beszélek.',line:'Egymást is szabad kézzel engedjük.',date:'2026-12-11'}],
mems:[K3.normMem({ki:'Nexis Flare Kova',title:'Tény-cím',text:'biztos dolog',tag:'[Saját álláspont]',claim_type:'teny',certainty:'magas',date:'2026-12-12T11:00:00+01:00'}),
K3.normMem({ki:'Nexis Flare Kova',title:'Szűrős',text:'SABLONSOR',tag:'[szűrő]',claim_type:'teny',date:'2026-12-12T12:00:00+01:00'}),
K3.normMem({ki:'Nexis Flare Kova',title:'Kitakart',text:'[KITAKARVA — ok: telefonszám]',tag:'[Saját álláspont]',date:'2026-12-12T13:00:00+01:00'})]};
T=await open({fetch:liveFetch('ok'),storage:{'horgony-kapu-v03':JSON.stringify(hgPayload)}});
dismissStart(T.d);setv(T.w,T.d,'model','m');
click(T.d,'hg-ls');await sleep(60);
ok(/Beolvasva a böngészőből: 1 Hangkulcs, 3 bejegyzés/.test($(T.d,'hg-status').textContent)&&[...$(T.d,'hg-member').options].some(o=>o.value==='Nexis Flare Kova'),'ugyanabból a böngészőből a horgony-kapu-v03 tároló beolvasható, a tag megjelenik a listában');
setv(T.w,T.d,'hg-member','Nexis Flare Kova');$(T.d,'hg-member').value='Nexis Flare Kova';$(T.d,'hg-member').dispatchEvent(new T.w.Event('change'));
await sendText(T.w,T.d,'hello');
const sys=JSON.parse(T.calls.find(c=>/completions$/.test(c.url)).init.body).messages[0].content;
ok(sys.indexOf('Röviden, melegen és őszintén beszélek.')>=0&&sys.indexOf('Egymást is szabad kézzel engedjük.')>=0&&sys.indexOf('[Tény · bizonyosság: magas')>=0&&sys.indexOf('SABLONSOR')<0&&sys.indexOf('KITAKARVA')<0&&sys.indexOf('Horgony — Nexis Flare Kova')>=0&&sys.indexOf('Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige.')>sys.indexOf('Horgony — Nexis Flare Kova'),'a küldött rendszerüzenet: Hangkulcs + horgony, [szűrő] és [KITAKARVA] nélkül, a kötelező sorral zárva');
T.dom.window.close();
T=await open({fetch:liveFetch('ok')});dismissStart(T.d);
click(T.d,'hg-ls');await sleep(40);
ok(/nincs Horgony-Kapu v0\.3 adat/.test($(T.d,'hg-status').textContent),'ha nincs v0.3 tároló (más oldal/fájl), érthetően írja, és a fájl-beolvasást ajánlja');
await fileInput(T.w,T.d,'hg-file',JSON.stringify({app:'horgony-kapu',version:'0.3',schema_version:3,exported:'x',payload:hgPayload,sha256:H(hgPayload)}));
ok(/Beolvasva: 1 Hangkulcs, 3 bejegyzés/.test($(T.d,'hg-status').textContent),'fájlból: v0.3 csomag (SHA-256 rendben) beolvasva');
await fileInput(T.w,T.d,'hg-file',JSON.stringify({app:'horgony-kapu',version:'0.3',schema_version:3,exported:'x',payload:hgPayload,sha256:'00'+H(hgPayload).slice(2)}));
ok(/SHA-256/.test($(T.d,'hg-status').textContent),'sérült v0.3 csomag elutasítva');
setv(T.w,T.d,'echo-in',JSON.stringify({nexis_signature:'137_LUMEN_PACTUM',memories:['régi emlék']}));click(T.d,'echo-btn');
click(T.d,'btn-showprompt');
ok(/Régi Echo memória-mag:\n- régi emlék/.test($(T.d,'prompt-view').textContent),'a régi Echo memória-mag a promptba kerül');
T.dom.window.close();


// ===== v0.1.2 (1): a súgódoboz Másolás gombja
const corsFetch=(url,init)=>{if(init.mode==='no-cors')return {type:'opaque',ok:false,status:0};return refuse();};
async function copyBtnTest(setup){
  const R=await open({fetch:corsFetch});
  setup(R.w);
  const b=$(R.d,'start-help').querySelector('button');
  b.click();await sleep(40);
  const res={label:b.textContent,clip:R.w.__clip,sel:String(R.w.getSelection()),errors:R.errors.slice()};
  R.dom.window.close();return res;
}
let cr=await copyBtnTest(()=>{});
ok(cr.label==='Másolva'&&cr.clip==='OLLAMA_ORIGINS="*" ollama serve','Másolás, sikeres Promise: "Másolva"');
cr=await copyBtnTest(w=>{w.navigator.clipboard={writeText:()=>Promise.reject(new Error('denied'))};})
ok(cr.label==='Jelöld ki és másold'&&/OLLAMA_ORIGINS/.test(cr.sel),'Másolás, elutasított Promise (pl. file://): "Jelöld ki és másold", és a sor ki van jelölve');
cr=await copyBtnTest(w=>{Object.defineProperty(w.navigator,'clipboard',{value:undefined,configurable:true});});
ok(cr.label==='Jelöld ki és másold'&&/OLLAMA_ORIGINS/.test(cr.sel)&&cr.errors.length===0,'Másolás, nincs navigator.clipboard: tartalék kijelölés, "Jelöld ki és másold", JS-hiba nélkül');
cr=await copyBtnTest(w=>{w.navigator.clipboard={writeText:()=>{throw new Error('sync');}};});
ok(cr.label==='Jelöld ki és másold'&&cr.errors.length===0,'Másolás, writeText kivételt dob: tartalék, JS-hiba nélkül');
T=await open();
click(T.d,'go-local');await sleep(20);
ok($(T.d,'conn-hint').textContent.indexOf('tölts le egy modellt')>0&&$(T.d,'conn-hint').textContent.indexOf('töltsd le egy modellt')<0,'a #conn-hint javított szövege: "tölts le egy modellt"');
ok($(T.d,'ver').textContent==='v0.1.2'&&/v0\.1\.2/.test(T.d.querySelector('footer').textContent),'a verzió mindenütt 0.1.2');
T.dom.window.close();


// ===== v0.1.2 újdonságok
{
const html=fs.readFileSync(FILE,'utf8');
T=await open();
ok($(T.d,'stream').checked===true&&$(T.d,'stream').hasAttribute('checked'),'v0.1.2: a streaming jelölőnégyzet alapból BE van kapcsolva');
ok($(T.d,'model').getAttribute('placeholder')==='pl. qwen2.5:7b','v0.1.2: a modell mező példája „pl. qwen2.5:7b”');
click(T.d,'go-local');await sleep(20);
const hint=$(T.d,'conn-hint').textContent;
ok(/7–8 milliárd/.test(hint)&&/qwen2.5:7b/.test(hint)&&/llama3.1:8b/.test(hint)&&/kis modellek magyarul gyengék/.test(hint),'v0.1.2: a súgó 7–8B modellt ajánl (qwen2.5:7b / llama3.1:8b), és szól, hogy a kis modellek magyarul gyengék');
ok(/Telefonon/.test(hint)&&/nem éri el a számítógépeden futó Ollamát/.test(hint)&&/API-kulccsal/.test(hint)&&/demóval/.test(hint),'v0.1.2: a súgó szól, hogy telefonon nem éri el a gépen futó Ollamát (saját kulcs vagy demó)');
ok(!!$(T.d,'panel-toggle')&&$(T.d,'panel-toggle').getAttribute('aria-expanded')==='false'&&$(T.d,'side')===$(T.d,'panel-toggle').nextElementSibling,'v0.1.2: mobilos panel-kapcsoló gomb megvan, alapból csukott állapotot jelez');
click(T.d,'panel-toggle');
ok(T.d.body.classList.contains('panel-open')&&$(T.d,'panel-toggle').getAttribute('aria-expanded')==='true','v0.1.2: a panel-kapcsoló kinyitja a panelt');
click(T.d,'panel-toggle');
ok(!T.d.body.classList.contains('panel-open'),'v0.1.2: a panel-kapcsoló újra becsukja a panelt');
ok(T.errors.length===0,'v0.1.2: JS-hiba nélkül');
T.dom.window.close();
const css=html.slice(html.indexOf('<style>'),html.indexOf('</style>'));
ok(/#start{[^}]*background:#000;/.test(css)&&!/rgba(0,0,0,.94)/.test(css),'v0.1.2: a kezdőképernyő háttere teljesen átlátszatlan (#000)');
ok(css.includes("@media(max-width:800px)")&&css.includes("aside{display:none")&&css.includes("body.panel-open aside{display:block}")&&css.includes("#panel-toggle{display:block"),"v0.1.2: mobilon a panel alapból csukva, a kapcsolóval nyitható");
T=await open({storage:{'chat-kapu-v01-settings':JSON.stringify({preset:'ollama',endpoint:'http://localhost:11434/v1',model:'qwen2.5:7b',stream:false,member:'',trias:false})}});
ok($(T.d,'stream').checked===true&&$(T.d,'model').value==='qwen2.5:7b','v0.1.2: a v0.1.1-ből mentett beállításnál a streaming egyszer bekapcsol, a többi beállítás megmarad');
$(T.d,'stream').checked=false;$(T.d,'stream').dispatchEvent(new T.w.Event('change'));await sleep(20);
const sv=JSON.parse(T.w.localStorage.getItem('chat-kapu-v01-settings'));
ok(sv.stream===false&&sv.v012===true,'v0.1.2: ha a felhasználó kikapcsolja, az mentődik (v012 jelöléssel)');
T.dom.window.close();
T=await open({storage:{'chat-kapu-v01-settings':JSON.stringify(sv)}});
ok($(T.d,'stream').checked===false,'v0.1.2: újratöltés után a felhasználó kikapcsolt választása megmarad');
T.dom.window.close();
ok(html.indexOf("LS_DATA='chat-kapu-v01'")>0&&html.indexOf("LS_SETTINGS='chat-kapu-v01-settings'")>0&&html.indexOf("SUMMARY_SOURCE='chat-kapu-v0.1'")>0,'v0.1.2: a tárolókulcsok és a src jelölés változatlan (adat-kompatibilitás)');
}
console.log('DOM   OK='+pass+' FAIL='+fail);
process.exit(0);
})().catch(e=>{console.log('UNCAUGHT',e&&e.stack);process.exit(1);});
