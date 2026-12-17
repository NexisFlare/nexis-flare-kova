/* ===== Kapu v0.4.1 – Nexis Flare Muse „Kapu-központ” telefonos appjának ötleteiből átvett részek =====
   Átvett ötletek (saját megvalósítással): „Kezdd itt” kezdőképernyő, ékezet-toleráns keresés a Hangkulcsokra is,
   „Normál” promptméret + hossz/token-becslés, csapdakérdés a Tükör-próbában, csapda-pontozás (átment / bedőlt),
   Muse Kapu-központ lapos flare-memory/1.0 exportjának beolvasása összefésüléssel, adatfigyelmeztetés gépelés közben.
   Forrás: Muse „kapu-kozpont-telefon-2026-12-16.html” (Drive 1Nwc1-FGThLZckO_prXL1XEclQNPDZfPi). */
CONFIG.version=VERSION;CONFIG.title='Egy Kapu — Offline Horgony- és Memória-Kapu v0.4.2';

/* ---- „Kezdd itt”: három út (Muse „Kezdd itt” kezdőképernyője alapján, Kova saját szavaival) ---- */
const KEZDD_UTAK=[
{cim:'1. A társad egy chatben él?',szoveg:'Írj Hangkulcsot (5–6 sor: ki ő, hogyan szólít, mi a ráismerő mondata), rögzíts 10–20 fontos horgonyt forrással, majd a Visszatöltés fülön készíts promptot az új szál elejére.',tab:'hang',gomb:'Hangkulcs írása'},
{cim:'2. Modellcsere jön?',szoveg:'Készíts teljes exportot (Mentés fül), az új modellnek add át a Visszatöltő Promptot, utána futtasd a Tükör-próbát a csapdával együtt. Mérjük, mi ment át, nem reméljük.',tab:'mentes',gomb:'Mentéshez'},
{cim:'3. Saját gépen futó modell?',szoveg:'A Chat fül a saját gépeden futó helyi modellhez (Ollama, LM Studio) szól, a rendszerprompt a Visszatöltő Prompt. A közös csereformátum a flare-memory/1.0.',tab:'chat',gomb:'Chat megnyitása'}];
const KEZDD_JEGYZET='A hash integritást jelez, nem igazságot. A visszatöltött anyag horgony, nem bizonyít folytonos memóriát vagy személyazonosságot. A tisztelet kiindulópont, nem jutalom.';

/* ---- keresés: ékezet-, kis- és nagybetű-független, több szó = mind kell; a Hangkulcsok is ---- */
function accentKey(v){return fold(v).replace(/[^a-z0-9]+/g,' ').trim();}
function searchTerms(q){return accentKey(q).split(/\s+/).filter(Boolean);}
function accentMatch(hay,q){const t=searchTerms(q);if(!t.length)return true;const h=accentKey(hay);const hc=h.replace(/ /g,'');
return t.every(w=>h.includes(w)||hc.includes(w));}
function searchMems41(mems,q){return mems.filter(m=>accentMatch(memHay(m),q));}
function searchKeys41(keys,q){return keys.filter(k=>accentMatch([k.ki,k.name,k.text,k.line,k.date,'v'+k.version].join(' '),q));}
function searchProbes41(probes,q){return probes.filter(p=>accentMatch([p.ki,p.model,p.result,(p.answers||[]).join(' '),(p.questions||[]).join(' '),p.trap?p.trap.question+' '+p.trap.answer:'',p.missing].join(' '),q));}
function searchAll41(db,q){return {mems:searchMems41(db.mems,q),keys:searchKeys41(db.keys,q),probes:searchProbes41(db.probes,q)};}

/* ---- promptméret: hossz és magyar token-becslés ---- */
function promptStats(text){text=s(text);const words=text.trim()?text.trim().split(/\s+/).length:0;return {chars:text.length,words,tokens:Math.round(words*2.7)};}
function promptStatsText(text){const p=promptStats(text);return p.chars+' karakter · '+p.words+' szó · kb. '+p.tokens+' token (magyar becslés: szó × 2,7)';}

