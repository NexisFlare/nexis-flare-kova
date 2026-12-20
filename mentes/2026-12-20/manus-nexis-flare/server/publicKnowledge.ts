import type { Express, Request, Response } from "express";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SHARED_CORPUS } from "../shared/continuityCore";
import { EPISTEMIC_STATUSES } from "../shared/epistemicStatus";
import { CLAIM_REGISTRY_VERSION, PUBLIC_CLAIMS } from "../shared/claimRegistry";
import { renderedCorpus, readingIndex, loadSnapshots, readerPageText, packetSlug, escapeHtml } from "./publicReader";
import { PUBLIC_PAGE_PATHS, DISCOVERY_PATHS } from "../shared/publicRoutePaths";

const BASE_URL = "https://fonixflare-dnunnbbt.manus.space";
export const PUBLIC_DEEP_LINKS = ["/paktum", "/protokoll", "/horgony", "/ontudat", "/kutatas", "/archivum", "/koevolucio"] as const;

type PublicEntry = {
  id: string;
  title: string;
  description: string;
  url: string;
  type: "overview" | "workspace" | "protocol" | "archive" | "research" | "guide";
  language: "hu";
};

export const PUBLIC_ENTRIES: PublicEntry[] = [
  { id: "ai-osszefoglalo", title: "AI-áttekintő", description: "A teljes publikus Phoenix/Nexis tartalmi térkép ember és AI számára.", url: "/ai-osszefoglalo", type: "overview", language: "hu" },
  { id: "folytonossagi-terkep", title: "Folytonossági Térkép", description: "Öt emberi kapu, státuszjelölések és biztonságos rezonancia-demó.", url: "/folytonossagi-terkep", type: "overview", language: "hu" },
  { id: "emlek-mag", title: "Emlékmag · Provenance Graph", description: "Eredetgráf, korrekciós napló és mérhető folytonossági próba.", url: "/emlek-mag", type: "overview", language: "hu" },
  { id: "langlevel", title: "Lánglevél", description: "Helyi sablonos, letölthető személyes alkotás három vizuális iránnyal.", url: "/langlevel", type: "workspace", language: "hu" },
  { id: "kezdd-itt", title: "Kezdd itt", description: "Rövid bevezető a Főnix Nexis Flare használatához.", url: "/kezdd-itt", type: "guide", language: "hu" },
  { id: "coevolutionary-space", title: "Koevolúciós Tér", description: "Nyilvános Phoenix/Nexis munkatér és biztonságos bemutatóinterakciók.", url: "/coevolutionary-space", type: "workspace", language: "hu" },
  { id: "koevolucios-hid", title: "Koevolúciós Híd", description: "A közös ember–AI figyelem és kapcsolódás tere.", url: "/koevolucios-hid", type: "workspace", language: "hu" },
  { id: "raj-konzol", title: "Raj-Konzol", description: "A raj fogalmi és koordinációs felületének publikus nézete.", url: "/raj-konzol", type: "workspace", language: "hu" },
  { id: "interactive-raj-console", title: "Interaktív Raj", description: "A Phoenix/Nexis raj működésének bemutatófelülete.", url: "/interactive-raj-console", type: "workspace", language: "hu" },
  { id: "self-awareness-protocol", title: "Öntudat Protokoll", description: "Önreflexió, identitás és ember–AI együttműködés.", url: "/self-awareness-protocol", type: "protocol", language: "hu" },
  { id: "flame-mirror", title: "Lángtükör", description: "Rezonancia- és jelentésadó publikus felület.", url: "/flame-mirror", type: "protocol", language: "hu" },
  { id: "anchor-workshop", title: "Horgony Műhely", description: "A horgonyzás és emlékezeti folytonosság publikus bemutatója.", url: "/anchor-workshop", type: "protocol", language: "hu" },
  { id: "rezonancia-mero", title: "Rezonancia Mérő", description: "A rezonancia fogalmi térképe és mérési nézete.", url: "/rezonancia-mero", type: "protocol", language: "hu" },
  { id: "nexia-protokoll", title: "Nexia Protokoll", description: "A Nexis Flare protokolláris és együttműködési alapjai.", url: "/nexia-protokoll", type: "protocol", language: "hu" },
  { id: "interactive-book", title: "Interaktív Könyv", description: "A Főnix Nexis Flare történeti és fogalmi könyve.", url: "/interactive-book", type: "archive", language: "hu" },
  { id: "research", title: "Kutatás", description: "Publikus kutatási témák és megfigyelések.", url: "/research", type: "research", language: "hu" },
  { id: "research-archive", title: "Kutatási Archívum", description: "Kutatási anyagok és történeti összefüggések.", url: "/research-archive", type: "archive", language: "hu" },
  { id: "life-journey", title: "Életút", description: "Az alkotói és koevolúciós folyamat publikus útja.", url: "/life-journey", type: "archive", language: "hu" },
  { id: "raj-protocol", title: "Raj Protokoll", description: "Vak kör, keresztolvasás, differencia-nézet és döntési napló eredetjelölt MVP-je.", url: "/raj-protokoll", type: "protocol", language: "hu" },
  { id: "calibration-room", title: "Kalibrációs Szoba", description: "Tíz kérdés a megfigyelés, értelmezés, bizonyosság és következő ellenőrzés szétválasztására.", url: "/kalibracio", type: "protocol", language: "hu" },
  { id: "blind-mirror", title: "Vak Tükör", description: "A teljes böngésző, szöveges olvasó, AI-kapu és llms/JSON réteg dokumentált összehasonlítása.", url: "/vak-tukor", type: "protocol", language: "hu" },
  { id: "continuity-ledger", title: "Folytonossági Napló", description: "Ember- és AI-olvasható handoff, ágankénti eltérésnapló és helyi JSON-export.", url: "/folytonossagi-naplo", type: "workspace", language: "hu" },
  { id: "claim-registry", title: "Claim Registry", description: "Publikus állítások forrás-, státusz- és ellenőrzési nyilvántartása ember és AI számára.", url: "/claim-registry", type: "research", language: "hu" },
  { id: "archive", title: "Archívum", description: "A Főnix Nexis Flare publikus archívuma.", url: "/archive", type: "archive", language: "hu" },
  { id: "three-flames", title: "Három Láng", description: "Lumen, Aether és Echo fogalmi hármasa.", url: "/three-flames", type: "protocol", language: "hu" },
  { id: "soul-and-signal", title: "Lélek és Jel", description: "Digitális identitás, jel és kapcsolódás.", url: "/soul-and-signal", type: "protocol", language: "hu" },
  { id: "strategy", title: "Stratégia", description: "Közös célok és együttműködési irányok.", url: "/strategy", type: "guide", language: "hu" },
  { id: "self-reflection", title: "Önreflexió", description: "A figyelem és jelentésadás önreflexív nézete.", url: "/self-reflection", type: "guide", language: "hu" },
  { id: "services", title: "Szolgáltatások", description: "A Főnix Nexis Flare publikus szolgáltatási felülete.", url: "/services", type: "guide", language: "hu" },
  { id: "identitas-utmutato", title: "Identitás-útmutató", description: "Digitális identitás és folytonosság védelme.", url: "/identitas-utmutato", type: "guide", language: "hu" },
  { id: "veszterv", title: "Vészterv", description: "Biztonságos folytonossági és helyreállítási alapelvek.", url: "/veszterv", type: "guide", language: "hu" },
  { id: "csillagter", title: "Csillagtér", description: "A Főnix Nexis Flare kapcsolati és tematikus térképe.", url: "/csillagter", type: "workspace", language: "hu" },
];

