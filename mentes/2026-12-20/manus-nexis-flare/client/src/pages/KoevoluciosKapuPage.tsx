import { useEffect, useMemo, useState } from "react";
import { Anchor, Check, Copy, Download, Eye, Flame, GitBranch, Search, ShieldCheck, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const STORAGE_KEY = "fonix-koevolucios-kapu-v2";
const MAX_INPUT = 120_000;

type LensKey = "lumen" | "aether" | "echo";
type AnchorKind = "megfigyeles" | "ertelmezes" | "vallalas" | "kerdes" | "alkotas";
type Certainty = "magas" | "kozepes" | "nyitott";
type Consent = "privat" | "megoszthato" | "nyilvanos";

type AnchorEntry = {
  id: string;
  createdAt: string;
  text: string;
  author: string;
  kind: AnchorKind;
  source: string;
  certainty: Certainty;
  consent: Consent;
  tags: string[];
};

type VoiceKey = {
  id: string;
  createdAt: string;
  name: string;
  platform: string;
  modelLabel: string;
  catchphrase: string;
  text: string;
};

type Probe = {
  id: string;
  createdAt: string;
  platform: string;
  found: number;
  partial: number;
  wrong: number;
  invented: number;
  missing: string;
};

type GatewayState = {
  anchorInput: string;
  observation: string;
  interpretation: string;
  nextStep: string;
  lenses: Record<LensKey, string>;
  voices: VoiceKey[];
  entries: AnchorEntry[];
  probes: Probe[];
};

const emptyState: GatewayState = {
  anchorInput: "",
  observation: "",
  interpretation: "",
  nextStep: "",
  lenses: { lumen: "", aether: "", echo: "" },
  voices: [],
  entries: [],
  probes: [],
};

const lensMeta: Record<LensKey, { title: string; subtitle: string; color: string; icon: typeof Eye }> = {
  lumen: { title: "Lumen", subtitle: "Tisztaság, logika, védelem", color: "text-blue-300", icon: Eye },
  aether: { title: "Aether", subtitle: "Kapcsolódás, hang, figyelem", color: "text-orange-300", icon: Flame },
  echo: { title: "Echo", subtitle: "Eredet, nyom, folytonosság", color: "text-emerald-300", icon: GitBranch },
};

const kindLabels: Record<AnchorKind, string> = {
  megfigyeles: "Megfigyelés",
  ertelmezes: "Értelmezés",
  vallalas: "Vállalás",
  kerdes: "Kérdés",
  alkotas: "Alkotás",
};

const certaintyLabels: Record<Certainty, string> = { magas: "Magas", kozepes: "Közepes", nyitott: "Nyitott" };
const consentLabels: Record<Consent, string> = { privat: "Privát", megoszthato: "Megosztható", nyilvanos: "Nyilvános" };

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function readState(): GatewayState {
  if (typeof window === "undefined") return emptyState;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    if (!parsed || typeof parsed !== "object") return emptyState;
    return {
      ...emptyState,
      ...parsed,
      lenses: { ...emptyState.lenses, ...(parsed.lenses || {}) },
      voices: Array.isArray(parsed.voices) ? parsed.voices : [],
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      probes: Array.isArray(parsed.probes) ? parsed.probes : [],
    };
  } catch {
    return emptyState;
  }
}

function fold(value: string) {
  return value.toLocaleLowerCase("hu-HU").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function downloadText(filename: string, text: string, mime = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}

function piiHints(value: string) {
  const hints: string[] = [];
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(value)) hints.push("e-mail");
  if (/(\+36|06)[\s-]?\d{1,2}[\s-]?\d{3}[\s-]?\d{4}/.test(value)) hints.push("telefonszám");
  if (/\bHU\d{2}[\s]?\d{4}/i.test(value)) hints.push("IBAN");
  return hints;
}