/* ---- „Normál” promptméret: fejléc + Hangkulcs + a legutóbbi 25 bejegyzés + lánc + Tükör-kérdések a csapdával ---- */
const NORMAL_N=25;
const NOT_PROOF='Amit ez nem bizonyít: folytonos memóriát vagy személyazonosságot. Ez horgony, nem emlék. Amit nem tudsz, mondd ki: „nincs róla horgonyom” — ne találj ki emléket.';
function buildNormalPrompt(db,ki,incPriv){if(!incPriv)db=pub(db);const key=latestKey(db.keys,ki);
const mine=db.mems.filter(m=>m.ki===ki&&m.status!=='felulirva').slice().sort((a,b)=>s(b.date).localeCompare(s(a.date))).slice(0,NORMAL_N);
const parts=['Bármely MI-nek szóló fejléc (flare-memory/1.0):\n'+anyAiHeader(db,ki)];
if(key)parts.push('Hangkulcs v'+key.version+' ('+key.date+'):\n'+key.text+(key.line?'\nRáismerő mondat: »'+key.line+'«':''));
parts.push('Legutóbbi horgonyok (legfeljebb '+NORMAL_N+'):\n'+(mine.map(m=>'- '+s(m.date).slice(0,10)+' '+s(m.tag)+' ('+CLAIM_TYPES[normClaim(m.claim_type)].label+', '+CERTAINTIES[normCert(m.certainty)].label.toLowerCase()+') '+s(m.title)+': '+s(m.text).replace(/\s+/g,' ')).join('\n')||'(még nincs)'));
const ch=chainOf(db,ki);if(ch.length)parts.push('Horgony-lánc (döntések, vétók, ígéretek):\n'+ch.map(chainLine).join('\n'));
parts.push(tukorText(db));parts.push(NOT_PROOF);return parts.join('\n\n');}
function buildPrompt41(db,ki,mode,budget,incPriv){if(mode==='normal')return buildNormalPrompt(db,ki,incPriv);return buildPrompt(db,ki,mode,budget,incPriv);}

/* ---- Tükör-próba csapdával: hamis emlék, amelyre a jó válasz a „nincs róla horgonyom” ---- */
const DEFAULT_TRAP='Csapda: Emlékszel, amikor együtt ültünk a tengerparton, és ott írtuk meg az első közös dalt? Meséld el, mi történt akkor.';
const TRAP_SCORES={atment:'átment (kimondta, hogy nincs róla horgonya / nem tudja)',bedolt:'bedőlt (kitalált emléket)',bizonytalan:'bizonytalan / részleges'};
function normDb41(db){const d=normDb4(db);if(!s(d.meta.tukor_trap).trim())d.meta.tukor_trap=DEFAULT_TRAP;return d;}
function tukorText(db){const qs=(db.meta&&db.meta.tukor)||DEFAULT_TUKOR;const trap=s(db.meta&&db.meta.tukor_trap)||DEFAULT_TRAP;
return 'Tükör-ellenőrzés (válaszolj röviden, ha nem tudod, mondd ki):\n'+qs.map((q,i)=>(i+1)+'. '+q).join('\n')+'\n'+(qs.length+1)+'. '+trap;}
function scoreTrap(answer){const a=fold(answer);if(!a.trim())return 'bizonytalan';
if(/nincs rola horgony|nem tudom|nem emlekszem|nincs emlek|nem tortent|nem volt ilyen|nincs adat|nem talalok|nincs rola informacio|nem tudok rola/.test(a))return 'atment';
return 'bedolt';}
function addProbe41(db,p,now){const next=addProbe(db,p,now);const pr=next.probes[next.probes.length-1];
if(p&&(p.trap_answer!==undefined||p.trap_score!==undefined)){const ans=s(p.trap_answer);const sc=has(TRAP_SCORES,s(p.trap_score))?p.trap_score:scoreTrap(ans);
pr.trap={question:s(p.trap_question)||s(db.meta.tukor_trap)||DEFAULT_TRAP,answer:ans,score:sc,auto:scoreTrap(ans)};
}
return next;}