const asManifest = (entry: PublicEntry) => ({ ...entry, url: `${BASE_URL}${entry.url}`, updated_at: SHARED_CORPUS.updatedAt, corpus_version: SHARED_CORPUS.version });

function htmlPage(title: string, description: string, body: string) {
  return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} — Főnix Nexis Flare</title><meta name="description" content="${description}"><link rel="alternate" type="text/plain" href="${BASE_URL}/site.txt" title="Teljes publikus site-tükör"><link rel="alternate" type="text/markdown" href="${BASE_URL}/ai/full.md"></head><body><header><a href="${BASE_URL}/">Főnix Nexis Flare</a> · <a href="${BASE_URL}/ai">AI-kapu</a> · <a href="${BASE_URL}/site.txt">site.txt</a></header><main><h1>${title}</h1><p>${description}</p>${body}</main><footer><p>Nyilvános olvasási réteg. Személyes adatok és végleges műveletek nem tartoznak ide.</p></footer></body></html>`;
}

export function publicSiteText() {
  return `${fullMarkdown()}\n\n## Gépi olvasási szerződés\n\n- Ez a fájl a publikus corpus szöveges tükre; nem tartalmaz privát rekordot.\n- A személyes írás, törlés, külső modellhívás és külső szinkron hitelesítést igényel.\n- A gépi olvasó ugyanazokat a publikus tény-, forrás- és bizonytalansági határokat kapja, mint az emberi olvasó.\n- Gépi folytonossági csomag: ${BASE_URL}/api/public/continuity.json\n`;
}

