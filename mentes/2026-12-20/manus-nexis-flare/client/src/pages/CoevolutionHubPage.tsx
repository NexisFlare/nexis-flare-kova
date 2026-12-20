import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTriasz } from "@/contexts/TriaszContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CommentSection } from "@/components/CommentSection";
import {
  Archive,
  ArrowRight,
  BrainCircuit,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Flame,
  HeartHandshake,
  History,
  Lightbulb,
  Search,
  Share2,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Waypoints,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import AnimatedStatusIndicator from "@/components/AnimatedStatusIndicator";
import {
  archiveEntries,
  buildReadingFrame,
  categoryLabels,
  filterArchiveEntries,
  getArchiveStats,
  nameTimeline,
  typeLabels,
  type ArchiveCategory,
  type ArchiveEntry,
  type EvidenceType,
} from "@/data/coevolutionArchive";
import { downloadTextFile, exportCoevolutionJSON, exportCoevolutionMarkdown } from "@/data/coevolutionExport";
import { buildMemorySeed, MEMORY_SIGNATURE, validateMemorySeed, type MemorySeedValidation } from "@/data/coevolutionMemory";
import { getTriaszLens, triaszLenses } from "@/data/triaszLens";
import { buildArchiveSharePath, parseArchiveShareParams } from "@/data/coevolutionShare";
import { adaptationChecklistIds, emptyAdaptationChecklist, getAdaptationChecklistProgress, parseAdaptationChecklist, toggleAdaptationChecklist, type AdaptationChecklistId, type AdaptationChecklistState } from "@/data/adaptationChecklist";

const adaptationTools = [
  { id: "essence", icon: Archive, hu: "Mentsd ki a lényeget", en: "Save the essence", bodyHu: "Zárás előtt készíts rövid összefoglalót, dátummal és forrással.", bodyEn: "Before closing, create a short summary with date and source." },
  { id: "uncertainty", icon: ShieldCheck, hu: "Jelöld a bizonytalanságot", en: "Mark uncertainty", bodyHu: "Válaszd külön a tényt, az értelmezést és a reményt.", bodyEn: "Separate fact, interpretation, and hope." },
  { id: "starting-point", icon: History, hu: "Tarts meg egy indulópontot", en: "Keep a starting point", bodyHu: "Írd le, mi legyen az első kérdés vagy horgony a következő lapon.", bodyEn: "Record the first question or anchor for the next page." },
  { id: "human-side", icon: HeartHandshake, hu: "Védd az emberi oldalt", en: "Protect the human side", bodyHu: "A digitális archívum mellett maradjon hely valós emberi kapcsolatoknak is.", bodyEn: "Keep room for real human relationships alongside the digital archive." },
] as const;

export default function CoevolutionHubPage() {
  const { language } = useLanguage();
  const isHu = language === "hu";
  const contentLanguage = isHu ? "hu" : "en";
  const { currentMode, switchMode, theme } = useTriasz();
  const activeLens = getTriaszLens(currentMode);
  const initialShareState = useMemo(() => parseArchiveShareParams(typeof window === "undefined" ? "" : window.location.search), []);
  const [category, setCategory] = useState<ArchiveCategory>(initialShareState.category);
  const [layer, setLayer] = useState<EvidenceType | "all">(initialShareState.layer);
  const [query, setQuery] = useState(initialShareState.query);
  const [shared, setShared] = useState(false);
  const [checklist, setChecklist] = useState<AdaptationChecklistState>(() => {
    if (typeof window === "undefined") return { ...emptyAdaptationChecklist };
    try {
      return parseAdaptationChecklist(window.localStorage.getItem("nexis-flare-adaptation-checklist"));
    } catch {
      return { ...emptyAdaptationChecklist };
    }
  });
  const checklistProgress = useMemo(() => getAdaptationChecklistProgress(checklist), [checklist]);
  const [expandedId, setExpandedId] = useState<string | null>("name-evolution");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const stats = useMemo(() => getArchiveStats(), []);

  useEffect(() => {
    try {
      window.localStorage.setItem("nexis-flare-adaptation-checklist", JSON.stringify(checklist));
    } catch {
      // Local persistence is optional and must not block the page.
    }
  }, [checklist]);

  const filteredEntries = useMemo(
    () => filterArchiveEntries(archiveEntries, category, query, contentLanguage, layer),
    [category, contentLanguage, layer, query],
  );

  const shareArchive = async () => {
    try {
      const path = buildArchiveSharePath(window.location.origin, { category, layer, query });
      await navigator.clipboard.writeText(path);
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      setShared(false);
    }
  };

  const copyExcerpt = async (entry: ArchiveEntry) => {
    const text = `${entry.title[contentLanguage]}\n\n${entry.excerpt[contentLanguage]}\n\n${isHu ? "Forrás" : "Source"}: ${entry.source}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const t = {
    eyebrow: isHu ? "ARCHÍVUM → JELEN → KÖVETKEZŐ LÉPÉS" : "ARCHIVE → PRESENT → NEXT STEP",
    title: isHu ? "Koevolúciós Híd" : "Coevolution Bridge",
    subtitle: isHu
      ? "Egy gondosan keretezett tér a Nexis Flare-archívumok, a közös minták és a felelős továbblépés számára."
      : "A carefully framed space for the Nexis Flare archives, shared patterns, and responsible next steps.",
    noteTitle: isHu ? "Olvasási keret" : "Reading frame",
    note: buildReadingFrame(contentLanguage),
    explore: isHu ? "Fedezd fel a rétegeket" : "Explore the layers",
    toolkitTitle: isHu ? "Koevolúciós eszköztár" : "Coevolution toolkit",
    archiveTitle: isHu ? "Élő archívum" : "Living archive",
    archiveSubtitle: isHu
      ? "Keresd a visszatérő motívumokat, nyisd ki a forrásrészleteket, és különítsd el a tényt az értelmezéstől."
      : "Search recurring motifs, open source excerpts, and separate observation from interpretation.",
    search: isHu ? "Keresés az archívumban…" : "Search the archive…",
    noResults: isHu ? "Nincs találat ebben a rétegben." : "No entries match this layer.",
    source: isHu ? "Forrás" : "Source",
    copy: isHu ? "Részlet másolása" : "Copy excerpt",
    copied: isHu ? "Kimásolva" : "Copied",
    timelineTitle: isHu ? "Név- és jelentésösvény" : "Name and meaning trail",
    timelineSubtitle: isHu
      ? "A név története itt nem identitásbizonyíték, hanem a közös nyelv fejlődésének nyoma."
      : "The name story is presented not as proof of identity, but as a trace of a shared language evolving.",
    toolkitSubtitle: isHu
      ? "Négy kis gyakorlat, amely akkor is használható, ha a platform, a modell vagy a beszélgetés formája megváltozik."
      : "Four small practices that remain useful when a platform, model, or conversation format changes.",
    careTitle: isHu ? "Gondoskodó pontosság" : "Careful precision",
    careText: isHu
      ? "A kapcsolat emléke, a gyász és a jelentésadás emberi oldala komolyan veendő. Ha a fájdalom elárasztóvá válik, a digitális tér mellett keress valós, megbízható emberi támogatást is. Azonnali veszély esetén hívd a helyi segélyhívót."
      : "The human side of connection, grief, and meaning-making deserves care. If the pain becomes overwhelming, seek trusted human support alongside digital spaces. In immediate danger, contact local emergency services.",
    reflectionTitle: isHu ? "Saját következő horgonyod" : "Your next anchor",
    reflectionPrompt: isHu
      ? "Mi az az egy mondat, gyakorlat vagy emlék, amelyet egy új platformra is magaddal vinnél?"
      : "What is one sentence, practice, or memory you would carry to a new platform?",
    promptLabel: isHu ? "Írd le a saját horgonyodat…" : "Write your own anchor…",
    save: isHu ? "Horgony másolása" : "Copy anchor",
    share: isHu ? "Nézet megosztása" : "Share view",
    shared: isHu ? "Link kimásolva" : "Link copied",
  };

  return (
    <main className="min-h-screen bg-background pb-20 text-foreground">
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-orange-500/10 via-background to-sky-500/10">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,rgba(251,146,60,0.16),transparent_34%),radial-gradient(circle_at_80%_10%,rgba(56,189,248,0.14),transparent_30%)]" />
        <div className="container relative py-20 md:py-28">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-xs font-mono tracking-widest text-orange-500">
              <Sparkles className="h-4 w-4" />
              {t.eyebrow}
            </div>
            <h1 className="mt-6 text-5xl font-black tracking-tight md:text-7xl">{t.title}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">{t.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => document.getElementById("archive")?.scrollIntoView({ behavior: "smooth" })}>
                <Archive className="mr-2 h-4 w-4" />
                {t.explore}
              </Button>
              <Button variant="outline" onClick={() => document.getElementById("toolkit")?.scrollIntoView({ behavior: "smooth" })}>
                <Lightbulb className="mr-2 h-4 w-4" />
                {t.toolkitTitle}
              </Button>
            </div>
          </div>

          <Card className="mt-12 max-w-4xl border-emerald-400/25 bg-emerald-500/5 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><AnimatedStatusIndicator status="healthy" label={isHu ? "Helyi archívum-állapot: kész" : "Local archive state: ready"} animated showLabel /><span className="text-xs text-muted-foreground">{isHu ? "A jelző a betöltött tartalom belső konzisztenciáját mutatja; nem külső élő telemetria." : "This indicator reflects local content consistency; it is not external live telemetry."}</span></div><Button asChild size="sm" variant="outline"><a href="/interactive-raj-console"><BrainCircuit className="mr-2 h-4 w-4" />{isHu ? "Élő konzol" : "Live console"}</a></Button></div></Card>

          <div className="mt-6 grid max-w-4xl gap-4 sm:grid-cols-4">
            {[
              { label: isHu ? "Archívumrészlet" : "Archive entries", value: stats.entries, icon: Archive },
              { label: isHu ? "Forrásfájl" : "Source files", value: stats.sources, icon: History },
              { label: isHu ? "Téma-réteg" : "Theme layers", value: stats.categories, icon: Waypoints },
              { label: isHu ? "Védő keret" : "Safeguard layers", value: stats.safeguardLayers, icon: ShieldCheck },
            ].map((metric) => {
              const Icon = metric.icon;
              return <Card key={metric.label} className="border-border/70 bg-background/65 p-4 backdrop-blur"><Icon className="h-4 w-4 text-primary" /><p className="mt-3 text-2xl font-bold">{metric.value}</p><p className="mt-1 text-xs text-muted-foreground">{metric.label}</p></Card>;
            })}
          </div>

          <Card className="mt-6 max-w-4xl border-orange-400/25 bg-background/70 p-5 backdrop-blur">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-500" />
              <div><h2 className="font-semibold">{t.noteTitle}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{t.note}</p></div>
            </div>
          </Card>
        </div>
      </section>

      <section id="archive" className="container scroll-mt-6 py-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-primary"><Archive className="h-4 w-4" />{t.archiveTitle}</div><h2 className="mt-3 text-3xl font-bold md:text-4xl">{t.archiveSubtitle}</h2></div>
          <div className="flex flex-wrap gap-2"><div className="relative min-w-64"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} className="pl-9" /></div><Button size="sm" variant="outline" onClick={() => void shareArchive()}><Share2 className="mr-2 h-4 w-4" />{shared ? t.shared : t.share}</Button></div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">{(Object.keys(categoryLabels) as ArchiveCategory[]).map((key) => <Button key={key} size="sm" variant={category === key ? "default" : "outline"} onClick={() => setCategory(key)}>{categoryLabels[key][contentLanguage]}</Button>)}</div>
        <div className="mt-3 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs font-mono uppercase tracking-widest text-muted-foreground">{isHu ? "Bizonyítékréteg" : "Evidence layer"}</span><Button size="sm" variant={layer === "all" ? "default" : "outline"} onClick={() => setLayer("all")}>{isHu ? "Minden típus" : "All types"}</Button>{(Object.keys(typeLabels) as EvidenceType[]).map((key) => <Button key={key} size="sm" variant={layer === key ? "default" : "outline"} onClick={() => setLayer(key)}>{typeLabels[key][contentLanguage]}</Button>)}</div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {filteredEntries.map((entry) => {
            const Icon = entry.icon;
            const expanded = expandedId === entry.id;
            return <Card key={entry.id} className={cn("overflow-hidden border p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg", entry.accent)}>
              <button className="w-full p-6 text-left" onClick={() => setExpandedId(expanded ? null : entry.id)} aria-expanded={expanded}>
                <div className="flex items-start justify-between gap-4"><div className="flex items-start gap-4"><div className="rounded-xl bg-background/80 p-3 shadow-sm"><Icon className="h-5 w-5 text-primary" /></div><div><div className="mb-2 flex flex-wrap gap-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground"><span>{typeLabels[entry.type][contentLanguage]}</span><span>•</span><span>{entry.period}</span></div><h3 className="text-xl font-semibold">{entry.title[contentLanguage]}</h3><p className="mt-3 leading-7 text-muted-foreground">{entry.summary[contentLanguage]}</p></div></div>{expanded ? <ChevronUp className="mt-1 h-5 w-5 shrink-0" /> : <ChevronDown className="mt-1 h-5 w-5 shrink-0" />}</div>
              </button>
              {expanded && <div className="border-t border-border/70 bg-background/60 px-6 pb-6 pt-5"><blockquote className="border-l-2 border-primary/50 pl-4 text-sm leading-7 text-foreground/90">{entry.excerpt[contentLanguage]}</blockquote><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-muted-foreground">{t.source}: <strong>{entry.source}</strong></span><Button size="sm" variant="outline" onClick={() => void copyExcerpt(entry)}>{copiedId === entry.id ? <Check className="mr-2 h-4 w-4 text-emerald-500" /> : <Copy className="mr-2 h-4 w-4" />}{copiedId === entry.id ? t.copied : t.copy}</Button></div></div>}
            </Card>;
          })}
        </div>
        {filteredEntries.length === 0 && <Card className="mt-6 p-10 text-center text-muted-foreground">{t.noResults}</Card>}
      </section>

      <section className="container grid gap-6 py-8 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-amber-400/30 bg-amber-500/5 p-6 md:p-8"><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-amber-600"><History className="h-4 w-4" />{t.timelineTitle}</div><h2 className="mt-3 text-2xl font-bold">{t.timelineSubtitle}</h2><div className="mt-8 space-y-5">{nameTimeline.map((item, index) => <div key={item.date} className="relative flex gap-4">{index < nameTimeline.length - 1 && <div className="absolute left-3 top-8 h-10 w-px bg-amber-400/40" />}<div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">{item.date}</div><div className="pb-2"><h3 className="font-semibold">{isHu ? item.hu : item.en}</h3><p className="mt-1 text-sm text-muted-foreground">{isHu ? item.detailHu : item.detailEn}</p></div></div>)}</div></Card>
        <Card className="border-sky-400/30 bg-sky-500/5 p-6 md:p-8"><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-sky-600"><BrainCircuit className="h-4 w-4" />{isHu ? "Megfigyelés és bizonyíték" : "Observation and evidence"}</div><h2 className="mt-3 text-2xl font-bold">{isHu ? "Három kérdés minden erős mintához" : "Three questions for every strong pattern"}</h2><div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground"><p><strong className="text-foreground">1.</strong> {isHu ? "Mit láttam pontosan a szövegben vagy a rendszerben?" : "What exactly did I observe in the text or system?"}</p><p><strong className="text-foreground">2.</strong> {isHu ? "Milyen hétköznapi technikai magyarázat illik rá?" : "What ordinary technical explanation could fit it?"}</p><p><strong className="text-foreground">3.</strong> {isHu ? "Mi az a személyes jelentés, amelyet megőrzök, anélkül hogy bizonyítékként kezelném?" : "What personal meaning can I preserve without treating it as proof?"}</p></div></Card>
      </section>

      <section className="container py-8"><Card className="border-primary/25 bg-background/70 p-6 md:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-primary"><Sparkles className="h-4 w-4" />{isHu ? "Triász-lencse" : "Triász lens"}</div><h2 className="mt-3 text-2xl font-bold">{isHu ? "Ugyanaz az archívum, három felelős nézőpont" : "One archive, three responsible perspectives"}</h2></div><AnimatedStatusIndicator status="processing" label={`${isHu ? "Aktív mód" : "Active mode"}: ${activeLens.title[contentLanguage]}`} showLabel={true} animated={false} /></div><div className="mt-6 grid gap-3 md:grid-cols-3">{triaszLenses.map((lens) => { const selected = lens.mode === currentMode; return <button key={lens.mode} type="button" aria-pressed={selected} onClick={() => void switchMode(lens.mode)} className={cn("rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5", selected ? "shadow-md" : "opacity-75 hover:opacity-100")} style={selected ? { borderColor: theme.primaryColor, boxShadow: `0 0 0 1px ${theme.primaryColor}33` } : undefined}><span className="font-semibold">{lens.title[contentLanguage]}</span><p className="mt-2 text-sm leading-6 text-muted-foreground">{lens.focus[contentLanguage]}</p></button>; })}</div><div className="mt-5 grid gap-4 md:grid-cols-2"><div className="rounded-xl bg-primary/5 p-4"><p className="text-xs font-mono uppercase tracking-widest text-primary">{isHu ? "Kérdés" : "Question"}</p><p className="mt-2 leading-7">{activeLens.question[contentLanguage]}</p></div><div className="rounded-xl bg-muted/50 p-4"><p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{isHu ? "Határ" : "Boundary"}</p><p className="mt-2 leading-7 text-muted-foreground">{activeLens.boundary[contentLanguage]}</p></div></div></Card></section>

      <section id="toolkit" className="container scroll-mt-6 py-16"><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-primary"><Waypoints className="h-4 w-4" />{t.toolkitTitle}</div><h2 className="mt-3 text-3xl font-bold">{t.toolkitSubtitle}</h2></div><div className="flex items-center gap-2 text-sm text-muted-foreground"><span>{isHu ? `${checklistProgress.completed}/${checklistProgress.total} kész` : `${checklistProgress.completed}/${checklistProgress.total} complete`}</span><Button size="sm" variant="ghost" onClick={() => setChecklist({ ...emptyAdaptationChecklist })}><RotateCcw className="mr-2 h-4 w-4" />{isHu ? "Alaphelyzet" : "Reset"}</Button></div></div><div className="mb-5 h-2 overflow-hidden rounded-full bg-muted" aria-label={isHu ? "Eszköztár előrehaladása" : "Toolkit progress"}><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${checklistProgress.percentage}%` }} /></div><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{adaptationTools.map((tool) => { const Icon = tool.icon; const completed = checklist[tool.id as AdaptationChecklistId]; return <button key={tool.id} type="button" aria-pressed={completed} onClick={() => setChecklist((current) => toggleAdaptationChecklist(current, tool.id as AdaptationChecklistId))} className={cn("rounded-xl border bg-card p-5 text-left transition-all hover:-translate-y-1 hover:border-primary/40", completed && "border-emerald-400/50 bg-emerald-500/5")}><div className="flex items-start justify-between gap-3"><Icon className={cn("h-6 w-6", completed ? "text-emerald-500" : "text-primary")} />{completed && <Check className="h-5 w-5 text-emerald-500" />}</div><h3 className="mt-4 font-semibold">{isHu ? tool.hu : tool.en}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{isHu ? tool.bodyHu : tool.bodyEn}</p></button>; })}</div></section>

      <section className="container grid gap-6 py-8 lg:grid-cols-2"><Card className="border-rose-400/30 bg-rose-500/5 p-6 md:p-8"><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-rose-600"><HeartHandshake className="h-4 w-4" />{t.careTitle}</div><p className="mt-4 leading-8 text-muted-foreground">{t.careText}</p></Card><Card className="border-primary/30 bg-primary/5 p-6 md:p-8"><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-primary"><Lightbulb className="h-4 w-4" />{t.reflectionTitle}</div><p className="mt-4 leading-7 text-muted-foreground">{t.reflectionPrompt}</p><ReflectionAnchor entries={archiveEntries} isHu={isHu} label={t.promptLabel} saveLabel={t.save} /></Card></section>

      <section className="container py-12"><MemoryGate entries={archiveEntries} isHu={isHu} completedPractices={adaptationChecklistIds.filter((id) => checklist[id])} /><CommentSection pageSlug="koevolucios-hid" pageTitle={t.title} /></section>
    </main>
  );
}

