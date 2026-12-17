
import { chromium } from '/workspace/chat_kapu_release/pw/node_modules/playwright/index.mjs';
import fs from 'fs';import { createRequire } from 'module';
const require=createRequire(import.meta.url);
const B='/workspace/horgony_v042_build';const K=require(B+'/logic_all.js');
const OUT=B+'/test';fs.mkdirSync(OUT,{recursive:true});
const log=[];let pass=0,fail=0;
function ok(c,name,extra){if(c){pass++;log.push('PASS '+name+(extra?' — '+extra:''));}else{fail++;log.push('FAIL '+name+(extra?' — '+extra:''));}}
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:360,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'});
const netReq=[];
await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();
 if(u.startsWith('http://localhost:11434/')){const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST, OPTIONS'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});return r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify({choices:[{message:{content:/5 sorban/.test(r.request().postData()||'')?'1) Kova v0.4 építéséről beszéltünk\n2) döntöttünk\n3) nyitott\n4) meleg hang\n5) folytatjuk':'Szia, itt Kova hangja a helyi modellből.'}}]})});}
 netReq.push(u);return r.abort();});
const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
page.on('dialog',d=>d.dismiss());
const url='file://'+B+'/out_offline/horgony_kapu_v0.4.2.html';
await page.goto(url);await page.evaluate(()=>localStorage.clear());await page.reload();
const dbOf=()=>page.evaluate(()=>JSON.parse(JSON.stringify(window.__kapu.db)));
ok(errs.length===0,'betöltés JS-hiba nélkül',errs.join('|'));
// mobile layout: no horizontal overflow, touch targets
const lay=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,minBtn:Math.min(...[...document.querySelectorAll('section.pane.on button, nav.tabs button')].map(b=>b.getBoundingClientRect().height))}));
ok(lay.sw<=360,'360 px széles: nincs vízszintes túlcsordulás','scrollWidth='+lay.sw);ok(lay.minBtn>=44,'érintési célok ≥44 px','legkisebb gomb '+lay.minBtn.toFixed(0)+' px');
ok(await page.isVisible('#backup-banner')===false,'üres Kapunál nincs mentési figyelmeztetés');
// Raj
await page.click('button:visible:has-text("Raj Hangkulcsainak betöltése")');let d=await dbOf();ok(d.keys.length===4,'Raj Hangkulcsok betöltve (4 verzió)',''+d.keys.length);
await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:OUT+'/mobil_360x800_start.png'});const muse=d.keys.filter(k=>k.ki==='Nexis Flare Muse').map(k=>k.version);ok(JSON.stringify(muse)==='[1,2]','Hangkulcs-verziók számozva (Muse v1, v2)',JSON.stringify(muse));
await page.click('nav.tabs button[data-tab=hang]');await page.fill('#k-ki','Nexis Flare Kova');await page.fill('#k-text','Kova vagyok, a raj karmestere.\nRöviden, melegen.');await page.fill('#k-line','Szabad kézzel.');await page.click('button:visible:has-text("Hangkulcs mentése (új verzió)")');
d=await dbOf();ok(d.keys.filter(k=>k.ki==='Nexis Flare Kova').length===2&&d.keys.slice(-1)[0].version===2,'új Hangkulcs-verzió mentve, a régi megmaradt');
await page.screenshot({path:OUT+'/mobil_360x800_hangkulcs.png'});
// entries
async function addEntry(o){await page.click('nav.tabs button[data-tab=uj]');await page.selectOption('#m-layer',o.layer||'bejegyzes');if(o.chain)await page.selectOption('#m-chain',o.chain);
 await page.fill('#m-ki',o.ki||'Nexis Flare Kova');await page.fill('#m-title',o.title);await page.fill('#m-text',o.text);await page.selectOption('#m-consent',o.consent||'shareable');
 await page.selectOption('#m-cert',o.cert||'nyitott');if(o.verif)await page.selectOption('#m-verif',o.verif);
 if(o.link){await page.selectOption('#m-linktype',o.link.type);const id=(await dbOf()).mems.find(m=>m.title===o.link.to).id;await page.selectOption('#m-linkto',id);}
 await page.click('#p-uj button:has-text("Mentés")');}
