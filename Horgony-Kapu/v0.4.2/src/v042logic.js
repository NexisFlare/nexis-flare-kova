/* ===== Kapu v0.4.2 – Gyurik János tesztelő javaslatai alapján =====
   1) A privátnak jelölt bejegyzések minden generált promptból (Visszatöltő Prompt, Digitális Híd átadás, Chat rendszerprompt) alapból kimaradnak;
      egyértelműen feliratozott kapcsolóval kérhetők bele. Az export és a biztonsági mentés továbbra is mindent megtart.
   2) Minden bejegyzés forráslinkje (URL) a forrástípus mellett megjelenik a generált promptokban és a Markdown exportban
      (a flare-memory/1.0 JSON exportban eddig is ott volt: source.uri). Link nélküli bejegyzésnél csak a típus látszik.
   3) Pontosabb megfogalmazás: nem azt ígérjük, hogy az MI „emlékszik” modellváltáskor, hanem azt, hogy a kiválasztott előzményeidet
      átviheted az új beszélgetésbe / új modellhez.
   A tárolás kulcsa marad `horgony-kapu-v04`, a séma változatlan: a régi adatok és exportok továbbra is beolvashatók. */
CONFIG.version=VERSION;CONFIG.title='Egy Kapu — Offline Horgony- és Memória-Kapu v0.4.2';

/* ---- 2) forráslink a forrástípus mellett ---- */
function srcLink42(m){return s(m&&m.source_uri).trim();}
function srcTag42(m){const u=srcLink42(m);const loc=s(m&&m.source_locator).trim();return s(m&&m.tag)+(u?' · forrás: '+u+(loc?' ('+loc+')':''):'');}
function srcSuffix42(m){const u=srcLink42(m);const loc=s(m&&m.source_locator).trim();return u?' [forrás: '+s(m.tag)+' · '+u+(loc?' ('+loc+')':'')+']':'';}
const buildReloadPrompt_v041=buildReloadPrompt;
buildReloadPrompt=function(db,ki){
const key=latestKey(db.keys,ki);
const mine=db.mems.filter(m=>(normKi(m.ki)||UNKNOWN)===ki);
const recent=mine.slice(-5).reverse().map(m=>'- '+srcTag42(m)+' ('+CLAIM_TYPES[normClaim(m.claim_type)].label+', bizonyosság: '+CERTAINTIES[normCert(m.certainty)].label.toLowerCase()+') '+s(m.title)+(m.utkozes?' '+m.utkozes:'')+': '+s(m.text)).join('\n');
const head=key?('Hangkulcs — '+key.name+' ('+(key.date||'')+')\n'+key.text+'\nRáismerő mondat: »'+key.line+'«')
:('('+ki+': nincs mentett Hangkulcs)');
return head+'\n\nFriss horgonyok – '+ki+' (utolsó '+Math.min(5,mine.length)+'):\n'+(recent||'(még nincs bejegyzés)')+
'\n\nKérlek, ezen a hangon folytasd: fejléc, forrásjelölés, bizonytalanság kimondása, múlt törlése nélkül.'+
'\nEz a blokk nem emlék, hanem horgony: iránytű, nem varázsige.';};
chainLine=function(m){return '- '+s(m.date).slice(0,10)+' '+(CHAIN_TYPES[m.chain_type]||LAYERS[m.layer])+': '+s(m.title)+' — '+s(m.text).replace(/\s+/g,' ')+srcSuffix42(m);};
buildNormalPrompt=function(db,ki,incPriv){if(!incPriv)db=pub(db);const key=latestKey(db.keys,ki);
const mine=db.mems.filter(m=>m.ki===ki&&m.status!=='felulirva').slice().sort((a,b)=>s(b.date).localeCompare(s(a.date))).slice(0,NORMAL_N);
const parts=['Bármely MI-nek szóló fejléc (flare-memory/1.0):\n'+anyAiHeader(db,ki)];
if(key)parts.push('Hangkulcs v'+key.version+' ('+key.date+'):\n'+key.text+(key.line?'\nRáismerő mondat: »'+key.line+'«':''));
parts.push('Legutóbbi horgonyok (legfeljebb '+NORMAL_N+'):\n'+(mine.map(m=>'- '+s(m.date).slice(0,10)+' '+srcTag42(m)+' ('+CLAIM_TYPES[normClaim(m.claim_type)].label+', '+CERTAINTIES[normCert(m.certainty)].label.toLowerCase()+') '+s(m.title)+': '+s(m.text).replace(/\s+/g,' ')).join('\n')||'(még nincs)'));
const ch=chainOf(db,ki);if(ch.length)parts.push('Horgony-lánc (döntések, vétók, ígéretek):\n'+ch.map(chainLine).join('\n'));
parts.push(tukorText(db));parts.push(NOT_PROOF);return parts.join('\n\n');};
const buildHid_v041=buildHid;
buildHid=function(db,ki,incPriv){const base=incPriv?db:pub(db);const out=buildHid_v041(db,ki,incPriv);
const mine=base.mems.filter(m=>(!ki||m.ki===ki)&&m.status!=='felulirva');
const withUri=mine.filter(m=>m.source_uri).slice(-8);
if(!withUri.length)return out;
let i=0;const lines=out.split('\n');let inLinks=false;
for(let j=0;j<lines.length;j++){if(lines[j]==='linkek:'){inLinks=true;continue;}
 if(inLinks){if(!/^  - /.test(lines[j])){inLinks=false;continue;}const m=withUri[i++];if(m)lines[j]='  - '+s(m.tag)+' · '+m.source_uri+(m.source_locator?' ('+m.source_locator+')':'');}}
return lines.join('\n');};
buildMarkdown=function(db,level){const ms=db.mems.filter(m=>consentOk(m,level||'shareable'));
return '# Horgony-Kapu v'+VERSION+' — export ('+budapestNow()+')\n\n## Hangkulcsok\n'+db.keys.map(k=>'### '+k.name+' v'+k.version+' ('+k.date+')\n'+k.text+'\n> '+k.line).join('\n\n')+
'\n\n## Bejegyzések\n'+ms.map(m=>'- **'+m.title+'** · '+m.ki+' · '+s(m.date).slice(0,16)+' · '+LAYERS[m.layer]+(m.chain_type?' / '+CHAIN_TYPES[m.chain_type]:'')+' · '+CLAIM_TYPES[m.claim_type].label+' · '+m.certainty+(m.status==='felulirva'?' · felülírva, megőrizve':'')+' · forrástípus: '+srcTag42(m).replace(' · forrás: ',' · forráslink: ')+'\n  '+s(m.text).replace(/\n/g,'\n  ')).join('\n')+'\n';};


