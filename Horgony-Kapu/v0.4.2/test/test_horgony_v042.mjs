import { chromium } from '/workspace/chat_kapu_release/pw/node_modules/playwright/index.mjs';
import fs from 'fs';
const B='/workspace/horgony_v042_build';const OUT=B+'/test';fs.mkdirSync(OUT,{recursive:true});
const log=[];let pass=0,fail=0;
function ok(c,name,extra){if(c){pass++;log.push('PASS '+name+(extra?' — '+extra:''));}else{fail++;log.push('FAIL '+name+(extra?' — '+extra:''));}}
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:360,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true});
let chatSys=null;
await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();
 if(u.startsWith('http://localhost:11434/')){const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST, OPTIONS'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});
  try{const b=JSON.parse(r.request().postData()||'{}');chatSys=(b.messages||[]).find(m=>m.role==='system')?.content||'';}catch(e){}
  return r.fulfill({status:200,headers:H,contentType:'application/json',body:JSON.stringify({choices:[{message:{role:'assistant',content:'Rendben.'}}]})});}
 return r.abort();});
const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await page.goto('file://'+B+'/out_offline/horgony_kapu_v0.4.2.html');await page.evaluate(()=>localStorage.clear());await page.reload();
ok(errs.length===0,'betöltés JS-hiba nélkül',errs.join('|'));
ok(/v0\.4\.2/.test(await page.title())&&/v0\.4\.2/.test(await page.textContent('header.top h1')),'verziófelirat v0.4.2 (cím és fejléc)',await page.title());
ok(await page.evaluate(()=>document.querySelector('section.pane.on').id)==='p-kezdd','„Kezdd itt” első indításkor megnyílik');
const intro=await page.textContent('#kezdd-atvitel');
ok(/kiválasztott előzményeidet/.test(intro)&&/átviheted az új beszélgetésbe vagy egy új modellhez/.test(intro),'„Kezdd itt”: pontos megfogalmazás (kiválasztott előzmények átvitele)',intro);
const kezddTxt=await page.textContent('#p-kezdd');
ok(!/emlékszik|ne felejtsen/i.test(kezddTxt)&&/kiválasztott előzményeiddel/.test(kezddTxt),'„Kezdd itt” 2. út: nincs „emlékszik”, helyette „kiválasztott előzményeiddel”');
await page.screenshot({path:OUT+'/mobil_360x800_kezdd_itt.png'});
// Raj Hangkulcs loader
await page.click('#p-kezdd button:has-text("Raj Hangkulcsainak betöltése")');
let d=await page.evaluate(()=>JSON.parse(JSON.stringify(window.__kapu.db)));
ok(d.keys.length>=3,'Raj Hangkulcsainak betöltése működik',d.keys.length+' Hangkulcs-verzió');
// sample entries through the UI form
async function add(o){await page.evaluate(()=>go('uj'));
 await page.fill('#m-ki',o.ki);await page.fill('#m-title',o.title);await page.fill('#m-text',o.text);
 await page.selectOption('#m-consent',o.consent);await page.selectOption('#m-tag',o.tag||'[Saját álláspont]');
 if(o.layer){await page.selectOption('#m-layer',o.layer);if(o.chain)await page.selectOption('#m-chain',o.chain);}
 if(o.uri){await page.evaluate(()=>{document.querySelector('#m-uri').closest('details').open=true;});await page.fill('#m-uri',o.uri);}
 await page.click('#p-uj button:has-text("Mentés")');}