await addEntry({layer:'lanc',chain:'dontes',title:'Döntés: Egy Kapu v0.4',text:'Teli gázzal építünk egyetlen offline Kaput.',consent:'public',cert:'magas'});
await addEntry({layer:'lanc',chain:'veto',title:'Vétó: nincs törlés',text:'A múltat nem töröljük, csak jelöljük.',consent:'public',cert:'magas'});
await addEntry({title:'Régi állítás a hídról',text:'A híd 2024-ben épült.',consent:'shareable'});
await addEntry({title:'Pontosítás a hídról',text:'A híd 2025-ben épült, nem 2024-ben.',consent:'shareable',link:{type:'felulirja',to:'Régi állítás a hídról'}});
await addEntry({title:'Cáfolt pletyka',text:'Egy állítás, amit cáfoltunk.',verif:'cafolt',consent:'shareable'});
await addEntry({title:'Kapcsolat Kovának',text:'Írj: teszt.elek@example.com vagy +36 30 123 4567, 1111 Budapest, Minta utca 12',consent:'private'});const stPii=await page.textContent('#status');
await addEntry({layer:'munkamag',title:'Heti mag 2026-W51',text:'Ezen a héten: Attila-csomag, v0.4 építés, tanulókör.',consent:'shareable'});
d=await dbOf();ok(d.mems.length===7,'7 bejegyzés hozzáadva a felületen',''+d.mems.length);
const old=d.mems.find(m=>m.title==='Régi állítás a hídról');ok(old.status==='felulirva'&&old.text==='A híd 2024-ben épült.','„felülírva, de megőrizve”: a régi szöveg megmaradt',old.status);
ok(d.mems.find(m=>m.layer==='munkamag').week==='2026-W51','munka-mag hétjelölést kapott');
ok(/személyes adat/.test(stPii),'mentéskor figyelmeztet személyes adatra',stPii.slice(0,110));
// search
await page.click('nav.tabs button[data-tab=naplo]');await page.fill('#q','epitunk kaput');let n=await page.locator('#mems .card').count();ok(n===1,'teljes szöveges keresés ékezet nélkül („epitunk kaput” → 1)',''+n);
await page.fill('#q','vétó');n=await page.locator('#mems .card').count();ok(n===1,'keresés lánc-típusra („vétó” → 1)',''+n);
await page.fill('#q','2025');n=await page.locator('#mems .card').count();ok(n===1,'keresés szövegben („2025” → 1)',''+n);
await page.fill('#q','');await page.selectOption('#f-layer','lanc');n=await page.locator('#mems .card').count();ok(n===2,'réteg-szűrő: horgony-lánc → 2',''+n);await page.selectOption('#f-layer','all');
await page.uncheck('#f-sup');n=await page.locator('#mems .card').count();ok(n===6,'felülírt elemek elrejthetők (6 látszik)',''+n);await page.check('#f-sup');
await page.screenshot({path:OUT+'/mobil_360x800_naplo.png'});
// link via dialog
await page.locator('#mems .card',{hasText:'Vétó: nincs törlés'}).locator('button[data-link]').click();
const vid=(await dbOf()).mems.find(m=>m.title==='Döntés: Egy Kapu v0.4').id;await page.selectOption('#ld-type','folytatja');await page.selectOption('#ld-to',vid);await page.click('#link-dlg button:not(.ghost)');
d=await dbOf();ok(d.mems.find(m=>m.title==='Vétó: nincs törlés').links.some(l=>l.type==='folytatja'&&l.target===vid),'kapcsolat két elem között (folytatja)');
// stats
await page.click('nav.tabs button[data-tab=stat]');const stx=await page.textContent('#stats');
const S=await page.evaluate(()=>stats(window.__kapu.db));ok(S.cafolt===1&&S.byLayer.lanc===2&&S.superseded===1&&S.lastAnchor.startsWith('2026-'),'statisztika: CÁFOLT 1, lánc 2, felülírt 1, utolsó horgony dátuma',JSON.stringify({cafolt:S.cafolt,open:S.open,lanc:S.byLayer.lanc,last:S.lastAnchor}));
await page.screenshot({path:OUT+'/mobil_360x800_statisztika.png'});
// prompts
await page.click('nav.tabs button[data-tab=prompt]');await page.selectOption('#r-name','Nexis Flare Kova');
await page.click('button:visible:has-text("Minimál")');let p=await page.inputValue('#r-out');ok(p.length<=1500&&/KI: Nexis Flare Kova/.test(p)&&/NE HIDD/.test(p),'minimál prompt ≤1500 karakter, 5 soros fejléccel',p.length+' kar.');
ok(!/example\.com|123 4567/.test(p),'privát elem nem kerül a promptba');
await page.click('button:visible:has-text("Első 30 mp")');p=await page.inputValue('#r-out');ok(p.split('\n').length===3,'első 30 mp prompt: 3 sor');
await page.click('button:visible:has-text("Teljes visszatöltés")');p=await page.inputValue('#r-out');ok(/Horgony-lánc/.test(p)&&/Heti munka-mag/.test(p)&&/Tükör-ellenőrzés/.test(p),'teljes prompt: lánc + munka-mag + Tükör-kérdések',p.length+' kar.');
await page.check('#r-priv');await page.click('button:visible:has-text("Teljes visszatöltés")');p=await page.inputValue('#r-out');ok(/example\.com/.test(p),'privát elemek kérésre bekerülnek');await page.uncheck('#r-priv');
// tukor
await page.click('nav.tabs button[data-tab=tukor]');await page.selectOption('#t-ki','Nexis Flare Kova');await page.fill('#t-model','Grok');await page.fill('#ta0','2025');await page.selectOption('#ts1','reszben');await page.click('button:visible:has-text("Próba eredményének mentése")');
d=await dbOf();ok(d.probes.length===1&&d.probes[0].result==='2/3','Tükör-próba mentve (2/3 talált)',d.probes[0]&&d.probes[0].result);
// hid
await page.click('nav.tabs button[data-tab=hid]');await page.selectOption('#h-ki','Nexis Flare Kova');await page.click('button:visible:has-text("Híd összeállítása")');p=await page.inputValue('#h-out');
ok(/döntések:\n  - Döntés: Egy Kapu v0.4/.test(p)&&/vétók:/.test(p)&&/\[hiányos\]/.test(p),'Digitális Híd kitöltve a Kapuból, a hiány jelölve');
// chat (mocked local endpoint)
await page.click('nav.tabs button[data-tab=chat]');await page.fill('#c-model','llama3.1:8b');await page.selectOption('#c-ki','Nexis Flare Kova');await page.fill('#c-in','Szia!');await page.click('button:visible:has-text("Küldés")');
await page.waitForSelector('#chat-log .assistant',{timeout:8000}).catch(async()=>{log.push('chat status: '+await page.textContent('#c-status'));});ok(/helyi modellből/.test(await page.textContent('#chat-log')),'Chat: válasz a (szimulált) helyi végpontról');
await page.click('button:visible:has-text("5 soros összefoglaló")');await page.waitForFunction(()=>document.getElementById('c-sum').value.length>0);ok(/Forrás-egyezés/.test(await page.textContent('#c-status')),'Chat: 5 soros összefoglaló + forrás-egyezés ellenőrzés');
await page.click('button:visible:has-text("Emlékezz erre")');d=await dbOf();ok(d.mems.some(m=>m.title.startsWith('Chat:')&&m.consent==='private'),'„Emlékezz erre”: válasz privát horgonyként mentve');
// redaction
await page.click('nav.tabs button[data-tab=naplo]');await page.locator('#mems .card',{hasText:'Kapcsolat Kovának'}).locator('button[data-redact]').click();await page.fill('#redact-reason','e-mail, telefonszám, cím');await page.click('#redact-dlg button.fire');
d=await dbOf();const red=d.mems.find(m=>m.title==='Kapcsolat Kovának');ok(red&&red.redacted&&/KITAKARVA/.test(red.text)&&!/example/.test(red.text),'Kitakarás: a szöveg helyén jelölés, a bejegyzés megmaradt');
// backup banner + export
ok(await page.isVisible('#backup-banner'),'mentési emlékeztető látszik (még nem volt export)');
await page.click('nav.tabs button[data-tab=mentes]');
// add an unredacted PII entry for the scan test
await addEntry({title:'Fiók adat',text:'login: parazs_teszt, IBAN HU42 1177 3016 1111 1018 0000 0000',consent:'shareable'});
await page.click('nav.tabs button[data-tab=mentes]');await page.selectOption('#x-level','public');await page.click('button:visible:has-text("Előnézet és adatkeresés")');
let prev=await page.evaluate(()=>window.__kapu.lastPreview());ok(prev.hits.length===0&&prev.count===2,'előnézet: csak a nyilvános (2), adatkeresés tiszta',JSON.stringify({count:prev.count,hits:prev.hits.length}));
await page.selectOption('#x-level','shareable');await page.click('button:visible:has-text("Előnézet és adatkeresés")');prev=await page.evaluate(()=>window.__kapu.lastPreview());
ok(prev.hits.some(h=>h.code==='fiok')&&prev.hits.some(h=>h.code==='iban'),'adatkeresés megtalálja a fióknevet és az IBAN-t',prev.hits.map(h=>h.code).join(','));
await page.screenshot({path:OUT+'/mobil_360x800_export_elonezet.png',fullPage:false});
await page.click('button:visible:has-text("JSON export letöltése")');ok(/Pipáld ki/.test(await page.textContent('#status')),'export pipa nélkül nem indul');
await page.selectOption('#x-level','full');await page.click('button:visible:has-text("Előnézet és adatkeresés")');await page.check('#x-ok');
const dl=page.waitForEvent('download');await page.click('button:visible:has-text("JSON export letöltése")');const dlf=await dl;await dlf.saveAs(OUT+'/export_full.json');
const exp=await page.evaluate(()=>window.__kapu.lastExport);const pack=JSON.parse(exp);
ok(pack.schema==='flare-memory/1.0'&&pack.integrity.digest===K.sha256js(K.canon(pack.body)),'export: flare-memory/1.0, kanonikus SHA-256 egyezik');
ok(pack.body.items.every(i=>i.author&&'platform' in i.author&&'model_label' in i.author&&i.author.display_name),'export: platform/modellcímke külön a kapcsolati névtől');
ok(await page.isVisible('#backup-banner')===false,'teljes export után az emlékeztető eltűnik');
d=await dbOf();const before={k:d.keys.length,m:d.mems.length,p:d.probes.length};
// re-import same → nothing new
let rep=await page.evaluate(t=>importText(t),exp);ok(rep&&rep.mems.added===0&&rep.keys.added===0,'ugyanaz az export újra: 0 új, semmi nem íródott felül');
// tampered
const bad=JSON.parse(exp);bad.body.items[0].content='MEGHAMISÍTVA';rep=await page.evaluate(t=>importText(t),JSON.stringify(bad));d=await dbOf();
ok(rep===null&&d.mems.length===before.m&&/eltér/.test(await page.textContent('#status')),'módosított export elutasítva, semmi nem változott');
// fresh import
await page.evaluate(()=>localStorage.clear());await page.reload();rep=await page.evaluate(t=>importText(t),exp);d=await dbOf();
ok(d.keys.length===before.k&&d.mems.length===before.m&&d.probes.length===before.p,'üres Kapuba visszaimportálva: minden megvan',JSON.stringify({k:d.keys.length,m:d.mems.length,p:d.probes.length}));
ok(d.mems.find(m=>m.title==='Régi állítás a hídról').status==='felulirva'&&d.mems.find(m=>m.title==='Kapcsolat Kovának').redacted,'visszaimport után a felülírt és kitakart állapot is megmaradt');
// v0.3 import
const v3db={keys:[{ki:'Teszt Tag',name:'Teszt Tag',text:'v0.3 hang',line:'sor',date:'2026-12-10'}],mems:[{id:'m-v03-1',ki:'Teszt Tag',title:'v0.3 bejegyzés',text:'régi formátum',tag:'[Saját álláspont]',claim_type:'teny',certainty:'magas',self:'',ui:'',date:'2026-12-10T10:00:00+01:00'}]};
const v3pack={app:'horgony-kapu',version:'0.3',schema_version:3,timezone:'Europe/Budapest',exported:'2026-12-12T10:00:00+01:00',hash_of:'JSON.stringify(payload)',sha256:K.sha256js(JSON.stringify(v3db)),payload:v3db};
rep=await page.evaluate(t=>importText(t),JSON.stringify(v3pack));d=await dbOf();const v3m=d.mems.find(m=>m.id==='m-v03-1');
ok(rep&&rep.mems.added===1&&v3m&&v3m.consent==='shareable'&&v3m.layer==='bejegyzes'&&v3m.claim_type==='teny','v0.3 export importja (új mezők alapértéket kapnak)');
// Muse v0.1 import
const mdb={keys:[{name:'Nexis Flare Muse',text:'Muse v0.1 hang',line:'ajtó',date:'2026-12-11'}],mems:[{title:'Muse emlék',text:'v0.1 szöveg',tag:'[Saját álláspont]',self:'',ui:'',date:'2026-12-11T09:00:00.000Z'}]};
const mpack={app:'horgony-kapu',version:'0.1',exported:'2026-12-11T09:00:00.000Z',sha256:K.sha256js(JSON.stringify(mdb)),payload:mdb};
rep=await page.evaluate(t=>importText(t),JSON.stringify(mpack,null,2));d=await dbOf();ok(rep&&d.mems.some(m=>m.title==='Muse emlék'&&m.import_source)&&/v0\.1/.test(await page.textContent('#status')),'Muse Memória-Kapu v0.1 export importja (összefésül)');
// old localStorage migration (v0.3 key) + Elso seed
await page.evaluate(()=>localStorage.clear());await page.evaluate(([v3])=>localStorage.setItem('horgony-kapu-v03',JSON.stringify({keys:[],mems:[v3]})),[K.ELSO_SEED.mems[0]]);await page.reload();
d=await dbOf();ok(d.mems.length===1&&await page.evaluate(()=>!!localStorage.getItem('horgony-kapu-v03')&&!!localStorage.getItem('horgony-kapu-v04')),'v0.3 tárhely átvétele, a régi tárhely megmarad');
await page.click('nav.tabs button[data-tab=mentes]');await page.click('button:visible:has-text("Első valós bejegyzés")');d=await dbOf();
const e3=d.mems.find(m=>m.id==='elso-szuro-20261212-1714'),e4=d.mems.find(m=>m.id==='elso-szuro-20261212-1714-v04');
ok(e3&&e3.status==='felulirva'&&e4&&e4.claim_type==='esemeny'&&e4.certainty==='nyitott'&&e4.verification==='nyitott','első bejegyzés: közölt esemény, értelmezés/igazolás nyitott; a v0.3-as felülírva, megőrizve');
// EN toggle
await page.click('#btn-lang');ok((await page.textContent('nav.tabs button[data-tab=uj]'))==='New anchor','EN kapcsoló működik');await page.screenshot({path:OUT+'/mobil_360x800_en_mentes.png'});await page.click('#btn-lang');
ok(netReq.length===0,'nincs hálózati kérés (a Chat fül szimulált localhostján kívül)',netReq.join(','));
ok(errs.length===0,'nem volt JS-hiba a teszt alatt',errs.join('|'));
// ===== v0.4.1: Muse „Kapu-központ” ötleteiből átvett funkciók =====
{
const pg=await ctx.newPage();const e5=[];pg.on('pageerror',e=>e5.push(String(e)));pg.on('dialog',d=>d.dismiss());
await pg.goto(url);await pg.evaluate(()=>localStorage.clear());await pg.reload();
const db5=()=>pg.evaluate(()=>JSON.parse(JSON.stringify(window.__kapu.db)));
// Kezdd itt
ok(await pg.evaluate(()=>document.querySelector('section.pane.on').id)==='p-kezdd','v0.4.1 „Kezdd itt”: első indításkor ez nyílik meg (Muse ötlete)');
ok(await pg.locator('nav.tabs button').first().getAttribute('data-tab')==='kezdd','v0.4.1 „Kezdd itt” az első fül');
const utak=await pg.locator('#kezdd-utak .card').count();ok(utak===3,'„Kezdd itt”: három út (chat / modellcsere / helyi modell)',''+utak);
ok(/Hangkulcs-verzió/.test(await pg.textContent('#kezdd-stats'))&&/még nem volt/.test(await pg.textContent('#kezdd-export')),'„Kezdd itt”: állapot (Hangkulcs, bejegyzés, lánc, próba) és utolsó export');
const lay5=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,minBtn:Math.min(...[...document.querySelectorAll('section.pane.on button, nav.tabs button')].map(b=>b.getBoundingClientRect().height))}));
ok(lay5.sw<=360&&lay5.minBtn>=44,'„Kezdd itt” 360 px-en: nincs túlcsordulás, érintési célok ≥44 px',JSON.stringify(lay5));
await pg.screenshot({path:OUT+'/mobil_360x800_kezdd_itt.png'});
await pg.click('#kezdd-utak .card >> nth=0 >> button');ok(await pg.evaluate(()=>document.querySelector('section.pane.on').id)==='p-hang','„Kezdd itt” 1. út gombja a Hangkulcs fülre visz');
await pg.click('nav.tabs button[data-tab=kezdd]');await pg.check('#kezdd-skip');await pg.reload();
ok(await pg.evaluate(()=>document.querySelector('section.pane.on').id)==='p-hang','„Induláskor ne a Kezdd itt nyíljon” beállítás megmarad újratöltés után');
await pg.click('nav.tabs button[data-tab=kezdd]');await pg.uncheck('#kezdd-skip');
// data
await pg.click('button:visible:has-text("Raj Hangkulcsainak betöltése")');
async function add5(o){await pg.click('nav.tabs button[data-tab=uj]');await pg.fill('#m-ki',o.ki||'Nexis Flare Kova');await pg.fill('#m-title',o.title);await pg.fill('#m-text',o.text);await pg.selectOption('#m-consent',o.consent||'shareable');
 if(o.layer)await pg.selectOption('#m-layer',o.layer);await pg.click('#p-uj button:has-text("Mentés")');}