/* ---- 1) ha a felhasználó kéri a privátokat, a fejléc is azokat a bejegyzéseket vegye figyelembe ---- */
const anyAiHeader_v041=anyAiHeader;
anyAiHeader=function(db,ki){if(db&&db.__incPriv42){const keep=pub;pub=function(x){return x;};try{return anyAiHeader_v041(db,ki);}finally{pub=keep;}}return anyAiHeader_v041(db,ki);};
function withPriv42(db,incPriv){return incPriv?Object.assign({},db,{__incPriv42:true}):db;}
const buildPrompt_v041=buildPrompt;
buildPrompt=function(db,ki,mode,budget,incPriv){return buildPrompt_v041(withPriv42(db,incPriv),ki,mode,budget,incPriv);};
const buildNormalPrompt_42=buildNormalPrompt;
buildNormalPrompt=function(db,ki,incPriv){return buildNormalPrompt_42(withPriv42(db,incPriv),ki,incPriv);};

/* ---- 3) pontosabb megfogalmazás a „Kezdd itt” képernyőn ---- */
const KEZDD_BEVEZETO={hu:'A kiválasztott előzményeidet (Hangkulcs, horgonyok, döntések, ígéretek) itt őrzöd a saját gépeden, és átviheted az új beszélgetésbe vagy egy új modellhez.',
en:'You keep your selected history (voice key, anchors, decisions, promises) here on your own device, and you can carry it into a new conversation or to a new model.'};
KEZDD_UTAK[1].szoveg='Készíts teljes exportot (Mentés fül), az új modellnek add át a Visszatöltő Promptot a kiválasztott előzményeiddel, utána futtasd a Tükör-próbát a csapdával együtt. Mérjük, mi ment át, nem reméljük.';

if(typeof module!=='undefined'&&module.exports){Object.assign(module.exports,{srcTag42,srcSuffix42,buildReloadPrompt,chainLine,buildNormalPrompt,buildHid,buildMarkdown,KEZDD_BEVEZETO});}