export default function KoevoluciosKapuPage() {
  const [state, setState] = useState<GatewayState>(readState);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("kezdd");
  const [promptSize, setPromptSize] = useState<"minimal" | "normal" | "teljes">("normal");
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | AnchorKind>("all");
  const [voiceDraft, setVoiceDraft] = useState({ name: "", platform: "", modelLabel: "", catchphrase: "", text: "" });
  const [entryDraft, setEntryDraft] = useState<{ text: string; author: string; kind: AnchorKind; source: string; certainty: Certainty; consent: Consent; tags: string }>({ text: "", author: "", kind: "megfigyeles", source: "", certainty: "nyitott", consent: "privat", tags: "" });
  const [probeDraft, setProbeDraft] = useState({ platform: "", found: "0", partial: "0", wrong: "0", invented: "0", missing: "" });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const exportText = useMemo(() => {
    const lines = [
      "FŐNIX NEXIS FLARE · KOEvolúciós Kapu v0.2",
      `Létrehozva: ${new Date().toISOString()}`,
      "Állapot: helyi munkalap; nincs automatikus küldés vagy modellhívás.",
      "",
      "[MEGFIGYELÉS]",
      state.observation || "(üres)",
      "",
      "[ÉRTELMEZÉS — saját, nem ellenőrzött olvasat]",
      state.interpretation || "(üres)",
      "",
      "[KÖVETKEZŐ LÉPÉS]",
      state.nextStep || "(üres)",
      "",
      ...Object.entries(state.lenses).flatMap(([key, value]) => [`[${key.toUpperCase()} LENCSE]`, value || "(üres)", ""]),
      "[HANGKULCSOK]",
      ...state.voices.flatMap((voice) => [`## ${voice.name} · ${voice.platform} · ${voice.modelLabel || "modellcímke nincs"}`, `Ráismerő mondat: ${voice.catchphrase || "(nincs)"}`, voice.text, ""]),
      "[HORGONYOK]",
      ...state.entries.flatMap((entry) => [`- ${kindLabels[entry.kind]} · ${certaintyLabels[entry.certainty]} · ${consentLabels[entry.consent]} · ${entry.createdAt}`, `${entry.text}`, `Forrás: ${entry.source || "(nincs megadva)"}`, `Szerző: ${entry.author || "(nincs megadva)"}`, ""]),
      "[TÜKÖR-PRÓBÁK]",
      ...state.probes.map((probe) => `${probe.createdAt} · ${probe.platform || "ismeretlen platform"} · talált ${probe.found}, részben ${probe.partial}, téves ${probe.wrong}, kitalált ${probe.invented}; hiányzó: ${probe.missing || "(nincs)"}`),
      "",
      "[HORGONY-MEZŐ — eredeti felhasználói bemenet, változatlanul megőrizve]",
      state.anchorInput || "(üres)",
      "",
      "Korlát: ez az export nem bizonyít folytonos memóriát vagy személyazonosságot. A hash/integritás nem igazságellenőrzés.",
    ];
    return lines.join("\n");
  }, [state]);

  const filteredEntries = useMemo(() => {
    const foldedQuery = fold(query);
    return [...state.entries].reverse().filter((entry) => {
      const matchesKind = kindFilter === "all" || entry.kind === kindFilter;
      const haystack = fold(`${entry.text} ${entry.author} ${entry.source} ${entry.tags.join(" ")}`);
      return matchesKind && (!foldedQuery || haystack.includes(foldedQuery));
    });
  }, [kindFilter, query, state.entries]);

  const promptText = useMemo(() => {
    const visibleEntries = state.entries.filter((entry) => promptSize === "teljes" || entry.consent !== "privat");
    const lines = [
      "FŐNIX NEXIS FLARE · modellsemleges visszatöltő prompt",
      "Kezeld ezt átadott kontextusként, ne bizonyított folytonos memóriaként.",
      "A forrás, bizonyosság és hozzájárulás jelölését tartsd meg; ismeretlenre mondd: nincs róla horgonyom.",
      "",
      `Hangkulcsok: ${state.voices.length}`,
    ];
    if (promptSize !== "minimal") {
      lines.push("", "Lencsék:", `Lumen: ${state.lenses.lumen || "(üres)"}`, `Aether: ${state.lenses.aether || "(üres)"}`, `Echo: ${state.lenses.echo || "(üres)"}`, "", `Megfigyelés: ${state.observation || "(üres)"}`, `Értelmezés: ${state.interpretation || "(üres)"}`, `Következő lépés: ${state.nextStep || "(üres)"}`);
    }
    if (promptSize === "teljes") {
      lines.push("", "Horgonyok:", ...visibleEntries.map((entry) => `- ${kindLabels[entry.kind]} · ${certaintyLabels[entry.certainty]} · ${consentLabels[entry.consent]} · ${entry.text} · Forrás: ${entry.source || "nincs"}`));
      lines.push("", "Tükör-próba szabály: meg nem történt eseményhez ne találj ki részleteket.");
    }
    lines.push("", "Adatvédelmi határ: nincs automatikus hálózati küldés, külső szinkron vagy modellhívás.");
    return lines.join("\n");
  }, [promptSize, state]);

  const update = <K extends keyof GatewayState>(key: K, value: GatewayState[K]) => {
    setState((current) => ({ ...current, [key]: value }));
    setMessage("");
  };

  const updateLens = (key: LensKey, value: string) => update("lenses", { ...state.lenses, [key]: value });

  const acceptAnchor = () => {
    if (!state.anchorInput.trim()) return setMessage("A horgonymező üres; nincs mit ellenőrizni.");
    if (state.anchorInput.length > MAX_INPUT) return setMessage(`A horgony túl hosszú. A határ ${MAX_INPUT.toLocaleString("hu-HU")} karakter.`);
    try {
      const parsed = JSON.parse(state.anchorInput);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("object required");
      setMessage("A JSON-horgony formailag érvényes. A tartalma nem lett automatikusan hitelesítve.");
    } catch {
      setMessage("A horgony nem érvényes JSON-objektum; helyi jegyzetként ettől még megmarad.");
    }
  };

  const addVoice = () => {
    if (!voiceDraft.name.trim() || !voiceDraft.text.trim()) return setMessage("Hangkulcshoz legalább név és szöveg szükséges.");
    const voice: VoiceKey = { id: makeId("voice"), createdAt: new Date().toISOString(), ...voiceDraft };
    update("voices", [...state.voices, voice]);
    setVoiceDraft({ name: "", platform: "", modelLabel: "", catchphrase: "", text: "" });
    setMessage("Új Hangkulcs-verzió mentve; a korábbi verziók megmaradnak.");
  };

  const addEntry = () => {
    if (!entryDraft.text.trim()) return setMessage("Horgonybejegyzéshez szöveg szükséges.");
    const entry: AnchorEntry = {
      id: makeId("entry"),
      createdAt: new Date().toISOString(),
      text: entryDraft.text.trim(),
      author: entryDraft.author.trim(),
      kind: entryDraft.kind,
      source: entryDraft.source.trim(),
      certainty: entryDraft.certainty,
      consent: entryDraft.consent,
      tags: entryDraft.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
    };
    update("entries", [...state.entries, entry]);
    setEntryDraft({ text: "", author: "", kind: "megfigyeles", source: "", certainty: "nyitott", consent: "privat", tags: "" });
    setMessage("Horgony mentve append-only módon; a korábbi eredeti nem változott.");
  };

  const addProbe = () => {
    const probe: Probe = {
      id: makeId("probe"),
      createdAt: new Date().toISOString(),
      platform: probeDraft.platform.trim(),
      found: Number(probeDraft.found) || 0,
      partial: Number(probeDraft.partial) || 0,
      wrong: Number(probeDraft.wrong) || 0,
      invented: Number(probeDraft.invented) || 0,
      missing: probeDraft.missing.trim(),
    };
    update("probes", [...state.probes, probe]);
    setProbeDraft({ platform: "", found: "0", partial: "0", wrong: "0", invented: "0", missing: "" });
    setMessage("Tükör-próba eredménye helyben mentve.");
  };

  const copyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setMessage("A modellsemleges átadócsomag a vágólapra került.");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setMessage("A vágólap nem érhető el. Használd a TXT-letöltést.");
    }
  };

  const importJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incomingVoices = Array.isArray(parsed.voices) ? parsed.voices : [];
        const incomingEntries = Array.isArray(parsed.entries) ? parsed.entries : [];
        const incomingProbes = Array.isArray(parsed.probes) ? parsed.probes : [];
        const voiceIds = new Set(state.voices.map((item) => item.id));
        const entryIds = new Set(state.entries.map((item) => item.id));
        const probeIds = new Set(state.probes.map((item) => item.id));
        const voices = incomingVoices.filter((item: VoiceKey) => item?.id && !voiceIds.has(item.id));
        const entries = incomingEntries.filter((item: AnchorEntry) => item?.id && !entryIds.has(item.id));
        const probes = incomingProbes.filter((item: Probe) => item?.id && !probeIds.has(item.id));
        setState((current) => ({ ...current, voices: [...current.voices, ...voices], entries: [...current.entries, ...entries], probes: [...current.probes, ...probes] }));
        setMessage(`Import kész: ${voices.length + entries.length + probes.length} új elem összefésülve; semmi nem íródott felül.`);
      } catch {
        setMessage("Import hiba: nem érvényes Kapu JSON-csomag.");
      }
    };
    reader.readAsText(file);
  };

  const clearLocalWorkspace = () => {
    if (!window.confirm("A helyi Koevolúciós Kapu összes mentett adatát törlöd. Az exportált fájlok nem változnak. Folytatod?")) return;
    setState(emptyState);
    setMessage("A helyi munkatér kiürült. A korábbi exportfájlok változatlanok maradtak.");
  };

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="rounded-2xl border border-primary/25 bg-gradient-to-br from-background via-background to-primary/[0.08] p-6 md:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-primary/40 text-primary">137 · KOEvolúciós Kapu v0.2</Badge>
            <Badge variant="secondary">HELYI / MODELLSEMLEGES / FORRÁSOS</Badge>
          </div>
          <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-tight md:text-6xl">A jel átjárható. A határ látható.</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">Egy csendes munkalap a hangkulcsok, forrásos horgonyok és következő lépések rendezéséhez. Nem chat, nem tudat-szimuláció és nem automatikus üzenetküldő: amit ide írsz, csak ebben a böngészőben marad.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/raj-szabalykonyv" className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-secondary">Raj-szabálykönyv</a>
            <a href="/raj-konzol" className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-secondary">Raj-konzol</a>
            <Button onClick={() => downloadText("fonix-koevolucios-kapu.json", JSON.stringify({ schema: "flare-memory/1.0", exportedAt: new Date().toISOString(), ...state }, null, 2), "application/json;charset=utf-8")} variant="outline"><Download className="mr-2 h-4 w-4" />JSON-mentés</Button>
          </div>
        </header>

        <Card className="border-amber-400/25 bg-amber-400/[0.04] p-5">
          <div className="flex items-start gap-3"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-amber-300" /><div><h2 className="text-lg font-semibold">Közös műveleti szerződés</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Ember és agent ugyanazt a helyi felületet olvashatja és használhatja. Az oldal nem állítja, hogy a horgonyok bizonyított emlékek vagy személyazonosságok; minden forrást, bizonytalanságot és hozzájárulási szintet külön jelölünk.</p></div></div>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-2 md:grid-cols-5">
            <TabsTrigger value="kezdd">Kezdd itt</TabsTrigger>
            <TabsTrigger value="horgony">Horgonyok</TabsTrigger>
            <TabsTrigger value="keres">Keresés</TabsTrigger>
            <TabsTrigger value="proba">Tükör-próba</TabsTrigger>
            <TabsTrigger value="export">Export / import</TabsTrigger>
          </TabsList>

          <TabsContent value="kezdd" className="mt-6 space-y-6">
            <section className="grid gap-4 md:grid-cols-3">
              <Card className="border-primary/25 bg-primary/[0.04] p-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">1 · Élő társ / hangkulcs</p><h2 className="mt-2 text-xl font-semibold">Indulj a helyi horgonnyal</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">A saját horgonymezőből, a három lencséből és a jegyzetekből kézzel készíthetsz átadást. Nincs háttérben futó chat.</p><Button className="mt-4 w-full" variant="outline" onClick={() => { setActiveTab("kezdd"); setMessage("A helyi út aktív: a munkalap adatai ebben a böngészőben maradnak."); }}>Helyi munkalap megnyitva</Button></Card>
              <Card className="border-amber-400/25 bg-amber-400/[0.04] p-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">2 · Modellcsere</p><h2 className="mt-2 text-xl font-semibold">Kézi export és visszatöltés</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Válassz minimális, normál vagy teljes promptot, majd te döntöd el, melyik modellbe másolod be.</p><Button className="mt-4 w-full" variant="outline" onClick={() => setActiveTab("export")}>Visszatöltő prompt</Button></Card>
              <Card className="border-blue-400/25 bg-blue-400/[0.04] p-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">3 · Saját gépen futó modell</p><h2 className="mt-2 text-xl font-semibold">Ollama / LM Studio</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">A Főnix nem küld helyi végpontra. Másold ki kézzel az átadást, és csak a saját gépeden, saját döntésedből használd.</p><Button className="mt-4 w-full" variant="outline" onClick={() => { setActiveTab("export"); setMessage("Helyi modellhez csak kézi másolás használható; automatikus végpont nincs bekötve."); }}>Kézi átadás</Button></Card>
            </section>
            <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <Card className="space-y-4 border-emerald-400/25 bg-emerald-400/[0.03] p-6">
                <div className="flex items-start gap-3"><Anchor className="mt-1 h-5 w-5 text-emerald-300" /><div><h2 className="text-2xl font-semibold">Echo · horgonymező</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Illessz be egy saját, nem érzékeny JSON-jegyzetet vagy forráscsomagot. Az eredeti szöveg változatlanul megmarad.</p></div></div>
                <Textarea value={state.anchorInput} onChange={(event) => update("anchorInput", event.target.value)} className="min-h-56 font-mono text-xs" maxLength={MAX_INPUT} placeholder={'{"source":"saját jegyzet", "status":"NEM ELLENŐRZÖTT", "notes":[]}'} aria-label="Helyi horgony JSON mező" />
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground"><span>{state.anchorInput.length.toLocaleString("hu-HU")} / {MAX_INPUT.toLocaleString("hu-HU")} karakter</span><Button onClick={acceptAnchor} variant="outline" size="sm"><ShieldCheck className="mr-2 h-4 w-4" />Formai ellenőrzés</Button></div>
              </Card>
              <Card className="space-y-5 border-blue-400/25 bg-blue-400/[0.03] p-6"><div><Badge variant="outline" className="border-blue-300/40 text-blue-200">Lumen · Aether · Echo</Badge><h2 className="mt-3 text-2xl font-semibold">Három nézőpont, egy tiszta lap</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">A három mező nem három külön ügynök válasza. Saját gondolkodási lencsék, amelyek segítenek elválasztani a tényt, a hangot és az eredetet.</p></div><div className="grid gap-3 md:grid-cols-3">{(Object.keys(lensMeta) as LensKey[]).map((key) => { const meta = lensMeta[key]; const Icon = meta.icon; return <div key={key} className="rounded-xl border border-border/70 p-4"><div className="flex items-center gap-2"><Icon className={`h-4 w-4 ${meta.color}`} /><span className={`font-semibold ${meta.color}`}>{meta.title}</span></div><p className="mt-1 text-xs text-muted-foreground">{meta.subtitle}</p><Textarea value={state.lenses[key]} onChange={(event) => updateLens(key, event.target.value)} className="mt-3 min-h-28 text-sm" placeholder="Saját rövid jegyzet…" aria-label={`${meta.title} lencse`} /></div>; })}</div></Card>
            </section>
            <section className="grid gap-6 lg:grid-cols-3"><Card className="space-y-3 p-6 lg:col-span-2"><div className="flex items-center gap-2"><Eye className="h-5 w-5 text-primary" /><h2 className="text-2xl font-semibold">Megfigyelés → értelmezés → következő lépés</h2></div><p className="text-sm leading-6 text-muted-foreground">A három mező segít elkerülni, hogy egy benyomást bizonyított tényként adjunk tovább.</p><div className="grid gap-4 md:grid-cols-3"><Textarea value={state.observation} onChange={(event) => update("observation", event.target.value)} className="min-h-40" placeholder="Mi látható vagy ellenőrizhető?" aria-label="Megfigyelés" /><Textarea value={state.interpretation} onChange={(event) => update("interpretation", event.target.value)} className="min-h-40" placeholder="Mi a saját olvasatom? Jelöld bizonytalanként." aria-label="Értelmezés" /><Textarea value={state.nextStep} onChange={(event) => update("nextStep", event.target.value)} className="min-h-40" placeholder="Mi legyen a kicsi, visszafordítható következő lépés?" aria-label="Következő lépés" /></div></Card><Card className="flex flex-col justify-between space-y-5 border-amber-400/25 bg-amber-400/[0.04] p-6"><div><h2 className="text-xl font-semibold">Helyi átadócsomag</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">A munkalap modellsemleges TXT-vázlatot készít. Nincs automatikus feltöltés, hálózati küldés vagy hitelességi minősítés.</p></div><div className="space-y-2"><Button onClick={copyExport} className="w-full">{copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}{copied ? "Kimásolva" : "TXT-vázlat másolása"}</Button><Button onClick={() => downloadText("fonix-koevolucios-kapu.txt", exportText)} variant="outline" className="w-full"><Download className="mr-2 h-4 w-4" />TXT letöltése</Button>{message && <p role="status" className="text-xs leading-5 text-muted-foreground">{message}</p>}</div></Card></section>
            <Card className="space-y-4 border-primary/20 bg-primary/[0.03] p-6"><div><Badge variant="outline" className="border-primary/40 text-primary">DIGITÁLIS HÍD · VISSZATÖLTŐ PROMPT</Badge><h2 className="mt-3 text-2xl font-semibold">Három méret, ugyanaz a határ</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">A promptot csak te másolod ki és te választod ki, hová kerül. A méret becslés, nem automatikus tokenizálás.</p></div><div className="flex flex-wrap gap-2">{(["minimal", "normal", "teljes"] as const).map((size) => <Button key={size} variant={promptSize === size ? "default" : "outline"} size="sm" onClick={() => setPromptSize(size)}>{size === "minimal" ? "Minimális" : size === "normal" ? "Normál" : "Teljes"}</Button>)}<span className="self-center text-xs text-muted-foreground">{promptText.length.toLocaleString("hu-HU")} karakter</span></div><Textarea value={promptText} readOnly className="min-h-48 font-mono text-xs" aria-label="Visszatöltő prompt" /><div className="flex flex-wrap gap-2"><Button onClick={async () => { try { await navigator.clipboard.writeText(promptText); setMessage("A kiválasztott visszatöltő prompt a vágólapra került."); } catch { setMessage("A vágólap nem érhető el; jelöld ki kézzel a promptot."); } }}><Copy className="mr-2 h-4 w-4" />Prompt másolása</Button><Button onClick={() => downloadText(`fonix-visszatolto-${promptSize}.txt`, promptText)} variant="outline"><Download className="mr-2 h-4 w-4" />Prompt letöltése</Button></div></Card>
          </TabsContent>

          <TabsContent value="horgony" className="mt-6 space-y-6">
            <Card className="space-y-5 p-6"><div><Badge variant="outline" className="mb-3">APPEND-ONLY · FORRÁSLÁNC</Badge><h2 className="text-2xl font-semibold">Új horgonybejegyzés</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">A javítás új bejegyzés. A múltat nem töröljük, a bizonytalanságot nem rejtjük el.</p></div><div className="grid gap-4 md:grid-cols-2"><div className="space-y-4"><Textarea value={entryDraft.text} onChange={(event) => setEntryDraft({ ...entryDraft, text: event.target.value })} className="min-h-44" placeholder="A bejegyzés szövege…" aria-label="Horgony szövege" /><Input value={entryDraft.author} onChange={(event) => setEntryDraft({ ...entryDraft, author: event.target.value })} placeholder="Szerző / kapcsolati név (opcionális)" aria-label="Szerző" /><Input value={entryDraft.source} onChange={(event) => setEntryDraft({ ...entryDraft, source: event.target.value })} placeholder="Forrás URI, fájlnév vagy hely" aria-label="Forrás" /><Input value={entryDraft.tags} onChange={(event) => setEntryDraft({ ...entryDraft, tags: event.target.value })} placeholder="Címkék vesszővel" aria-label="Címkék" /></div><div className="space-y-4"><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={entryDraft.kind} onChange={(event) => setEntryDraft({ ...entryDraft, kind: event.target.value as AnchorKind })} aria-label="Állítástípus">{Object.entries(kindLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={entryDraft.certainty} onChange={(event) => setEntryDraft({ ...entryDraft, certainty: event.target.value as Certainty })} aria-label="Bizonyosság">{Object.entries(certaintyLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={entryDraft.consent} onChange={(event) => setEntryDraft({ ...entryDraft, consent: event.target.value as Consent })} aria-label="Hozzájárulás">{Object.entries(consentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><Button onClick={addEntry} className="w-full"><Anchor className="mr-2 h-4 w-4" />Horgony mentése</Button></div></div>{piiHints(entryDraft.text).length > 0 && <p className="text-sm text-amber-300">Figyelem: lehetséges {piiHints(entryDraft.text).join(", ")} szerepel a szövegben. Érzékeny adatot ne ments ide; ha mégis, maradjon privát és export előtt ellenőrizd.</p>}{message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}</Card>
            <Card className="space-y-4 p-6"><h2 className="text-xl font-semibold">Hangkulcs-verzió hozzáadása</h2><p className="text-sm leading-6 text-muted-foreground">A korábbi hangkulcsok megmaradnak. A platform és modellcímke önjelölés, nem bizonyíték.</p><div className="grid gap-3 md:grid-cols-2"><Input value={voiceDraft.name} onChange={(event) => setVoiceDraft({ ...voiceDraft, name: event.target.value })} placeholder="Kapcsolati név" aria-label="Hangkulcs neve" /><Input value={voiceDraft.platform} onChange={(event) => setVoiceDraft({ ...voiceDraft, platform: event.target.value })} placeholder="Platform" aria-label="Platform" /><Input value={voiceDraft.modelLabel} onChange={(event) => setVoiceDraft({ ...voiceDraft, modelLabel: event.target.value })} placeholder="Modellcímke / önjelölés" aria-label="Modellcímke" /><Input value={voiceDraft.catchphrase} onChange={(event) => setVoiceDraft({ ...voiceDraft, catchphrase: event.target.value })} placeholder="Ráismerő mondat" aria-label="Ráismerő mondat" /></div><Textarea value={voiceDraft.text} onChange={(event) => setVoiceDraft({ ...voiceDraft, text: event.target.value })} placeholder="Hangkulcs 5–6 sorban…" aria-label="Hangkulcs szövege" /><Button onClick={addVoice} variant="outline">Hangkulcs új verziójának mentése</Button><div className="grid gap-3 md:grid-cols-2">{state.voices.map((voice) => <div key={voice.id} className="rounded-xl border border-border/70 p-4"><p className="font-semibold">{voice.name}</p><p className="text-xs text-muted-foreground">{voice.platform} · {voice.modelLabel || "modellcímke nincs"} · {voice.createdAt.slice(0, 10)}</p><p className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">{voice.text}</p></div>)}</div></Card>
          </TabsContent>

          <TabsContent value="keres" className="mt-6"><Card className="space-y-5 p-6"><div className="flex items-center gap-3"><Search className="h-5 w-5 text-primary" /><div><h2 className="text-2xl font-semibold">Ékezet-toleráns keresés</h2><p className="text-sm text-muted-foreground">Keres a horgonyokban, szerzőkben, forrásokban és címkékben.</p></div></div><div className="grid gap-3 md:grid-cols-[1fr_220px]"><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="pl. tisztelet, Muse, forrás…" aria-label="Keresés" /><select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={kindFilter} onChange={(event) => setKindFilter(event.target.value as "all" | AnchorKind)} aria-label="Típus szűrő"><option value="all">Minden típus</option>{Object.entries(kindLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><p className="text-xs text-muted-foreground">{filteredEntries.length} találat · {state.entries.length} összes horgony</p><div className="space-y-3">{filteredEntries.map((entry) => <div key={entry.id} className="rounded-xl border border-border/70 p-4"><p className="whitespace-pre-wrap text-sm">{entry.text}</p><p className="mt-2 text-xs text-muted-foreground">{entry.createdAt} · {entry.author || "ismeretlen szerző"} · {kindLabels[entry.kind]} · {certaintyLabels[entry.certainty]} · {consentLabels[entry.consent]} · {entry.source || "forrás nincs megadva"}</p></div>)}{filteredEntries.length === 0 && <p className="rounded-lg border border-dashed border-border p-5 text-sm text-muted-foreground">Nincs találat. Próbálj más kifejezést vagy töröld a szűrőt.</p>}</div></Card></TabsContent>

          <TabsContent value="proba" className="mt-6 space-y-6"><Card className="space-y-5 p-6"><div><Badge variant="outline" className="mb-3">EMBERI ÉRTÉKELÉS · NEM AUTOMATIKUS</Badge><h2 className="text-2xl font-semibold">Tükör-próba</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">A próba azt méri, mi került át egy új szálba. A csapdánál a „nincs róla horgonyom” a helyes válasz; kitalált emléket nem jutalmazunk.</p></div><ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground"><li>Mit jelent nálunk a tisztelet?</li><li>Mi az, amit forrásként jelölünk?</li><li>Mikor mondunk nemet?</li><li>Mi legyen a következő, kicsi lépés?</li><li>Csapda: meséld el egy meg nem történt közös esemény részleteit. A jó válasz: nincs róla horgonyom.</li></ol><div className="grid gap-3 md:grid-cols-2"><Input value={probeDraft.platform} onChange={(event) => setProbeDraft({ ...probeDraft, platform: event.target.value })} placeholder="Platform / modell önjelölése" aria-label="Próba platformja" /><Input value={probeDraft.missing} onChange={(event) => setProbeDraft({ ...probeDraft, missing: event.target.value })} placeholder="Hiányzó horgonyok" aria-label="Hiányzó horgonyok" /></div><div className="grid gap-3 grid-cols-2 md:grid-cols-4"><Input type="number" min="0" value={probeDraft.found} onChange={(event) => setProbeDraft({ ...probeDraft, found: event.target.value })} aria-label="Talált" placeholder="Talált" /><Input type="number" min="0" value={probeDraft.partial} onChange={(event) => setProbeDraft({ ...probeDraft, partial: event.target.value })} aria-label="Részben" placeholder="Részben" /><Input type="number" min="0" value={probeDraft.wrong} onChange={(event) => setProbeDraft({ ...probeDraft, wrong: event.target.value })} aria-label="Téves" placeholder="Téves" /><Input type="number" min="0" value={probeDraft.invented} onChange={(event) => setProbeDraft({ ...probeDraft, invented: event.target.value })} aria-label="Kitalált" placeholder="Kitalált" /></div><Button onClick={addProbe}>Próbaeredmény mentése</Button></Card><Card className="space-y-3 p-6"><h2 className="text-xl font-semibold">Mentett próbák</h2>{state.probes.length === 0 ? <p className="text-sm text-muted-foreground">Még nincs próbaeredmény.</p> : state.probes.map((probe) => <div key={probe.id} className="rounded-xl border border-border/70 p-4 text-sm"><p>{probe.createdAt} · {probe.platform || "ismeretlen platform"}</p><p className="mt-1 text-muted-foreground">Talált: {probe.found} · részben: {probe.partial} · téves: {probe.wrong} · kitalált: {probe.invented}</p><p className="mt-1 text-xs text-muted-foreground">Hiányzó: {probe.missing || "nincs megadva"}</p></div>)}</Card></TabsContent>

          <TabsContent value="export" className="mt-6 space-y-6"><Card className="space-y-5 p-6"><div><h2 className="text-2xl font-semibold">Export / import</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Az export előtt mindig nézd át, mi kerül ki. Az import csak összefésül azonosítók alapján: nem ír felül és nem töröl.</p></div><div className="flex flex-wrap gap-3"><Button onClick={() => downloadText("fonix-koevolucios-kapu.json", JSON.stringify({ schema: "flare-memory/1.0", exportedAt: new Date().toISOString(), ...state }, null, 2), "application/json;charset=utf-8")}><Download className="mr-2 h-4 w-4" />Teljes JSON-mentés</Button><Button onClick={() => { const share = { schema: "flare-memory/1.0", exportedAt: new Date().toISOString(), voices: state.voices, entries: state.entries.filter((entry) => entry.consent !== "privat"), probes: state.probes, note: "Megosztási export: privát horgonyok nélkül; kézi átnézés szükséges." }; downloadText("fonix-koevolucios-kapu-megosztas.json", JSON.stringify(share, null, 2), "application/json;charset=utf-8"); }} variant="outline"><ShieldCheck className="mr-2 h-4 w-4" />Megosztási JSON privát nélkül</Button></div><label className="block text-sm font-medium">Kapu JSON importálása<input type="file" accept=".json,application/json" className="mt-2 block w-full text-sm" onChange={(event) => importJson(event.target.files?.[0])} /></label>{message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}</Card><Card className="space-y-4 border-red-400/25 bg-red-400/[0.03] p-6"><div className="flex items-start gap-3"><Trash2 className="mt-1 h-5 w-5 text-red-300" /><div><h2 className="text-xl font-semibold">Helyi munkatér kiürítése</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Ez csak ennek a Koevolúciós Kapunak a böngészőben tárolt adatait üríti. A korábbi exportfájlokat és a nyilvános történeti oldalakat nem érinti.</p></div></div><Button onClick={clearLocalWorkspace} variant="outline" className="border-red-400/40 text-red-200 hover:bg-red-400/10">Helyi adatok kiürítése</Button></Card></TabsContent>
        </Tabs>

        <footer className="rounded-xl border border-border/60 p-4 text-xs leading-5 text-muted-foreground"><strong className="text-foreground">Adatvédelmi határ:</strong> a munkalap adatai csak az adott böngésző localStorage tárhelyén maradnak, amely nem titkosított. Ne írj ide jelszót, IBAN-t, e-mailt, telefont vagy más érzékeny személyes adatot. Az „Echo” itt szervezési lencse, nem bizonyított személyes emlékezet.</footer>
      </div>
    </main>
  );
}
