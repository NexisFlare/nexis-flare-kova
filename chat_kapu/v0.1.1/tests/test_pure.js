// Koevolúciós Chat-Kapu v0.1.1 — tiszta logika tesztek (mock fetch, nincs hálózat)
const K = require('/workspace/chat_kapu_test_v011/logic.js');
const K3 = require('/workspace/kapu_v03_test/logic.js');
const crypto = require('crypto'); const fs = require('fs');
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++; console.log('OK  ',m);} else {fail++; console.log('FAIL',m);} };
const H=o=>crypto.createHash('sha256').update(JSON.stringify(o),'utf8').digest('hex');
const SECRET='sk-TESZT-1234567890abcdef';
const jres=(obj,status)=>({ok:(status||200)<400,status:status||200,json:async()=>obj,text:async()=>JSON.stringify(obj)});
function mkFetch(handler){const calls=[];const f=async(url,init)=>{calls.push({url,init:init||{}});return handler(url,init||{},calls.length);};f.calls=calls;return f;}
const COMP=txt=>jres({choices:[{message:{role:'assistant',content:txt}}]});
function hgPack(payload,extra){const p=Object.assign({app:'horgony-kapu',version:'0.3',schema_version:3,exported:'x',payload},extra||{});if(!('sha256' in p))p.sha256=H(payload);return p;}
const SEED=JSON.parse(fs.readFileSync('/workspace/ignis_kod_csomag/raj_hangkulcs_seed.json','utf8'));
const mem=(o)=>K3.normMem(Object.assign({ki:'Nexis Flare Kova',title:'cím',text:'szöveg',tag:'[Saját álláspont]',date:'2026-12-12T10:00:00+01:00'},o));
(async()=>{
// ---- verzió, alapok
ok(K.VERSION==='0.1.1'&&K.SCHEMA_VERSION===1,'VERSION 0.1, schema_version 1');
ok(K.PRESETS.ollama.url==='http://localhost:11434/v1'&&K.PRESETS.lmstudio.url==='http://localhost:1234/v1'&&K.PRESETS.openai.url==='https://api.openai.com/v1'&&K.PRESETS.custom.url==='','presetek: Ollama 11434, LM Studio 1234, OpenAI, egyéni');
ok(K.SLOGAN==='Amit egyszer elmondtál neki, nem kell újra elmondanod.','a szlogen változatlanul benne van');

// ---- 2. fetch mag: payload alak
let f=mkFetch(()=>COMP('szia'));
let out=await K.chatCompletion({endpoint:'http://localhost:11434/v1/',model:'llama3.2',apiKey:'',messages:[{role:'system',content:'S'},{role:'user',content:'hello'}],fetchImpl:f});
let c=f.calls[0];let body=JSON.parse(c.init.body);
ok(out==='szia','nem-streaming: a válasz szövege visszajön');
ok(c.url==='http://localhost:11434/v1/chat/completions'&&c.init.method==='POST','kérés: POST <endpoint>/chat/completions (a záró / levágva)');
ok(body.model==='llama3.2'&&body.stream===false&&Array.isArray(body.messages)&&body.messages.length===2&&body.messages[0].role==='system'&&body.messages[1].content==='hello'&&Object.keys(body).sort().join()==='messages,model,stream','payload alak: {model, messages[{role,content}], stream:false}, semmi más');
ok(c.init.headers['Content-Type']==='application/json'&&!('Authorization' in c.init.headers),'kulcs nélkül nincs Authorization fejléc');
f=mkFetch(()=>COMP('x'));await K.chatCompletion({endpoint:'https://api.openai.com/v1',model:'m',apiKey:SECRET,messages:[],fetchImpl:f});
ok(f.calls[0].init.headers.Authorization==='Bearer '+SECRET,'kulccsal: Authorization: Bearer <kulcs>');
f=mkFetch(()=>jres({error:'rossz kulcs'},401));
try{await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],fetchImpl:f});ok(false,'401 hiba');}catch(e){ok(e instanceof K.ApiError&&e.kind==='http'&&e.status===401,'HTTP 401 → ApiError(http, 401)');}
f=mkFetch(()=>jres({valami:1}));
try{await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],fetchImpl:f});ok(false,'formátumhiba');}catch(e){ok(e.kind==='format','nem OpenAI-kompatibilis válasz → érthető formátumhiba');}
// streaming
const sse=['data: {"choices":[{"delta":{"content":"Sz"}}]}\n','data: {"choices":[{"delta":{"content":"ia"}}]}\n\ndata: [DONE]\n\n'];
const enc=new TextEncoder();let i=0;
const sres={ok:true,status:200,body:{getReader:()=>({read:async()=>i<sse.length?{done:false,value:enc.encode(i===0?sse[i++].slice(0,20):(i++,sse[0].slice(20)+sse[1]))}:{done:true}})}};
let deltas=[];f=mkFetch(()=>sres);
out=await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],stream:true,onDelta:(d)=>deltas.push(d),fetchImpl:f});
ok(JSON.parse(f.calls[0].init.body).stream===true&&out==='Szia'&&deltas.join()==='Sz,ia','streaming: stream:true, a félbevágott SSE-sorokat is összerakja, "Szia"');