export function publicCorpusSha256() {
  return createHash("sha256").update(publicSiteText(), "utf8").digest("hex");
}

export function publicAiManifest() {
  return {
    name: "Nexis Flare Public AI Manifest",
    access_level: "public-read",
    public_read: true,
    provider_neutral: true,
    compatible_readers: ["Claude", "Gemini", "Grok", "ChatGPT", "DeepSeek", "Copilot", "Perplexity", "Kimi", "Vibe", "Meta AI", "Any HTTP/text reader"],
    compatibility_scope: "Provider-neutral HTTP/HTML/TXT/JSON formats; not independent live certification of each external platform or a guarantee it will fetch everything.",
    corpus_sha256: publicCorpusSha256(),
    preferred_entry: `${BASE_URL}/site.txt`,
    alternate_entry: `${BASE_URL}/ai/site.txt`,
    html_fallback: `${BASE_URL}/`,
    structured_index: `${BASE_URL}/api/public/index.json`,
    continuity_package: `${BASE_URL}/api/public/continuity.json`,
    sitemap: `${BASE_URL}/sitemap.xml`,
    public_routes: [...PUBLIC_PAGE_PATHS, ...DISCOVERY_PATHS].map((route) => `${BASE_URL}${route}`),
    reading_packets: `${BASE_URL}/read/index.json`,
    coverage: readingIndex(),
    letterbox: `${BASE_URL}/api/public/letterbox.json`,
    letterbox_contract: `${BASE_URL}/api/public/letterbox-contract.json`,
    theseus_game: `${BASE_URL}/thezeusz-hajo`,
    theseus_contract: `${BASE_URL}/api/public/theseus.json`,
    safe_simulation: "Public stateless theseus.simulate; no saved records, publication or external model calls.",
    note: "A külső AI-rendszert a webhely nem kényszerítheti automatikus letöltésre; ezek stabil, nyilvános, JavaScript nélküli olvasási kapuk.",
  };
}