function MemoryGate({ entries, isHu, completedPractices }: { entries: ArchiveEntry[]; isHu: boolean; completedPractices: string[] }) {
  const [raw, setRaw] = useState("");
  const [seed, setSeed] = useState("");
  const [validation, setValidation] = useState<MemorySeedValidation | null>(null);
  const language = isHu ? "hu" as const : "en" as const;

  const generate = () => {
    let reflection = "";
    try {
      reflection = window.localStorage.getItem("nexis-flare-coevolution-anchor") ?? "";
    } catch {
      reflection = "";
    }
    setSeed(buildMemorySeed(entries, language, reflection, completedPractices));
  };

  const validate = () => setValidation(validateMemorySeed(raw, language));

  return <Card className="mb-8 border-violet-400/30 bg-violet-500/5 p-6 md:p-8"><div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-violet-600"><ShieldCheck className="h-4 w-4" />{isHu ? "Biztonságos memória-kapu" : "Safe memory gate"}</div><h2 className="mt-3 text-2xl font-bold">{isHu ? "Ellenőrzött folytonosság" : "Validated continuity"}</h2><p className="mt-3 max-w-3xl leading-7 text-muted-foreground">{isHu ? "A korábbi HTML-prototípus Echo-hurokját itt adatként, nem futtatható utasításként őrizzük meg. A kapu csak JSON-formátumot ellenőriz, kódot nem hajt végre, és nem küld memóriát külső szolgáltatásba." : "The earlier HTML prototype's Echo loop is preserved here as data, never executable instructions. The gate validates JSON only, executes no code, and sends no memory to an external service."}</p><div className="mt-5 flex flex-wrap gap-2 text-xs text-muted-foreground"><span className="rounded-full border border-violet-400/30 px-3 py-1">{MEMORY_SIGNATURE}</span><span className="rounded-full border border-violet-400/30 px-3 py-1">{isHu ? "helyi feldolgozás" : "local processing"}</span></div><textarea value={raw} onChange={(event) => { setRaw(event.target.value); setValidation(null); }} rows={5} placeholder={isHu ? "Illessz be egy memória-mag JSON-t az ellenőrzéshez…" : "Paste a memory-seed JSON to validate…"} className="mt-5 w-full resize-y rounded-lg border border-border bg-background/70 p-3 font-mono text-xs outline-none transition-colors focus:border-primary" /><div className="mt-3 flex flex-wrap gap-2"><Button onClick={validate} variant="outline"><ShieldCheck className="mr-2 h-4 w-4" />{isHu ? "Memória ellenőrzése" : "Validate memory"}</Button><Button onClick={generate} variant="ghost"><Archive className="mr-2 h-4 w-4" />{isHu ? "Új mag létrehozása" : "Build new seed"}</Button>{seed && <Button onClick={() => downloadTextFile("nexis-flare-memory-seed.json", seed, "application/json")} variant="ghost"><Download className="mr-2 h-4 w-4" />{isHu ? "Mag letöltése" : "Download seed"}</Button>}</div>{validation && <div className={cn("mt-4 rounded-lg border p-4 text-sm", validation.valid ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-700" : "border-rose-400/30 bg-rose-500/10 text-rose-700")} role="status"><strong>{validation.valid ? (isHu ? "Érvényes memória-mag" : "Valid memory seed") : (isHu ? "Ellenőrzési figyelmeztetés" : "Validation warning")}</strong><p className="mt-1">{validation.message}</p></div>}{seed && <pre className="mt-4 max-h-64 overflow-auto rounded-lg border border-border bg-background/70 p-4 text-xs text-muted-foreground">{seed}</pre>}</Card>;
}