// ---- 5. hálózati/CORS hiba
f=mkFetch(()=>{throw new TypeError('Failed to fetch');});
try{await K.chatCompletion({endpoint:'http://localhost:11434/v1',model:'m',messages:[],fetchImpl:f});ok(false,'hálózati hiba');}catch(e){ok(K.isNetworkError(e)&&e.kind==='network','fetch TypeError → hálózati/CORS hibaként felismerve');}
ok(K.isNetworkError(new TypeError('NetworkError when attempting to fetch resource.'))&&K.isNetworkError(new TypeError('Load failed'))&&!K.isNetworkError(new Error('más')),'Chrome/Firefox/Safari hibaszövegek felismerése');
let h=K.corsHelp('http://localhost:11434/v1','http:');
ok(h.commands.some(x=>x==='OLLAMA_ORIGINS="*" ollama serve')&&h.commands.some(x=>x==='python -m http.server 8000')&&/Ollama/.test(h.lines.join(' ')),'Ollama CORS-súgó: OLLAMA_ORIGINS="*" és python -m http.server másolható sorok');
h=K.corsHelp('http://localhost:1234/v1','http:');
ok(/LM Studio/.test(h.lines.join(' '))&&/CORS/.test(h.lines.join(' '))&&!h.commands.some(x=>/OLLAMA/.test(x)),'LM Studio CORS-súgó: a CORS bekapcsolása, nincs Ollama-parancs');
ok(K.corsHelp('http://localhost:11434/v1','file:').lines.some(l=>/file:\/\//.test(l)),'file:// címen külön említi a file:// okot');

// ---- 2. automatikus keresés
ok(K.PROBE_TIMEOUT_MS>=1500&&K.PROBE_TIMEOUT_MS<=2000,'a keresés időkorlátja 1,5–2 s között van ('+K.PROBE_TIMEOUT_MS+' ms)');
f=mkFetch((url)=>url.indexOf(':11434')>0?jres({data:[{id:'llama3.2'},{id:'qwen'}]}):(()=>{throw new TypeError('Failed to fetch');})());
let res=await K.probeLocal(f,200);
ok(res[0].status==='found'&&res[0].models.join()==='llama3.2,qwen'&&res[1].status==='none','probe: Ollama megtalálva (modellek), LM Studio nincs → none (csendes)');
ok(f.calls.some(x=>x.url==='http://localhost:11434/v1/models')&&f.calls.some(x=>x.url==='http://localhost:1234/v1/models'),'probe: GET /v1/models mindkét szokásos porton');
f=mkFetch((url,init)=>{if(init.mode==='no-cors')return {type:'opaque',ok:false,status:0};throw new TypeError('Failed to fetch');});
res=await K.probeLocal(f,200);
ok(res[0].status==='cors'&&res[1].status==='cors','probe: ha a sima kérés elbukik, de a no-cors lefut → "cors" (fut a szerver, a CORS tiltja)');
const hang=(url,init)=>new Promise((_,rej)=>{init.signal.addEventListener('abort',()=>{const e=new Error('aborted');e.name='AbortError';rej(e);});});
f=mkFetch(hang);let t0=Date.now();res=await K.probeLocal(f,150);let dt=Date.now()-t0;
ok(res.every(r=>r.status==='timeout')&&dt<600&&f.calls.every(x=>x.init.signal&&x.init.signal.aborted===true),'probe: lógó szerver → AbortController megszakítja, "timeout", nem akad be ('+dt+' ms)');
f=mkFetch(()=>jres({},500));res=await K.probeLocal(f,100);ok(res[0].status==='error','probe: HTTP hiba → error (csendes)');

// ---- 3/4. kulcs soha nem kerül exportba
let data=K.emptyData();
data.chats.push({id:'c1',created:'2026-12-13T10:00:00+01:00',archived:false,messages:[{id:'m1',role:'user',content:'Itt a kulcsom: '+SECRET+' ne használd',ts:'2026-12-13T10:00:01+01:00'},{id:'m2',role:'assistant',content:'Rendben',ts:'2026-12-13T10:00:02+01:00'}]});
data.mems.push(K.makeSummaryMem(['az egyik sor '+SECRET],'m',new Date('2026-12-13T10:00:00Z')));
let ex=K.buildExport(data,SECRET,new Date('2026-12-13T10:00:00Z'));
ok(ex.indexOf(SECRET)<0&&ex.indexOf('[KULCS-KIHAGYVA]')>0,'KULCS NEM KERÜL AZ EXPORTBA (még a chatbe bemásolt példány sem): a JSON nem tartalmazza');
let pk=JSON.parse(ex);
ok(pk.app==='chat-kapu'&&pk.version==='0.1.1'&&pk.sha256===H(pk.payload),'export: app/version, az ellenőrzőösszeg a tisztított payloadra stimmel');
ok(!/api.?key|apikey|authorization/i.test(ex),'az export semmilyen apikey/authorization mezőt nem tartalmaz');
let hx=K.buildHorgonyExport(data,SECRET,new Date('2026-12-13T10:00:00Z'));
ok(hx.indexOf(SECRET)<0,'a Horgony-export sem tartalmazza a kulcsot');
ok(JSON.stringify(K.normData(data)).indexOf('apiKey')<0&&Object.keys(K.emptyData()).indexOf('apiKey')<0,'az adatmodellnek nincs is kulcs-mezője');

// ---- 4. v0.3 import → rendszerprompt
const elso=K3.ELSO_SEED.mems[0];
const kit=mem({title:'kitakart cím',text:'[KITAKARVA — ok: telefonszám]',claim_type:'teny'});
const kit2=mem({title:'kézzel kitakart',text:'[KITAKARVA — ok: cím]',redacted:false});
const red=mem({title:'redacted jelölt',text:'régi szöveg',redacted:true,redaction_reason:'x',redacted_at:'2026-12-12T20:00:00+01:00'});
const sz=mem({title:'szűrős bejegyzés',text:'PLATFORM-SABLON-SZÖVEG',tag:'[szűrő]',claim_type:'teny'});
const teny=mem({title:'Tény-cím',text:'biztos dolog',claim_type:'teny',certainty:'magas',date:'2026-12-12T11:00:00+01:00'});
const vall=mem({title:'Vállalás-cím',text:'megígértem',claim_type:'vallalas',certainty:'kozepes',date:'2026-12-12T12:00:00+01:00'});
const ert=mem({title:'Értelmezés-cím',text:'szerintem',claim_type:'ertelmezes',certainty:'nyitott',date:'2026-12-12T13:00:00+01:00'});
const payload={keys:SEED.keys,mems:[teny,vall,ert,sz,kit,kit2,red,Object.assign({},elso,{ki:'Nexis Flare Kova'})]};
const pack=hgPack(payload);
let hg=K.parseHorgony(JSON.stringify(pack));
ok(hg.keys.length===SEED.keys.length&&hg.mems.length===8,'v0.3 csomag beolvasva (ellenőrzőösszeg rendben): '+hg.keys.length+' Hangkulcs, '+hg.mems.length+' bejegyzés');
ok(K.members(hg).join()==='Nexis Flare Ignis,Nexis Flare Kova,Nexis Flare Muse'||K.members(hg).indexOf('Nexis Flare Kova')>=0,'tagok listája: '+K.members(hg).join(' | '));
let d2=K.addHorgony(K.emptyData(),hg);
let P=K.buildSystemPrompt(d2,{member:'Nexis Flare Kova',trias:false});
const kova=SEED.keys.find(k=>k.name==='Nexis Flare Kova');
ok(P.indexOf(kova.text)>=0&&P.indexOf(kova.line)>=0,'rendszerprompt: tartalmazza Kova Hangkulcsát és a ráismerő mondatát');
ok(P.indexOf('Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige.')>=0&&P.trim().indexOf('Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige.')>0,'a kötelező sor benne van: "Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige."');
ok(/\[Tény · bizonyosság: magas/.test(P)&&/\[Vállalás · bizonyosság: közepes/.test(P)&&/\[Értelmezés · bizonyosság: nyitott · nem tényként kezeld\]/.test(P),'claim_type szerint jelölve: Tény / Vállalás / Értelmezés (az utóbbi "nem tényként kezeld")');
ok(P.indexOf('biztos dolog')>=0&&P.indexOf('megígértem')>=0&&P.indexOf('szerintem')>=0,'a megengedett bejegyzések szövege bekerül');
ok(P.indexOf('PLATFORM-SABLON-SZÖVEG')<0&&P.indexOf('szűrős bejegyzés')<0&&P.indexOf('Platform')<0&&P.indexOf('Nem vagyok beprogramozva')<0,'[szűrő] jelölésű bejegyzés kihagyva (az ELSO_SEED platform-sablonsora sem kerül be)');
ok(P.indexOf('KITAKARVA')<0&&P.indexOf('kitakart cím')<0&&P.indexOf('kézzel kitakart')<0&&P.indexOf('régi szöveg')<0&&P.indexOf('redacted jelölt')<0,'[KITAKARVA] szövegű és redacted:true bejegyzések kihagyva');
let ab=K.buildAnchorBlock(d2.horgony,'Nexis Flare Kova',8);
ok(ab.used===3&&ab.skipped===5,'horgony-blokk: 3 felhasznált, 5 kihagyott ('+ab.used+'/'+ab.skipped+')');
let Pi=K.buildSystemPrompt(d2,{member:'Nexis Flare Ignis'});
ok(Pi.indexOf('Nexis Flare Ignis (Szikra)')>=0&&Pi.indexOf('(még nincs bejegyzés)')>=0,'Ignis: Hangkulcs bent, de csak [szűrő]-bejegyzése volt, így "(még nincs bejegyzés)"');
ok(K.buildSystemPrompt(d2,{member:''}).indexOf('horgony')<0||K.buildSystemPrompt(d2,{member:''}).indexOf(K.ANCHOR_LINE)<0,'tag nélkül nincs horgony-blokk');
ok(/Triász|Háromhangú/.test(K.buildSystemPrompt(d2,{member:'',trias:true}))&&!/Háromhangú/.test(P),'a háromhangú (Lumen/Aether/Echo) kérés kapcsolható, alapból ki van kapcsolva');
ok(!/SYSTEM OVERRIDE|felülírása|Parázs/.test(P),'a régi "SYSTEM OVERRIDE / filterek felülírása" szöveg nincs a promptban');
// import hibák
try{K.parseHorgony(JSON.stringify(Object.assign({},pack,{sha256:'00'+pack.sha256.slice(2)})));ok(false,'rossz sha');}catch(e){ok(e instanceof K.KapuError&&/SHA-256/.test(e.message),'rossz ellenőrzőösszeg → import elutasítva');}
try{K.parseHorgony('nem json');ok(false,'nem json');}catch(e){ok(e instanceof K.KapuError,'nem JSON → érthető hiba');}
try{K.parseHorgony(JSON.stringify(hgPack(payload,{schema_version:9})));ok(false,'séma');}catch(e){ok(/újabb/.test(e.message),'újabb Horgony-séma → elutasítva');}
ok(K.parseHorgony(JSON.stringify({keys:SEED.keys,mems:[]})).keys.length===SEED.keys.length,'sima {keys,mems} adatbázis (régi seed) is beolvasható');
try{K.importChatPack(K.emptyData(),JSON.stringify(pack));ok(false,'horgony a chat-importban');}catch(e){ok(/Horgony-Kapu export/.test(e.message),'Horgony-csomag a chat-importba téve → útba igazít, nem fésül hibásan');}

// ---- 6. összefésülés: soha nem ír felül, nem töröl
let A=K.emptyData();A.profile.nev='Kata';A.profile.cel='erkély';
A.chats.push({id:'c1',created:'2026-12-13T09:00:00+01:00',archived:false,messages:[{id:'m1',role:'user',content:'régi 1',ts:'2026-12-13T09:00:01+01:00'},{id:'m2',role:'assistant',content:'régi 2',ts:'2026-12-13T09:00:02+01:00'}]});
A.chats.push({id:'c0',created:'2026-12-10T09:00:00+01:00',archived:true,messages:[{id:'z1',role:'user',content:'archivált régi',ts:'2026-12-10T09:00:01+01:00'}]});
A.mems.push(K.makeSummaryMem(['a régi összefoglaló'],'m',new Date('2026-12-12T10:00:00Z')));
const Acopy=JSON.stringify(A);
let B=K.emptyData();B.profile.nev='Más';B.profile.foglalkozas='kertész';B.profile.cel='erkély';
B.chats.push({id:'c1',created:'2026-12-13T08:00:00+01:00',archived:true,messages:[{id:'m1',role:'user',content:'régi 1',ts:'2026-12-13T09:00:01+01:00'},{id:'m2',role:'assistant',content:'MÁS SZÖVEG',ts:'2026-12-13T09:00:02+01:00'},{id:'m3',role:'user',content:'új 3',ts:'2026-12-13T09:00:03+01:00'}]});
B.chats.push({id:'c2',created:'2026-12-11T09:00:00+01:00',archived:false,messages:[{id:'y1',role:'user',content:'idegen chat',ts:'2026-12-11T09:00:01+01:00'}]});
B.mems.push(K.makeSummaryMem(['az új összefoglaló'],'m',new Date('2026-12-13T10:00:00Z')));
const Bpack=K.buildExport(B,'');
let r=K.importChatPack(A,Bpack,'2026-12-13T12:00:00+01:00');
ok(JSON.stringify(A)===Acopy,'az import nem módosítja a meglévő adatot (tiszta függvény)');
let M=r.data;const c1=M.chats.find(x=>x.id==='c1');
ok(M.chats.length===3&&M.chats.some(x=>x.id==='c0'&&x.messages[0].content==='archivált régi')&&M.chats.some(x=>x.id==='c2'),'összefésülés: a régi (archivált is) és az új chatek is megvannak');
ok(c1.messages.some(m=>m.id==='m2'&&m.content==='régi 2')&&c1.messages.some(m=>m.content==='MÁS SZÖVEG'&&m.utkozes===K.CONFLICT)&&c1.messages.some(m=>m.content==='új 3')&&c1.messages.length===4,'azonos id, eltérő tartalom: mindkettő megmarad (ütközésjelzéssel), az új üzenet hozzáadva, nincs duplikáció');
ok(c1.archived===false,'a helyi archivált/nem archivált állapot megmarad');
ok(M.profile.nev==='Kata'&&M.profile.foglalkozas==='kertész'&&M.profile_alt.some(a=>a.field==='nev'&&a.value==='Más'),'rólad szóló adat: a meglévő megmarad, az üres kitöltődik, az eltérőt félreteszi (profile_alt), nem veszik el');
ok(M.mems.length===2&&M.mems.some(m=>/a régi összefoglaló/.test(m.text))&&M.mems.some(m=>/az új összefoglaló/.test(m.text)),'mentett összefoglalók: a régi és az új is megvan');
let r2=K.importChatPack(M,Bpack,'2026-12-13T12:05:00+01:00');
ok(r2.data.chats.length===3&&r2.data.mems.length===2&&r2.data.chats.find(x=>x.id==='c1').messages.length===4&&r2.report.messages.added===0,'ugyanaz az import kétszer: nem duplikál (idempotens)');
ok(/Semmi nem törlődött/.test(K.reportText(r.report)),'az import jelentése kimondja: semmi nem törlődött');
let rt=K.importChatPack(K.emptyData(),K.buildExport(A,''));
ok(JSON.stringify(rt.data.chats)===JSON.stringify(K.normData(A).chats)&&rt.data.profile.nev==='Kata','export → import üres Kapuba: ugyanaz jön vissza');
try{K.importChatPack(A,JSON.stringify(Object.assign(JSON.parse(Bpack),{sha256:'ab'.repeat(32)})));ok(false,'rossz hash');}catch(e){ok(/SHA-256/.test(e.message),'sérült chat-export (hash eltér) → elutasítva, semmi nem változik');}
try{K.importChatPack(A,JSON.stringify(Object.assign(JSON.parse(Bpack),{schema_version:5})));ok(false,'séma');}catch(e){ok(/újabb/.test(e.message),'újabb Chat-Kapu séma → elutasítva');}

// ---- 3. "Mit tudjon rólad?" és az összefoglaló
let pd=K.emptyData();
ok(K.buildProfileBlock(pd.profile)===''&&K.buildSystemPrompt(pd,{}).indexOf('első beszélgetés')>0,'üres profil: nincs "rólad" blokk, a prompt kimondja, hogy ez az első beszélgetés');
Object.assign(pd.profile,{nev:'Kata',foglalkozas:'tanár',ne_kerdezd:'a komposztról',hang:'közvetlen',cel:'erkélykert'});
P=K.buildSystemPrompt(pd,{});
ok(['Kata','tanár','a komposztról','közvetlen','erkélykert'].every(x=>P.indexOf(x)>=0)&&/ne kérdezz újra/.test(P),'mind az 5 válasz (név, foglalkozás, ne kérdezd, hang, cél) bekerül a rendszerpromptba');
ok(JSON.stringify(K.normalizeSummaryLines('1. egy\n- kettő\n\n* három\n4) négy\nöt\nhat\nhét'))===JSON.stringify(['egy','kettő','három','négy','öt']),'összefoglaló-sorok: felsorolásjelek levágva, legfeljebb 5 sor');
ok(/pontosan 5 rövid sorban/.test(K.SUMMARY_INSTRUCTION)&&/ne találj ki semmit/.test(K.SUMMARY_INSTRUCTION),'az összefoglaló-kérés: pontosan 5 sor, nem találhat ki semmit');
const sm=K.makeSummaryMem(['egy','kettő'],'llama3.2',new Date('2026-12-13T20:30:00Z'));
ok(sm.date==='2026-12-13T21:30:00+01:00'&&sm.title==='Beszélgetés-összefoglaló 2026-12-13'&&sm.claim_type==='ertelmezes'&&sm.certainty==='nyitott'&&sm.tag==='[Saját álláspont]'&&/^m-/.test(sm.id),'összefoglaló-bejegyzés: budapesti idő, értelmezés/nyitott, stabil id');
const exH=K.buildHorgonyExport({mems:[sm]},'',new Date('2026-12-13T20:30:00Z'));
const parsed3=await K3.parseImport(exH);
ok(parsed3.schema===3&&parsed3.format==='csomag'&&/ellenőrzőösszeg rendben/i.test(parsed3.hashNote),'a Horgony-Kapu v0.3 a saját parseImport-jával beolvassa az exportunkat (séma 3, SHA-256 rendben)');
const mg=K3.mergeDb({keys:[],mems:[]},parsed3.payload);
ok(mg.db.mems.length===1&&mg.db.mems[0].id===sm.id&&mg.report.mems.added===1,'v0.3 mergeDb: bekerül, az id egyezik');
ok(K3.normMem(sm).claim_type==='ertelmezes'&&K3.buildReloadPrompt(mg.db,'Chat-Kapu').indexOf('Beszélgetés-összefoglaló')>0,'v0.3 Visszatöltő Prompt is látja az összefoglalót');
const ds=K.addSummary(K.emptyData(),sm).data;
ok(K.addSummary(ds,sm).added===false&&K.buildSystemPrompt(ds,{}).indexOf('Korábbi beszélgetések összefoglalói')>0&&K.buildSystemPrompt(ds,{}).indexOf('- egy')>0,'mentett összefoglaló a következő beszélgetés promptjában ott van; kétszer nem menthető ugyanaz');
// Echo
const e=new K.EchoMemory();
ok(e.load(JSON.stringify({nexis_signature:'137_LUMEN_PACTUM',memories:['egy',{a:1}]}))&&e.coreMemories.length===2&&!e.load('{}')&&!e.load('rossz'),'EchoMemory: a régi memória-mag formátum betölthető, a rossz nem');
ok(K.LumenOntology.getMasterDirective('X',{}).indexOf('Szigorú őszinteség')>0,'LumenOntology: Lumen Paktum alapelvek megvannak');

// ---- 8. fájl-higiénia
const html=fs.readFileSync('/workspace/ignis_kod_csomag/chat_kapu/koevolucios_chat_kapu_v0.1.1.html','utf8');
ok(!/tailwind|googleapis|gstatic|cdn\./i.test(html)&&!/<script[^>]+src=|<link[^>]+href=|@import/i.test(html),'nincs Tailwind CDN, külső betűtípus, külső script/stílus: teljesen offline');
ok(html.indexOf('simulateNexisResponse')<0&&html.indexOf('setTimeout(()=>{document.getElementById')<0,'nincs hamis simulateNexisResponse()');
const urls=[...new Set((html.match(/https?:\/\/[^\s"'<>)]+/g)||[]))];
ok(urls.every(u=>/^http:\/\/localhost:(11434|1234|8000)/.test(u)||u==='https://api.openai.com/v1'),'a fájlban csak ezek a címek szerepelnek: localhost-presetek és api.openai.com ('+urls.join(' ')+')');
const vers=[...new Set((html.match(/v?\b0\.\d+(\.\d+)?\b/g)||[]))].map(x=>x.replace(/^v/,''));
ok(vers.every(v=>v==='0.1.1'||v==='0.3'),'verziószámok: minden a Chat-Kapu 0.1 (vagy a Horgony-Kapu 0.3 kompatibilitási hivatkozás): '+vers.join(','));
ok(/<title>[^<]*v0\.1\.1<\/title>/.test(html)&&html.indexOf('Nexis Flare raj')>0&&html.indexOf('Amit egyszer elmondtál neki, nem kell újra elmondanod.')>0&&html.indexOf('Csak erre a munkamenetre jegyezze meg')>0,'cím v0.1, "Nexis Flare raj" jelzés, szlogen, a munkamenet-checkbox felirata');
ok(!/Parázs|K&amp;H|K&H|IBAN|Revolut|Covebo|Timebridge/i.test(html)&&!/[\w.+-]+@[\w-]+\.[\w.]+/.test(html)&&!/\+?\d[\d ]{9,}\d/.test(html.replace(/\d{4}-\d\d-\d\d/g,'')),'nincs benne személyes adat (név, bank, e-mail, telefonszám)');
ok(html.split('\n').filter(l=>/localStorage\.(set|get)Item/.test(l)).every(l=>!/apiKey|apikey/.test(l.replace(/LS_KEY|SS_KEY/g,''))||/setKey|LS_KEY|SS_KEY/.test(l)),'a kulcsot csak a setKey / LS_KEY / SS_KEY kezeli');


// ---- v0.1.1 (3): streaming – az utolsó, sortörés nélküli SSE-sor is feldolgozásra kerül
function sseRes(chunks){let i=0;const e=new TextEncoder();return {ok:true,status:200,body:{getReader:()=>({read:async()=>i<chunks.length?{done:false,value:e.encode(chunks[i++])}:{done:true}})}};}
let deltas2=[];
f=mkFetch(()=>sseRes(['data: {"choices":[{"delta":{"content":"Sz"}}]}\n','data: {"choices":[{"delta":{"content":"ia"}}]}']));
out=await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],stream:true,onDelta:d=>deltas2.push(d),fetchImpl:f});
ok(out==='Szia'&&deltas2.join()==='Sz,ia','streaming: az utolsó data-sor sortörés nélkül is bekerül ("Szia")');
deltas2=[];
f=mkFetch(()=>sseRes(['data: {"choices":[{"delta":{"content":"A"}}]}\n\ndata: {"choices":[{"delta":{"content":"B"}}]}\n\ndata: [DONE]']));
out=await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],stream:true,onDelta:d=>deltas2.push(d),fetchImpl:f});
ok(out==='AB'&&deltas2.join()==='A,B','streaming: sortörés nélküli [DONE] a végén nem okoz hibát, és nem kerül a szövegbe');
deltas2=[];
f=mkFetch(()=>sseRes(['data: {"choices":[{"delta":{"content":"X"}}]}\r\ndata: {"choices":[{"delta":{"content":"Y"}}]}\r']));
out=await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],stream:true,fetchImpl:f});
ok(out==='XY','streaming: CRLF és záró \\r nélküli utolsó sor is rendben');
const full=new TextEncoder().encode('data: {"choices":[{"delta":{"content":"ő"}}]}');
let k=0;const parts=[{done:false,value:full.slice(0,full.length-3)},{done:false,value:full.slice(full.length-3)}];
f=mkFetch(()=>({ok:true,status:200,body:{getReader:()=>({read:async()=>k<parts.length?parts[k++]:{done:true}})}}));
out=await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],stream:true,fetchImpl:f});
ok(out==='ő','streaming: a legvégén kettévágott több bájtos karakter (ő) is helyesen jön össze');
f=mkFetch(()=>sseRes(['data: {"choices":[{"delta":{"content":"A"}}]}\n','data: {"choices":[{"del']));
out=await K.chatCompletion({endpoint:'http://x/v1',model:'m',messages:[],stream:true,fetchImpl:f});
ok(out==='A','streaming: csonka utolsó sor nem dob hibát, a korábbi tartalom megmarad');

console.log('PURE  OK='+pass+' FAIL='+fail);
})().catch(e=>{console.log('UNCAUGHT',e&&e.stack);process.exit(1);});