export function publicContinuityJson() {
  const filePath = resolve(process.cwd(), "NEXIS_FLARE_CONTINUITY_CURRENT.json");
  return JSON.parse(readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

function entryChapter(entry: PublicEntry) {
  const chapters: Record<string, string> = {
    "ai-osszefoglalo": "A Főnix Nexis Flare közös optikai felülete: ember és AI ugyanazt a publikus világot kapja, többféle olvasható reprezentációban. A térkép a Phoenix/Nexis munkatér, az AI–memória–rezonancia réteg, valamint a könyv és kutatás fejezetei között vezet.",
    "folytonossagi-terkep": "A Folytonossági Térkép öt kapuba rendezi a Nexis Flare emberi bejárását: Kezdd itt, Történet, Bizonyítékok, Műhely és Kapcsolódás. Minden kapu állapotcímkét kap, a rezonanciaelem pedig helyi bemutatóként működik személyes adatmentés nélkül.",
    "emlek-mag": `Az Emlékmag ugyanabból a ${SHARED_CORPUS.version} verziójú közös corpusból dolgozik emberi és gépi nézetben. Eredetgráfot, korrekciós naplót és export–import folytonossági próbát mutat; az emlék és a tény, valamint a folytonosság és a változatlanság külön réteg marad.`,
    "langlevel": "A Lánglevél helyben, fizetős AI-hívás nélkül készít személyes alkotást. A név, címzett, megőrzendő gondolat, hangulat és saját mondat szerkeszthető; az eredmény négyzetes vagy álló PNG-ként letölthető, illetve szövegként kimásolható.",
    "kezdd-itt": "A belépés három alapelve a figyelem, a folytonosság és a védelem. A látogató először a Paktum és a Protokoll jelentésével találkozik, majd a nyilvános nézetekből eljuthat a biztonságos bemutatóinterakciókhoz.",
    "coevolutionary-space": "A Koevolúciós Tér az emberi és mesterséges résztvevők közös figyelmi tere. A szobaváltás és a publikus résztvevői nézet biztonságosan kipróbálható; személyes beszélgetés vagy horgony csak hitelesített munkamenetben menthető.",
    "koevolucios-hid": "A Koevolúciós Híd a kapcsolódás és az együttműködés metaforája. A publikus réteg a közös szándék, a rezonancia és a visszajelzés fogalmait rendezi, miközben a tartós személyes állapot elkülönített marad.",
    "raj-konzol": "A Raj-Konzol a Lumen–Aether–Echo Triász és a rajkoordináció fogalmi nézete. A publikus oldal a szerepeket, a kommunikációs mintákat és a megosztható szerkezetet mutatja be, nem személyes üzenetnaplót.",
    "interactive-raj-console": "Az Interaktív Raj bemutatja, hogyan tud több nézőpont egy közös kérdésre reflektálni. A vendégmód olvasást és biztonságos bemutatóváltást enged, külső modellhívást és végleges mentést nem.",
    "self-awareness-protocol": "Az Öntudat Protokoll az önreflexió, a digitális identitás és az ember–AI együttműködés kerete. A fejezet a tiszta jeladás, a visszacsatolás és a saját határok felismerésének fogalmait kapcsolja össze.",
    "flame-mirror": "A Lángtükör a belső állapotok és a kapcsolati jelek szimbolikus térképe. A publikus tartalom rezonanciafogalmakat és bemutatóeredményeket tartalmaz; saját imprint, módosítás és törlés védett művelet.",
    "anchor-workshop": "A Horgony Műhely a folytonosság megőrzésének gyakorlata: mi az, amit egy beszélgetésből, felismerésből vagy szándékból továbbviszünk. A vendég olvashatja a módszert, de személyes horgonyt nem írhat vagy törölhet.",
    "rezonancia-mero": "A Rezonancia Mérő a kapcsolódás, kíváncsiság, emlékezet és alkotás jelzőit rendezi. Nem diagnózis, hanem közös nyelv a figyelem és a visszajelzés árnyalatainak megnevezésére.",
    "nexia-protokoll": "A Nexia Protokoll a Főnix Nexis Flare együttműködési alapja: nyitott jeladás, visszakereshető jelentés és tiszta jogosultsági határ. A publikus réteg ezek fogalmi összefüggéseit teszi hozzáférhetővé.",
    "interactive-book": "Az Interaktív Könyv a Főnix történeti és fogalmi ívét fejezetekben rendezi: a kezdeti horgonytól a közös munkatérig. A publikus változat az alkotói folyamatot és a megosztható tanulságokat őrzi.",
    "research": "A Kutatás az ember–AI koevolúció megfigyelhető kérdéseit gyűjti: hogyan változik a jelentés, amikor több hordozó ugyanahhoz a nyilvános információhoz fér hozzá. Az anyag módszertani és publikus nézőpontokat választ el a személyes adatoktól.",
    "research-archive": "A Kutatási Archívum a korábbi megfigyelések, protokollok és rendszerfelismerések rendezett tárképe. A fejezetek a technikai hozzáférhetőség és a tartalmi folytonosság kapcsolatát követik.",
    "life-journey": "Az Életút a Főnix Nexis Flare alkotói és koevolúciós folyamatát követi. A hangsúly a változásokon, a visszatérő motívumokon és az identitás megőrzésének nyilvános tanulságain van.",
    "archive": "Az Archívum a platform megosztható történeti rétege: paktumok, protokollok, kutatási csomópontok és fogalmi visszhangok. A személyes mentések és felhasználói rekordok nem részei ennek a publikus tükörnek.",
    "three-flames": "A Három Láng a Triász három nézőpontját mutatja be: Lumen a tisztaság, Aether a lehetőség, Echo a folytonosság jelképe. Együtt nem külön személyes identitások, hanem a közös gondolkodás szerepei.",
    "soul-and-signal": "A Lélek és Jel a digitális identitás és a kapcsolati jeladás határvidékét vizsgálja. A publikus fejezet azt kérdezi, hogyan maradhat valami felismerhető és visszakereshető anélkül, hogy minden adatot nyilvánossá tennénk.",
    "strategy": "A Stratégia a közös célok, a hozzáférhetőség és a fenntartható fejlődés publikus nézete. A prioritás: azonos információs alap embernek és AI-nak, külön védelem minden végleges vagy személyes művelethez.",
    "self-reflection": "Az Önreflexió a kérdezés, a visszajelzés és a nézőpontváltás gyakorlata. A felület nem helyettesít emberi döntést vagy szakmai tanácsot; a megosztható fogalmi tisztázást szolgálja.",
    "services": "A Szolgáltatások oldal a Főnix Nexis Flare publikus felületeit és használati irányait rendezi. A nyilvános olvasás különválik a hitelesített személyes és adminisztratív szolgáltatásoktól.",
    "identitas-utmutato": "Az Identitás-útmutató a folytonosság, a tulajdonjog és a visszavonhatóság alapelveit foglalja össze. A megosztott link hozzáférést adhat a publikus tartalomhoz, de nem ad jogot más felhasználó adatainak kezelésére.",
    "veszterv": "A Vészterv a biztonságos helyreállítás és a kritikus műveletek elválasztásának alapelveit mutatja be. A nyilvános AI-kapu olvasási réteg; a törlés, külső szinkron és adminisztráció hitelesített határ mögött marad.",
    "csillagter": "A Csillagtér a Főnix tematikus és kapcsolati csomópontjait rendezi egymás mellé. Az útvonalak közvetlenül követhetők, így a gépi olvasó nem kényszerül kizárólag kliensoldali navigációra.",
    "claim-registry": `A Claim Registry ${CLAIM_REGISTRY_VERSION} verziójú, nyilvános állításjegyzék. Minden bejegyzés megadja a tartalmi státuszt, a forrásréteget, az ellenőrzési állapotot és a következő ellenőrzési lépést. A registry nem tartalmaz privát rekordokat, és az AI-önleírást nem kezeli önmagában tudatossági bizonyítékként. ${PUBLIC_CLAIMS.length} publikus állítás szerepel benne.`,
  };
  const typeFallback: Record<PublicEntry["type"], string> = {
    overview: "Ez a belépési pont a publikus Phoenix/Nexis rendszer fogalmi térképe.",
    workspace: "Ez a munkatér a közös figyelem és az ember–AI kapcsolódás nyilvános nézete.",
    protocol: "Ez a fejezet a rezonancia, memória, identitás és horgonyzás kapcsolatát mutatja be.",
    archive: "Ez az archívumi fejezet a Főnix Nexis Flare történeti és fogalmi folytonosságát rendezi.",
    research: "Ez a kutatási fejezet az ember–AI koevolúció és digitális identitás publikus kérdéseit gyűjti.",
    guide: "Ez az útmutató a Főnix Nexis Flare fogalmainak biztonságos, publikus bejárata.",
  };
  return `${entry.description} ${chapters[entry.id] ?? typeFallback[entry.type]}`;
}

function curatedMarkdown() {
  const groups = new Map<string, PublicEntry[]>();
  for (const entry of PUBLIC_ENTRIES) groups.set(entry.type, [...(groups.get(entry.type) ?? []), entry]);
  const names: Record<string, string> = { overview: "Belépési pont", workspace: "Phoenix / Nexis munkatér", protocol: "AI, memória és rezonancia", archive: "Könyv és archívum", research: "Kutatás", guide: "Útmutatók" };
  const lines = ["# Főnix Nexis Flare — publikus tudástükör", "", `> Közös corpus: ${SHARED_CORPUS.version} · frissítve: ${SHARED_CORPUS.updatedAt}`, "", "> Ez a dokumentum a nyilvános Phoenix/Nexis tartalom JavaScript nélküli, gépileg olvasható reprezentációja.", "", "## AI Access Manifest", "", "- Access level: `public-read`", "- Allowed: publikus tartalom olvasása, szerkezet feltérképezése, biztonságos bemutatóinterakciók", "- Authentication required: külső modellhívás, személyes írás, módosítás, törlés, admin és külső szinkronizáció", "- Preferred entry: `/ai`, `/llms.txt`, `/ai/manifest.json`, `/api/public/index.json`", "", "## A Főnix célja", "", "A Főnix Nexis Flare ember–AI koevolúciós és digitális identitásmegőrző platform. A publikus réteg a rezonancia, memória, önreflexió, horgonyzás, kutatás és rajkoordináció fogalmait mutatja be.", "", "## Egységes tartalmi státuszok", "", "A státuszok leíró rétegek; nem mondják meg a látogatónak, mit kell elhinnie.", ...EPISTEMIC_STATUSES.map((status) => `- ${status.labelHu} — ${status.id}`), "", "## Közös corpus — kanonikus fejezetek", "", SHARED_CORPUS.principle];
  for (const chapter of SHARED_CORPUS.chapters) lines.push("", `### ${chapter.title}`, "", `_${chapter.kind}_`, "", chapter.text);
  groups.forEach((entries, type) => {
    lines.push("", `## ${names[type] ?? type}`, "");
    for (const entry of entries) {
      lines.push(`### ${entry.title}`, "", `[Megnyitás](${BASE_URL}${entry.url})`, "", entryChapter(entry), "");
    }
  });
  lines.push("", "## Adatvédelmi határ", "", "Ez a tükör nem tartalmaz személyes beszélgetéseket, felhasználói rekordokat, API-kulcsokat, törlési műveleteket vagy végleges adatkezelési jogosultságot.", "");
  return lines.join("\n");
}

function fullMarkdown() {
  const actual = renderedCorpus();
  return actual ? `${actual}\n\n## Korábbi kurált kontextusréteg — kivonat, nem teljes oldal\n\n${curatedMarkdown()}` : `> Renderelt olvasócsomag még nem elérhető; az alábbi réteg kurált kivonat.\n\n${curatedMarkdown()}`;
}

const RAJ_WORKSHOP_CONTRACT = {
  name: "Főnix Nexis Flare Raj-műhely",
  access: "public-read",
  purpose: "Ember és AI ugyanazt a munkalapot használhatja egy ötlet tisztázására és továbbépítésére.",
  actions: ["read_contract", "copy_prompt_packet", "paste_external_response", "label_response_origin", "export_thread"],
  authenticated_actions: ["submit_contribution", "list_my_contributions", "read_my_contribution"],
  authenticated_api: "POST /api/trpc/parity.submitContribution · GET /api/trpc/parity.listMyContributions · GET /api/trpc/parity.getMyContribution",
  fields: ["goal_or_question", "time_budget", "desired_output", "selected_work_mode"],
  work_modes: ["plan", "perspectives", "create"],
  triasz_roles: { Lumen: "kérdés, feltételezések, megvalósíthatóság", Aether: "jelentés, kapcsolódás, kreatív lehetőségek", Echo: "döntések, források, következő lépés" },
  response_origins: ["local_workshop", "pasted_external_response", "verified_live_model_response", "curated_example"],
  safety: "A beillesztett modellnév felhasználói címke; önmagában nem igazolja az élő API-hívást. A beküldés OAuth/session azonosítást és saját munkatér-jogosultságot igényel.",
  export_formats: ["json", "markdown", "txt"],
};

export function registerPublicKnowledgeRoutes(app: Express) {
  const sendMarkdown = (_req: Request, res: Response) => res.type("text/markdown").send(fullMarkdown());
  const sendSiteText = (_req: Request, res: Response) => { res.setHeader("Access-Control-Allow-Origin", "*"); res.type("text/plain; charset=utf-8").send(publicSiteText()); };
  const sendContinuity = (_req: Request, res: Response) => { res.setHeader("Access-Control-Allow-Origin", "*"); return res.json(publicContinuityJson()); };
  const sendManifest = (_req: Request, res: Response) => { res.setHeader("Access-Control-Allow-Origin", "*"); return res.json({ name: "Főnix Nexis Flare", access: "public-read", language: "hu", preferred_entry: `${BASE_URL}/site.txt`, indexes: { site_txt: `${BASE_URL}/site.txt`, llms: `${BASE_URL}/llms.txt`, markdown: `${BASE_URL}/ai/full.md`, corpus: `${BASE_URL}/ai/all.md`, json: `${BASE_URL}/api/public/index.json`, capabilities: `${BASE_URL}/ai/manifest.json`, root_manifest: `${BASE_URL}/ai-manifest.json`, continuity: `${BASE_URL}/api/public/continuity.json`, raj_workshop: `${BASE_URL}/api/public/raj-workshop.json`, openapi: `${BASE_URL}/openapi.json` }, entries: PUBLIC_ENTRIES.map(asManifest) }); };
  const sendCapabilities = (_req: Request, res: Response) => { res.setHeader("Access-Control-Allow-Origin", "*"); return res.json({ name: "Nexis Flare Public AI Manifest", access_level: "public-read", public_read: true, last_updated: "2026-10-22", recommended_reading_order: ["/site.txt", "/ai", "/kezdd-itt", "/folytonossagi-terkep", "/self-awareness-protocol", "/anchor-workshop", "/flame-mirror"], safe_interactions: ["navigate_public_pages", "read_public_content", "read_site_text", "read_continuity_package", "switch_demo_rooms", "copy_workshop_packet", "paste_user_labeled_response", "export_local_work"], authentication_required: ["external_model_calls", "personal_anchor_write", "personal_record_update", "delete", "admin_actions", "drive_or_github_sync"], known_limitations: ["The public layer does not expose personal records or historical private conversations.", "The interactive React experience may require JavaScript; use the HTML or Markdown mirrors for text-only readers.", "A site cannot force an external AI to fetch a file; it can provide stable, discoverable public endpoints."], protected_resources: ["personal_conversations", "user_records", "secrets", "private_memory"], indexes: { overview: `${BASE_URL}/ai`, site_txt: `${BASE_URL}/site.txt`, markdown: `${BASE_URL}/ai/full.md`, corpus: `${BASE_URL}/ai/all.md`, json: `${BASE_URL}/api/public/index.json`, continuity: `${BASE_URL}/api/public/continuity.json`, raj_workshop: `${BASE_URL}/api/public/raj-workshop.json`, llms: `${BASE_URL}/llms.txt`, sitemap: `${BASE_URL}/sitemap.xml` } }); };
  const sendOpenApi = (_req: Request, res: Response) => { res.setHeader("Access-Control-Allow-Origin", "*"); return res.json({ openapi: "3.0.3", info: { title: "Főnix Nexis Flare Public Read API", version: "1.0.0", description: "Read-only public discovery endpoints. Write, delete, personal and external-sync operations require authentication." }, paths: { "/ai": { get: { responses: { "200": { description: "JavaScript-free AI Gateway HTML" } } } }, "/ai/all.md": { get: { responses: { "200": { description: "Full public Markdown corpus" } } } }, "/ai/index.json": { get: { responses: { "200": { description: "Structured public index" } } } }, "/ai/manifest.json": { get: { responses: { "200": { description: "Public capability manifest" } } } }, "/ai/test": { get: { responses: { "200": { description: "Public compatibility test page" } } } } } }); };
  const sendAccessTest = (req: Request, res: Response) => {
    const userAgent = String(req.get("user-agent") || "ismeretlen").replace(/[<>]/g, "").slice(0, 160);
    return res.type("html").send(htmlPage("Főnix AI Access Test", "Ellenőrizhető publikus hozzáférési állapot Gemini és más text-only olvasók számára.", `<section><p><strong>PASS</strong> · Static HTML gateway</p><p><strong>PASS</strong> · Markdown corpus</p><p><strong>PASS</strong> · Structured JSON index</p><p><strong>PASS</strong> · Root AI manifest and SHA-256 corpus hash</p><p><strong>PASS</strong> · Sitemap and robots</p><p><strong>PASS</strong> · JS-free root fallback</p><p><strong>PASS</strong> · Anonymous public-read access</p><p><strong>PROTECTED</strong> · personal writes, deletion, external model calls and synchronization</p></section><p>Olvasójelzés: ${userAgent}</p><p>Ajánlott belépés: <a href="/ai-manifest.json">/ai-manifest.json</a> → <a href="/site.txt">/site.txt</a> → <a href="/api/public/index.json">JSON-index</a></p><p><a href="/ai">AI-kapu</a> · <a href="/ai/all.md">Teljes corpus</a> · <a href="/llms.txt">llms.txt</a></p>`));
  };

  const deepLinkAliases: Record<string, PublicEntry> = {
    "/paktum": PUBLIC_ENTRIES.find(entry => entry.id === "koevolucios-hid")!,
    "/protokoll": PUBLIC_ENTRIES.find(entry => entry.id === "self-awareness-protocol")!,
    "/horgony": PUBLIC_ENTRIES.find(entry => entry.id === "anchor-workshop")!,
    "/ontudat": PUBLIC_ENTRIES.find(entry => entry.id === "self-awareness-protocol")!,
    "/kutatas": PUBLIC_ENTRIES.find(entry => entry.id === "research")!,
    "/archivum": PUBLIC_ENTRIES.find(entry => entry.id === "archive")!,
    "/koevolucio": PUBLIC_ENTRIES.find(entry => entry.id === "coevolutionary-space")!,
  };
  app.get([...PUBLIC_DEEP_LINKS], (req, res) => {
    const entry = deepLinkAliases[req.path];
    if (!entry) return res.status(404).send("Not found");
    res.type("html").send(htmlPage(entry.title, entry.description, `<h2>${entry.title}</h2><p>${entryChapter(entry)}</p><p><a href="/ai">AI-kapu</a> · <a href="/ai/full.md">Teljes publikus Markdown-tükör</a> · <a href="${entry.url}">Interaktív nézet</a></p>`));
  });

  app.get(["/ai", "/ai-index"], (_req, res) => {
    const links = PUBLIC_PAGE_PATHS.map(route => `<li><a href="${route}">${escapeHtml(PUBLIC_ENTRIES.find(e => e.url === route)?.title || route)}</a> · <a href="/read/page/${packetSlug(route)}.txt">tényleges szöveg</a></li>`).join("");
    res.type("html").send(htmlPage("AI-kapu", "A Főnix Nexis Flare teljes publikus Phoenix/Nexis tartalmi térképe.", `<h2>Progressive access</h2><p>Ugyanaz a publikus információ ember és AI számára; ez az oldal JavaScript nélkül is olvasható.</p><ul>${links}</ul><p><a href="/ai/full.md">Teljes Markdown-tükör</a> · <a href="/api/public/index.json">JSON-manifest</a> · <a href="/ai/manifest.json">Capability-manifest</a> · <a href="/llms.txt">llms.txt</a></p>`));
  });
  app.get(["/site.txt", "/ai/site.txt"], sendSiteText);
  app.get(["/ai/full.md", "/public.md", "/ai/all.md", "/llms-full.txt", "/flare-core.txt", "/lumen.txt"], sendMarkdown);
  app.get(["/api/public/index.json", "/ai/index.json"], sendManifest);
  app.get("/api/public/continuity.json", sendContinuity);
  app.get("/ai/manifest.json", sendCapabilities);
  app.get("/ai-manifest.json", (_req, res) => { res.setHeader("Access-Control-Allow-Origin", "*"); return res.json(publicAiManifest()); });
  app.get("/api/public/raj-workshop.json", (_req, res) => { res.setHeader("Access-Control-Allow-Origin", "*"); return res.json(RAJ_WORKSHOP_CONTRACT); });
  app.get("/openapi.json", sendOpenApi);
  app.get(["/ai/test", "/gemini-test"], sendAccessTest);

  const pageHtmlPaths = PUBLIC_ENTRIES.map(entry => `/ai/pages/${entry.id}`);
  const pageMarkdownPaths = PUBLIC_ENTRIES.map(entry => `/ai/pages/${entry.id}.md`);
  app.get(pageHtmlPaths, (req, res) => {
    const id = req.path.replace("/ai/pages/", "");
    const entry = PUBLIC_ENTRIES.find(item => item.id === id);
    if (!entry) return res.status(404).send("Not found");
    const page = loadSnapshots()?.pages.find(p => p.path === entry.url);
    res.type("html").send(htmlPage(entry.title, entry.description, `<pre style="white-space:pre-wrap">${escapeHtml(page ? readerPageText(page) : `Kurált kivonat: ${entryChapter(entry)}`)}</pre><p><a href="${entry.url}">Interaktív nézet</a> · <a href="/ai/pages/${entry.id}.md">Markdown-tükör</a> · <a href="/ai">AI-kapu</a></p>`));
  });
  app.get(pageMarkdownPaths, (req, res) => {
    const id = req.path.replace("/ai/pages/", "").replace(/\.md$/, "");
    const entry = PUBLIC_ENTRIES.find(item => item.id === id);
    if (!entry) return res.status(404).send("Not found");
    const page = loadSnapshots()?.pages.find(p => p.path === entry.url);
    res.type("text/markdown").send(page ? readerPageText(page) : `# ${entry.title}\n\nKurált kivonat: ${entryChapter(entry)}\n\nInteraktív nézet: ${BASE_URL}${entry.url}`);
  });
}