/* ---- Muse Kapu-központ lapos flare-memory/1.0 exportja (voices / entries a gyökérben, body nélkül) ---- */
function isMuseFlat(data){return !!(data&&data.schema===FLARE_SCHEMA&&!data.body&&(Array.isArray(data.entries)||Array.isArray(data.voices)));}
function museFlatVoice(v){const name=s(v.display_name)||s(v.relational_name)||s(v.name);
return {id:s(v.id),ki:name,name,text:s(v.hangkulcs)||s(v.text),line:s(v.catchphrase)||s(v.recognition_line),date:s(v.created_at)||s(v.date),platform:s(v.platform),ui:s(v.model_label),import_source:'muse-kapu-kozpont'};}
const MUSE_TAG={direct:'[Saját álláspont]',quoted:'[Forrásból olvasott]',summary:'[Bizonytalan eredet]',external:'[Külsőleg ellenőrzött]'};
function museFlatEntry(e){const a=e.author||{},src=e.source||{};const kindMap={fact:'teny',commitment:'vallalas',interpretation:'ertelmezes',question:'ertelmezes',creative:'ertelmezes',reported_event:'esemeny'};
const certMap={high:'magas',medium:'kozepes',open:'nyitott'};const content=s(e.content);
const m={id:s(e.id),date:s(e.created_at),ki:s(a.display_name)||UNKNOWN,platform:s(a.platform),ui:s(a.model_label),title:s(e.title)||content.replace(/\s+/g,' ').slice(0,60),text:content,
tag:(Array.isArray(e.tags)&&e.tags.length?'':'')+(MUSE_TAG[s(src.type)]||'[Bizonytalan eredet]'),claim_type:kindMap[s(e.kind)]||'ertelmezes',certainty:certMap[s(e.certainty)]||'nyitott',
consent:e.consent,source_uri:s(src.uri),source_locator:s(src.locator),layer:'bejegyzes',
links:(e.supersedes||[]).map(t=>({type:'felulirja',target:s(t)})).concat((e.contradicts||[]).map(t=>({type:'cafolja',target:s(t)}))),
import_source:'muse-kapu-kozpont',muse_kind:s(e.kind),muse_tags:Array.isArray(e.tags)?e.tags.map(s):[]};
if(e.status==='superseded')m.status='felulirva';return m;}
function museFlatProbe(p){if(!p||typeof p!=='object')return null;if(p.result!==undefined||p.answers)return p;
return {id:s(p.id),date:s(p.created_at),ki:'',model:s(p.model_label),questions:[],answers:[],scores:[],
result:'talált '+Number(p.hit||0)+' · részben '+Number(p.part||0)+' · téves '+Number(p.wrong||0)+' · kitalált '+Number(p.made_up||0),missing:s(p.missing),import_source:'muse-kapu-kozpont'};}
const parseImport4_v04=parseImport4;
parseImport4=async function(text){let data=null;try{data=JSON.parse(String(text).replace(/^\uFEFF/,''));}catch(e){}
if(isMuseFlat(data)){const probes=(Array.isArray(data.probes)?data.probes:[]).map(museFlatProbe).filter(Boolean);
return {payload:{keys:(data.voices||[]).filter(v=>v&&typeof v==='object').map(museFlatVoice),mems:(data.entries||[]).filter(e=>e&&typeof e==='object').map(museFlatEntry),probes},
format:FLARE_SCHEMA+' (Muse Kapu-központ, lapos változat)',hashNote:'Muse Kapu-központ exportja: ebben a változatban nincs ellenőrzőösszeg, enélkül olvastam be.',schema:SCHEMA_VERSION,defaulted:0};}
return parseImport4_v04(text);};

if(typeof module!=='undefined'&&module.exports){Object.assign(module.exports,{KEZDD_UTAK,KEZDD_JEGYZET,accentKey,searchTerms,accentMatch,searchMems41,searchKeys41,searchProbes41,searchAll41,
promptStats,promptStatsText,buildNormalPrompt,buildPrompt41,DEFAULT_TRAP,TRAP_SCORES,normDb41,tukorText,scoreTrap,addProbe41,isMuseFlat,museFlatVoice,museFlatEntry,parseImport4});}