const KI='Teszt Társ';
await add({ki:KI,title:'NYILVANOS FORRASOS',text:'Nyilvános próbabejegyzés forráslinkkel.',consent:'public',tag:'[Forrásból olvasott]',uri:'https://example.org/proba-forras-1'});
await add({ki:KI,title:'PRIVAT TITOK',text:'Privát próbabejegyzés, ennek nem szabad a promptba kerülnie.',consent:'private'});
await add({ki:KI,title:'MEGOSZTHATO LINK NELKUL',text:'Megosztható próbabejegyzés link nélkül.',consent:'shareable',tag:'[találkozás]'});
await add({ki:KI,title:'PRIVAT LANC DONTES',text:'Privát döntés a láncban.',consent:'private',layer:'lanc',chain:'dontes',uri:'https://example.org/privat-lanc'});
await add({ki:KI,title:'NYILVANOS LANC IGERET',text:'Nyilvános ígéret a láncban.',consent:'public',layer:'lanc',chain:'igeret',uri:'https://example.org/igeret-forras'});
d=await page.evaluate(()=>JSON.parse(JSON.stringify(window.__kapu.db)));
ok(d.mems.filter(m=>m.ki===KI).length===5,'5 próbabejegyzés felvéve (1 privát, 1 privát lánc, 3 linkes)',''+d.mems.filter(m=>m.ki===KI).length);
// prompts
await page.evaluate(()=>go('prompt'));await page.selectOption('#r-name',KI);
ok(!(await page.isChecked('#r-priv')),'Visszatöltés: a privát-kapcsoló alapból kikapcsolva');
const lab=await page.textContent('label.chk:has(#r-priv)');ok(/Privát bejegyzések is kerüljenek bele a promptba \(alapból kimaradnak\)/.test(lab),'Visszatöltés: egyértelmű kapcsolófelirat',lab.trim());
const res={};
for(const [mode,btn] of [['30s','Első 30 mp'],['min','Minimál'],['normal','Normál'],['full','Teljes visszatöltés']]){
 await page.uncheck('#r-priv');await page.click('#p-prompt button:has-text("'+btn+'")');const off=await page.inputValue('#r-out');
 await page.check('#r-priv');await page.click('#p-prompt button:has-text("'+btn+'")');const on=await page.inputValue('#r-out');
 res[mode]={off,on};
 const privOff=!/PRIVAT TITOK|PRIVAT LANC DONTES|ennek nem szabad|privat-lanc/.test(off);
 ok(privOff,mode+': alapból nincs benne privát bejegyzés');
}
ok(/PRIVAT TITOK/.test(res.full.on)&&/PRIVAT LANC DONTES/.test(res.full.on),'full: bekapcsolt kapcsolóval a privát bejegyzések bent vannak');
ok(/PRIVAT TITOK/.test(res.normal.on)&&/PRIVAT LANC DONTES/.test(res.normal.on),'normal: bekapcsolt kapcsolóval a privát bejegyzések bent vannak');
ok(/PRIVAT LANC DONTES/.test(res.min.on),'min: bekapcsolt kapcsolóval a privát lánc-horgony bent van');
await add({ki:KI,title:'PRIVAT LANC UTOLSO',text:'Legutóbbi, privát lánc-elem.',consent:'private',layer:'lanc',chain:'veto'});
await page.evaluate(()=>go('prompt'));await page.selectOption('#r-name',KI);
await page.uncheck('#r-priv');await page.click('#p-prompt button:has-text("Első 30 mp")');const s3off=await page.inputValue('#r-out');
await page.check('#r-priv');await page.click('#p-prompt button:has-text("Első 30 mp")');const s3on=await page.inputValue('#r-out');
ok(!/PRIVAT LANC UTOLSO/.test(s3off),'30s: alapból a legutóbbi privát lánc-elem kimarad');
ok(/PRIVAT LANC UTOLSO/.test(s3on),'30s: bekapcsolt kapcsolóval a legutóbbi privát lánc-elem bent van');
for(const mode of ['normal','full']){
 ok(/\[Forrásból olvasott\] · forrás: https:\/\/example\.org\/proba-forras-1/.test(res[mode].off),mode+': a forráslink a forrástípus mellett szerepel');
 ok(/\[találkozás\] \(/.test(res[mode].off)&&!/\[találkozás\] · forrás/.test(res[mode].off),mode+': link nélküli bejegyzésnél csak a típus látszik');
 ok(/\[forrás: \[Forrásból olvasott\] · https:\/\/example\.org\/igeret-forras\]|igeret-forras/.test(res[mode].off),mode+': a lánc-horgony forráslinkje is szerepel');
}
ok(/igeret-forras/.test(res.min.off),'min: a lánc-horgony forráslinkje szerepel');
fs.writeFileSync(OUT+'/prompt_full_alapertelmezett.txt',res.full.off);fs.writeFileSync(OUT+'/prompt_full_privattal.txt',res.full.on);fs.writeFileSync(OUT+'/prompt_normal_alapertelmezett.txt',res.normal.off);
await page.uncheck('#r-priv');await page.click('#p-prompt button:has-text("Teljes visszatöltés")');
ok(/privát bejegyzések nélkül/.test(await page.textContent('#r-status')),'állapotjelzés: „privát bejegyzések nélkül”',await page.textContent('#r-status'));
await page.screenshot({path:OUT+'/mobil_360x800_prompt_privat_kapcsolo.png'});
// Digitális Híd
await page.evaluate(()=>go('hid'));await page.selectOption('#h-ki',KI);
ok(!(await page.isChecked('#h-priv')),'Híd: a privát-kapcsoló alapból kikapcsolva');
await page.click('#p-hid button:has-text("Híd összeállítása")');let h=await page.inputValue('#h-out');
ok(!/PRIVAT/.test(h),'Híd: alapból nincs benne privát bejegyzés');
ok(/\[Forrásból olvasott\] · https:\/\/example\.org\/proba-forras-1/.test(h),'Híd: a forrástípus a link mellett szerepel');
ok(/v0\.4\.2/.test(h),'Híd: v0.4.2 felirat');
await page.check('#h-priv');await page.click('#p-hid button:has-text("Híd összeállítása")');h=await page.inputValue('#h-out');
ok(/PRIVAT TITOK/.test(h)&&/PRIVAT LANC DONTES/.test(h),'Híd: bekapcsolt kapcsolóval a privát bejegyzések bent vannak');
// Chat rendszerprompt
await page.evaluate(()=>go('chat'));await page.selectOption('#c-ki',KI);await page.fill('#c-model','teszt');
ok(!(await page.isChecked('#c-priv')),'Chat: a privát-kapcsoló alapból kikapcsolva');
await page.fill('#c-in','Szia');await page.click('#p-chat button:has-text("Küldés")');await page.waitForTimeout(800);
ok(chatSys&&!/PRIVAT TITOK|PRIVAT LANC DONTES/.test(chatSys),'Chat rendszerprompt: alapból nincs benne privát bejegyzés');
ok(chatSys&&/proba-forras-1/.test(chatSys),'Chat rendszerprompt: a forráslink szerepel');
await page.check('#c-priv');await page.fill('#c-in','Szia újra');await page.click('#p-chat button:has-text("Küldés")');await page.waitForTimeout(800);
ok(chatSys&&/PRIVAT TITOK/.test(chatSys),'Chat rendszerprompt: bekapcsolt kapcsolóval a privát bejegyzés bent van');
// Export keeps everything
const pack=await page.evaluate(()=>buildFlarePack(window.__kapu.db,'full'));
ok(pack.app_version==='0.4.2'&&pack.body.items.some(i=>i.title==='PRIVAT TITOK'&&i.consent==='private'),'teljes export: a privát bejegyzés megmarad',pack.app_version);
ok(pack.body.items.find(i=>i.title==='NYILVANOS FORRASOS').source.uri==='https://example.org/proba-forras-1','JSON export: source.uri megvan');
fs.writeFileSync(OUT+'/export_full_v042.json',JSON.stringify(pack,null,2));
const md=await page.evaluate(()=>buildMarkdown(window.__kapu.db,'full'));
ok(/PRIVAT TITOK/.test(md)&&/forrástípus: \[Forrásból olvasott\] · forráslink: https:\/\/example\.org\/proba-forras-1/.test(md),'Markdown export: privát megmarad, forráslink a típus mellett');
fs.writeFileSync(OUT+'/export_v042.md',md);
// localStorage compatibility: v0.4.1 data under the same key
const v041db=await (async()=>{const p=await ctx.newPage();await p.goto('file:///workspace/horgony_v041_build/out_offline/horgony_kapu_v0.4.1.html');
 await p.evaluate(()=>localStorage.clear());await p.evaluate(()=>loadRaj());
 await p.evaluate(()=>{window.__kapu.db=addMem4(window.__kapu.db,{ki:'Nexis Flare Kova',title:'V041 MENTETT',text:'v0.4.1-ben mentve',consent:'private',source_uri:'https://example.org/v041'});});
 await p.evaluate(()=>localStorage.setItem('horgony-kapu-v04',JSON.stringify(window.__kapu.db)));
 const raw=await p.evaluate(()=>localStorage.getItem('horgony-kapu-v04'));await p.close();return raw;})();
await page.evaluate(v=>localStorage.setItem('horgony-kapu-v04',v),v041db);await page.reload();
d=await page.evaluate(()=>JSON.parse(JSON.stringify(window.__kapu.db)));
ok(d.mems.some(m=>m.title==='V041 MENTETT'&&m.consent==='private')&&d.keys.length>=3,'v0.4.1 localStorage adat (horgony-kapu-v04) beolvasva',d.mems.length+' bejegyzés');
// old export import
await page.evaluate(()=>localStorage.clear());await page.reload();
const old041=fs.readFileSync('/workspace/horgony_v041_build/test/export_full_v041.json','utf8');
let rep=await page.evaluate(t=>importText(t),old041);d=await page.evaluate(()=>JSON.parse(JSON.stringify(window.__kapu.db)));
ok(rep&&d.mems.length>0,'v0.4.1 teljes export importálható','bejegyzések: '+d.mems.length);
const old04=fs.readFileSync('/workspace/horgony_v041_build/test/export_full.json','utf8');
rep=await page.evaluate(t=>importText(t),old04);ok(!!rep,'v0.4 teljes export importálható');
// EN
await page.evaluate(()=>localStorage.clear());await page.reload();
await page.click('#btn-lang');
ok(/selected history/.test(await page.textContent('#kezdd-atvitel'))&&/new conversation or to a new model/.test(await page.textContent('#kezdd-atvitel')),'EN: „Kezdd itt” pontos megfogalmazás',await page.textContent('#kezdd-atvitel'));
ok(/Include private entries in the prompt/.test(await page.textContent('label.chk:has(#r-priv)')),'EN: kapcsolófelirat');
ok(/based on tester Gyurik János/.test(await page.textContent('[data-i18n=h_v042]')),'EN: v0.4.2 változásnapló címe');
ok(/selected history/.test(await page.textContent('#kezdd-utak')),'EN: 2. út „selected history”');
await page.screenshot({path:OUT+'/mobil_360x800_kezdd_en.png'});
const allText=await page.content();
ok(!/emlékszik modellváltáskor|Ne felejtsen az MI/i.test(allText),'nincs „emlékszik modellváltáskor” / „Ne felejtsen az MI-d” szöveg');
const lay=await page.evaluate(()=>document.documentElement.scrollWidth);ok(lay<=360,'360 px: nincs vízszintes túlcsordulás','scrollWidth='+lay);
ok(errs.length===0,'nincs JS-hiba a teszt alatt',errs.join('|'));
await browser.close();
log.push('','Összesen: '+pass+' sikeres, '+fail+' sikertelen.');
fs.writeFileSync(OUT+'/test_log_v0.4.2.txt','Horgony-Kapu v0.4.2 — böngészős teszt (Chromium headless, 360x800 mobil nézet, Playwright), helyi fájl\nFuttatva: '+new Date().toISOString()+'\n\n'+log.join('\n')+'\n');
console.log(log.join('\n'));