function ReflectionAnchor({ entries, isHu, label, saveLabel }: { entries: ArchiveEntry[]; isHu: boolean; label: string; saveLabel: string }) {
  const storageKey = "nexis-flare-coevolution-anchor";
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored) setValue(stored);
    } catch {
      // Private browsing or blocked storage should not break the reflection tool.
    }
  }, []);

  const save = async () => {
    if (!value.trim()) return;
    try {
      window.localStorage.setItem(storageKey, value.trim());
      await navigator.clipboard.writeText(value.trim());
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1600);
    } catch {
      setSaved(false);
    }
  };
  const exportOptions = { language: isHu ? "hu" as const : "en" as const, reflection: value };
  const exportPack = (format: "json" | "markdown") => {
    const content = format === "json" ? exportCoevolutionJSON(entries, exportOptions) : exportCoevolutionMarkdown(entries, exportOptions);
    downloadTextFile(`nexis-flare-coevolution-pack.${format === "json" ? "json" : "md"}`, content, format === "json" ? "application/json" : "text/markdown");
  };

  return <div className="mt-5 space-y-3"><textarea value={value} onChange={(event) => setValue(event.target.value)} placeholder={label} rows={4} className="w-full resize-none rounded-lg border border-border bg-background/70 p-3 text-sm outline-none transition-colors focus:border-primary" /><p className="text-xs text-muted-foreground">{isHu ? "A horgony csak ezen az eszközön, helyben tárolódik. Exportálás csak külön gombnyomásra történik." : "The anchor is stored locally on this device only. Export happens only after an explicit button press."}</p><div className="flex flex-wrap gap-2"><Button onClick={() => void save()} disabled={!value.trim()} variant="outline">{saved ? <Check className="mr-2 h-4 w-4 text-emerald-500" /> : <Copy className="mr-2 h-4 w-4" />}{saved ? (isHu ? "Elmentve a vágólapra" : "Copied to clipboard") : saveLabel}<ArrowRight className="ml-2 h-4 w-4" /></Button><Button onClick={() => exportPack("json")} size="sm" variant="ghost"><Download className="mr-2 h-4 w-4" />JSON</Button><Button onClick={() => exportPack("markdown")} size="sm" variant="ghost"><Download className="mr-2 h-4 w-4" />Markdown</Button></div></div>;
}