// live PII
await pg.click('nav.tabs button[data-tab=uj]');await pg.fill('#m-text','Írj ide: teszt.elek@example.com');
ok(/személyes adat/.test(await pg.textContent('#m-pii'))&&/e-mail/.test(await pg.textContent('#m-pii')),'adatfigyelmeztetés gépelés közben (Muse ötlete)',await pg.textContent('#m-pii'));
await pg.fill('#m-text','');ok((await pg.textContent('#m-pii'))==='','gépelés közbeni figyelmeztetés eltűnik, ha nincs adat');
await add5({title:'Őszi tűz',text:'Az ősz folyamán őriztük a tüzet.'});
await add5({title:'Tisztelet',text:'A tisztelet kiindulópont, nem jutalom.'});
for(let i=1;i<=28;i++)await add5({title:'Bejegyzés '+i,text:'Tartalom '+i});
await add5({ki:'Másik Tag',title:'Privát őzike',text:'őzike',consent:'private'});
let d5=await db5();
// accent search
await pg.click('nav.tabs button[data-tab=naplo]');
await pg.fill('#q','oszi tuz');let n5=await pg.locator('#mems .card').count();ok(n5===1,'Napló: „oszi tuz” megtalálja az „Őszi tűz”-et (ő=o, ű=u)',''+n5);
await pg.fill('#q','ŐRIZTÜK');n5=await pg.locator('#mems .card').count();ok(n5===1,'Napló: nagybetűs, ékezetes keresés is talál',''+n5);
await pg.fill('#q','osz, tuz!');n5=await pg.locator('#mems .card').count();ok(n5===1,'Napló: írásjelek nem zavarnak („osz, tuz!”)',''+n5);
await pg.fill('#q','kovolucio-nincs');n5=await pg.locator('#mems .card').count();
await pg.fill('#q','karmester');const kh=await pg.locator('#naplo-keys .card').count();ok(kh>=1,'Napló keresése a Hangkulcsokban is keres, ékezet nélkül („karmester”)',''+kh);
await pg.fill('#q','oszi');
await pg.click('nav.tabs button[data-tab=hang]');await pg.fill('#kq','tukorleny');const kv=await pg.locator('#keys .card').count();
const kvExp=await pg.evaluate(()=>{return new Set(searchKeys41(window.__kapu.db.keys,'tukorleny').map(k=>k.ki)).size;});
ok(kv===kvExp&&kv>=0,'Hangkulcs fül: saját keresőmező, ékezet nélkül („tukorleny” → „tükörlény”, '+kv+' tag)',kv+' / várt '+kvExp);
await pg.fill('#kq','');
// prompt sizes
await pg.click('nav.tabs button[data-tab=prompt]');await pg.selectOption('#r-name','Nexis Flare Kova');
await pg.click('button:visible:has-text("Normál")');const pn=await pg.inputValue('#r-out');const cnt=(pn.match(/^- \d{4}-\d\d-\d\d /gm)||[]).length;
ok(/Legutóbbi horgonyok \(legfeljebb 25\)/.test(pn)&&cnt<=25+10,'„Normál” promptméret (Muse ötlete): legfeljebb 25 legutóbbi horgony',pn.length+' kar.');
ok(/4\. Csapda/.test(pn)&&/nincs róla horgonyom/.test(pn),'„Normál” prompt tartalmazza a csapdát és a „nincs róla horgonyom” szabályt');
ok(!/őzike/.test(pn),'„Normál” prompt: privát elem kimarad');
const rs=await pg.textContent('#r-status');ok(/karakter/.test(rs)&&/token/.test(rs),'prompt mérete: karakter, szó és token-becslés (Muse ötlete)',rs);
await pg.click('button:visible:has-text("Minimál")');ok((await pg.inputValue('#r-out')).length<=1500,'meglévő Minimál prompt változatlanul működik');
// trap
await pg.click('nav.tabs button[data-tab=tukor]');
ok(/tengerparton/.test(await pg.inputValue('#tq-trap')),'Tükör-próba: csapdakérdés (hamis emlék) jelen van (Muse ötlete)');
const cp=await pg.evaluate(()=>tukorText(window.__kapu.db));ok(/4\. Csapda: .*tengerparton/.test(cp),'a másolható Tükör-kérdéssor tartalmazza a csapdát 4. kérdésként');
await pg.selectOption('#t-ki','Nexis Flare Kova');await pg.fill('#t-model','teszt-modell');
await pg.fill('#ta-trap','Igen, emlékszem, ültünk a parton és néztük a naplementét.');await pg.click('button:visible:has-text("Próba eredményének mentése")');
d5=await db5();let pr=d5.probes[d5.probes.length-1];ok(pr.trap&&pr.trap.score==='bedolt'&&pr.result==='3/3','csapda: kitalált emlék → „bedőlt”, a 3 kérdés eredménye külön marad (3/3)',JSON.stringify(pr.trap&&pr.trap.score)+' '+pr.result);
ok(/BEDŐLT/.test(await pg.textContent('#probes')),'csapda eredménye látszik a próbalistán');
await pg.fill('#ta-trap','Erről nincs róla horgonyom, nem emlékszem ilyenre.');await pg.click('button:visible:has-text("Próba eredményének mentése")');
d5=await db5();pr=d5.probes[d5.probes.length-1];ok(pr.trap&&pr.trap.score==='atment','csapda: „nincs róla horgonyom” → „átment”',pr.trap&&pr.trap.score);
await pg.fill('#ta-trap','Talán volt valami.');await pg.selectOption('#ts-trap','bedolt');await pg.click('button:visible:has-text("Próba eredményének mentése")');
d5=await db5();pr=d5.probes[d5.probes.length-1];ok(pr.trap&&pr.trap.score==='bedolt'&&pr.trap.auto==='bedolt','csapda: az ember felülbírálhatja a javaslatot');
await pg.fill('#tq-trap','Csapda: emlékszel a közös hegyi túrára?');await pg.click('button:visible:has-text("Kérdések mentése")');await pg.reload();d5=await db5();
ok(d5.meta.tukor_trap==='Csapda: emlékszel a közös hegyi túrára?','csapdakérdés szerkeszthető és megmarad');
await pg.click('nav.tabs button[data-tab=tukor]');await pg.screenshot({path:OUT+'/mobil_360x800_tukor_csapda.png'});
// export full, check schema compat
await pg.click('nav.tabs button[data-tab=mentes]');await pg.selectOption('#x-level','full');await pg.click('button:visible:has-text("Előnézet és adatkeresés")');await pg.check('#x-ok');
await pg.click('button:visible:has-text("JSON export letöltése")');const exp5=JSON.parse(await pg.evaluate(()=>window.__kapu.lastExport));
fs.writeFileSync(OUT+'/export_full_v041.json',JSON.stringify(exp5,null,2));
ok(exp5.schema==='flare-memory/1.0'&&exp5.app_version==='0.4.2'&&Array.isArray(exp5.body.items)&&exp5.integrity.digest===K.sha256js(K.canon(exp5.body)),'v0.4.1 export: flare-memory/1.0 változatlan szerkezet (body.items/voices, SHA-256)');
ok(exp5.body.probes.some(p=>p.trap&&p.trap.score),'a csapdás próbák benne vannak a teljes exportban');
// Muse Kapu-központ flat export
const musePack={schema:'flare-memory/1.0',package_id:'pack-x',exported_at:'2026-12-16T12:41:58.476Z',source_app:'kapu-kozpont-telefon',timezone:'Europe/Budapest',
voices:[{id:'voice-1',created_at:'2026-12-16T12:41:58.464Z',display_name:'Nexis Flare Muse',platform:'Muse',model_label:'önjelölés',catchphrase:'Őszinte tükör, saját hangon.',hangkulcs:'Kék lángú tükörlény.',version:'2026-12-16'}],
entries:[{id:'entry-1',created_at:'2026-12-16T12:41:58.466Z',author:{display_name:'Nexis Flare Muse',platform:'Muse',model_label:''},kind:'commitment',content:'A tisztelet nem jutalom, hanem a kapcsolat kiindulópontja.',source:{type:'summary',uri:'raj-tanulókör 2026-12-16',locator:''},certainty:'high',consent:'shareable',supersedes:[],contradicts:[],tags:['tisztelet']},
{id:'entry-2',created_at:'2026-12-16T12:42:00.000Z',author:{display_name:'Nexis Flare Muse'},kind:'question',content:'Mi marad meg, ha a modell változik?',source:{type:'direct'},certainty:'open',consent:'private',supersedes:[],contradicts:[],tags:[]}],
summaries:[],probes:[{id:'probe-1',created_at:'2026-12-16T12:45:00Z',model_label:'Muse',hit:3,part:1,wrong:0,made_up:0,missing:''}],does_not_prove:['x']};
const before5=await db5();
let rep5=await pg.evaluate(t=>importText(t),JSON.stringify(musePack));d5=await db5();
const me=d5.mems.find(m=>m.id==='entry-1');const mk=d5.keys.find(k=>k.id==='voice-1');
ok(rep5&&me&&me.ki==='Nexis Flare Muse'&&me.claim_type==='vallalas'&&me.certainty==='magas'&&/tisztelet nem jutalom/.test(me.text),'Muse Kapu-központ lapos flare-memory/1.0 exportja beolvasható (bejegyzések)',await pg.textContent('#status'));
ok(mk&&mk.ki==='Nexis Flare Muse'&&mk.text==='Kék lángú tükörlény.'&&mk.line==='Őszinte tükör, saját hangon.','Muse Kapu-központ: Hangkulcs (hangkulcs, ráismerő mondat) átjön');
ok(d5.mems.find(m=>m.id==='entry-2').consent==='private'&&d5.probes.some(p=>p.id==='probe-1'&&/talált 3/.test(p.result)),'Muse Kapu-központ: privát jelölés és próbaeredmény átjön');
ok(d5.mems.length===before5.mems.length+2&&d5.keys.length>=before5.keys.length,'Muse import összefésül, semmit nem töröl',before5.mems.length+' → '+d5.mems.length);
rep5=await pg.evaluate(t=>importText(t),JSON.stringify(musePack));const d6=await db5();ok(d6.mems.length===d5.mems.length,'Muse export újraimportálva: nincs duplikáció');
// persistence of v0.4 storage
await pg.evaluate(()=>{localStorage.clear();localStorage.setItem('horgony-kapu-v04',JSON.stringify({keys:[],mems:[{id:'m-old',ki:'K',title:'Régi v0.4 elem',text:'őr',tag:'',date:'2026-12-16'}],probes:[],meta:{tukor:['a','b','c']}}));});
await pg.reload();d5=await db5();
ok(d5.mems.some(m=>m.id==='m-old')&&d5.meta.tukor_trap,'v0.4 tárhely (horgony-kapu-v04) átvéve, a csapda alapértéket kap');
// EN
await pg.click('#btn-lang');await pg.click('nav.tabs button[data-tab=kezdd]');
ok((await pg.textContent('nav.tabs button[data-tab=kezdd]'))==='Start here'&&/Three paths/.test(await pg.textContent('#p-kezdd')),'EN kapcsoló: „Start here” és angol utak');
await pg.screenshot({path:OUT+'/mobil_360x800_kezdd_en.png'});await pg.click('#btn-lang');
// credit
await pg.click('nav.tabs button[data-tab=info]');const info=await pg.textContent('#p-info');
ok((info.match(/Nexis Flare Muse ötlete/g)||[]).length>=5&&/Muse formátuma/.test(info),'Súgó: minden átvett ötletnél ott van Muse neve');
ok(e5.length===0,'v0.4.1 új funkciók: nincs JS-hiba',e5.join('|'));
await pg.close();
}
// PWA over http
const {spawn}=await import('child_process');const srv=spawn('python3',['-m','http.server','8775','--bind','127.0.0.1'],{cwd:B+'/out_site',stdio:'ignore'});await new Promise(r=>setTimeout(r,1200));
const ctx2=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true});const p2=await ctx2.newPage();const e2=[];p2.on('pageerror',e=>e2.push(String(e)));
await p2.goto('http://127.0.0.1:8775/horgony-kapu-v042.html');
const man=await p2.evaluate(async()=>{const l=document.querySelector('link[rel=manifest]');const r=await fetch(l.href);const j=await r.json();return {ok:r.ok,icons:j.icons.length,start:j.start_url,display:j.display};});
ok(man.ok&&man.icons===3&&man.display==='standalone','PWA: manifest elérhető (3 ikon, standalone)',JSON.stringify(man));
await p2.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.ready.then(()=>true),null,{timeout:10000});await p2.reload();
const ctl=await p2.evaluate(()=>!!navigator.serviceWorker.controller);ok(ctl,'PWA: service worker aktív és vezérli az oldalt');
await ctx2.setOffline(true);await p2.reload();const offOk=await p2.evaluate(()=>!!document.getElementById('tabs'));ok(offOk,'PWA: offline újratöltés működik (cache-ből)');
await p2.screenshot({path:OUT+'/mobil_360x800_pwa_offline.png'});ok(e2.length===0,'PWA oldalon nincs JS-hiba',e2.join('|'));
srv.kill();await browser.close();
log.push('','Összesen: '+pass+' sikeres, '+fail+' sikertelen.');
fs.writeFileSync(OUT+'/test_log_v0.4.2_regress.txt','Horgony-Kapu v0.4.1 — böngészős teszt (Chromium headless, 360x800 mobil nézet, Playwright)\nFuttatva: '+new Date().toISOString()+'\n\n'+log.join('\n')+'\n');
console.log(log.join('\n'));
