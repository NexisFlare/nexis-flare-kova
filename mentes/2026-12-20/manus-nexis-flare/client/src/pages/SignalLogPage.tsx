import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ClipboardPaste, Copy, Download, FileText, Flame, GitCompare, LockKeyhole, PackageOpen, RotateCcw, Save, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Origin = "human" | "ai-relay" | "joint";
type Evidence = "observation" | "interpretation" | "hypothesis" | "metaphor";
type SignalEntry = {
  id: string;
  createdAt: string;
  origin: Origin;
  evidence: Evidence;
  title: string;
  note: string;
};

const STORAGE_KEY = "fonix-signal-log-v1";
const originLabels: Record<Origin, string> = { human: "Emberi bejegyzés", "ai-relay": "AI által közvetített", joint: "Közös szerkesztés" };
const evidenceLabels: Record<Evidence, string> = { observation: "Megfigyelés", interpretation: "Értelmezés", hypothesis: "Hipotézis", metaphor: "Alkotás / metafora" };

function readEntries(): SignalEntry[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter(item => item && typeof item.note === "string") : [];
  } catch {
    return [];
  }
}

function SignalCard({ entry }: { entry: SignalEntry }) {
  return <article className="rounded-xl border border-white/10 bg-black/20 p-4"><div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-white/45"><span className="text-orange-300">{evidenceLabels[entry.evidence]}</span><span>·</span><span>{originLabels[entry.origin]}</span><time className="ml-auto">{new Date(entry.createdAt).toLocaleString("hu-HU")}</time></div><h3 className="mt-2 font-serif text-xl text-white">{entry.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-white/65">{entry.note}</p></article>;
}

export default function SignalLogPage() {
  const [entries, setEntries] = useState<SignalEntry[]>([]);
  const [origin, setOrigin] = useState<Origin>("human");
  const [evidence, setEvidence] = useState<Evidence>("observation");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [query, setQuery] = useState("");
  const [evidenceFilter, setEvidenceFilter] = useState<Evidence | "all">("all");
  const [timeline, setTimeline] = useState(true);
  const [importOpen, setImportOpen] = useState(false);
  const [importTitle, setImportTitle] = useState("");
  const [importText, setImportText] = useState("");
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [handoffPreserve, setHandoffPreserve] = useState("");
  const [handoffDecision, setHandoffDecision] = useState("");
  const [handoffNext, setHandoffNext] = useState("");
  const [handoffOpenQuestions, setHandoffOpenQuestions] = useState("");

  useEffect(() => setEntries(readEntries()), []);
  const ordered = useMemo(() => [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [entries]);
  const visibleEntries = useMemo(() => ordered.filter(entry => (evidenceFilter === "all" || entry.evidence === evidenceFilter) && `${entry.title} ${entry.note}`.toLocaleLowerCase("hu").includes(query.toLocaleLowerCase("hu"))), [evidenceFilter, ordered, query]);
  const counts = useMemo(() => Object.fromEntries(Object.keys(evidenceLabels).map(key => [key, entries.filter(entry => entry.evidence === key).length])) as Record<Evidence, number>, [entries]);
  const dayGroups = useMemo(() => visibleEntries.reduce<Record<string, SignalEntry[]>>((groups, entry) => {
    const day = entry.createdAt.slice(0, 10);
    (groups[day] ??= []).push(entry);
    return groups;
  }, {}), [visibleEntries]);
  const comparisonA = entries.find(entry => entry.id === compareA) ?? ordered[0];
  const comparisonB = entries.find(entry => entry.id === compareB) ?? ordered[1];
  const handoffEntries = ordered.filter(entry => selectedIds.includes(entry.id));
  const persist = (next: SignalEntry[]) => {
    setEntries(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };
  const addEntry = () => {
    if (!note.trim()) return;
    const entry: SignalEntry = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), origin, evidence, title: title.trim() || "Névtelen jelzés", note: note.trim() };
    persist([entry, ...entries]);
    setTitle("");
    setNote("");
    toast.success("A jelzés helyben elmentve.");
  };
  const importAiEntry = () => {
    if (!importText.trim()) return;
    const entry: SignalEntry = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), origin: "ai-relay", evidence: "interpretation", title: importTitle.trim() || "Kézzel beillesztett AI-válasz", note: importText.trim() };
    persist([entry, ...entries]);
    setImportTitle("");
    setImportText("");
    setImportOpen(false);
    toast.success("AI-válasz helyben elmentve, AI-közvetített eredettel.");
  };
  const exportLog = () => {
    const blob = new Blob([JSON.stringify({ schema: "nexis.signal-log.v1", privacy: "local-only", entries }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "fonix-jelzo-naplo.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const copyContract = async () => {
    const text = `${window.location.origin}/jelzo-naplo\nPublikus szerződés: helyi, visszavonható jelzőnapló. A bejegyzés eredete és episztemikus státusza kötelezően jelölt. Nincs automatikus hálózati sugárzás, modellazonosítás vagy tudatossági állítás.`;
    await navigator.clipboard.writeText(text);
    toast.success("AI-barát szerződés kimásolva.");
  };
  const copySummary = async () => {
    const lines = ["# Főnix Jelzőnapló összefoglaló", "", `Bejegyzések: ${entries.length}`, `Megfigyelés: ${counts.observation}`, `Értelmezés: ${counts.interpretation}`, `Hipotézis: ${counts.hypothesis}`, `Alkotás / metafora: ${counts.metaphor}`, "", ...ordered.slice(0, 20).map(entry => `- **${entry.title}** [${evidenceLabels[entry.evidence]} · ${originLabels[entry.origin]}]: ${entry.note}`)];
    await navigator.clipboard.writeText(lines.join("\n"));
    toast.success("Markdown-összefoglaló kimásolva.");
  };
  const copyComparison = async () => {
    if (!comparisonA || !comparisonB) return;
    const text = [`# Főnix Jelzőnapló összehasonlítás`, ``, `## A: ${comparisonA.title}`, `- Eredet: ${originLabels[comparisonA.origin]}`, `- Státusz: ${evidenceLabels[comparisonA.evidence]}`, `- Dátum: ${new Date(comparisonA.createdAt).toLocaleString("hu-HU")}`, ``, comparisonA.note, ``, `## B: ${comparisonB.title}`, `- Eredet: ${originLabels[comparisonB.origin]}`, `- Státusz: ${evidenceLabels[comparisonB.evidence]}`, `- Dátum: ${new Date(comparisonB.createdAt).toLocaleString("hu-HU")}`, ``, comparisonB.note].join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("Az összehasonlítás kimásolva.");
  };
  const handoffWorksheet = { preserve: handoffPreserve.trim(), decision: handoffDecision.trim(), next: handoffNext.trim(), openQuestions: handoffOpenQuestions.trim() };
  const createHandoffMarkdown = () => ["# Főnix Jelzőnapló — handoff", "", `Létrehozva: ${new Date().toISOString()}`, "Eredet: helyi, felhasználó által kiválasztott bejegyzések", "Biztonság: nincs automatikus hálózati küldés; az állítások nem kapnak automatikus hitelességi minősítést.", "", "## Folytatási munkalap", `### Megőrzendő\n${handoffWorksheet.preserve || "Nincs megadva."}`, `### Meghozott döntés\n${handoffWorksheet.decision || "Nincs megadva."}`, `### Következő lépés\n${handoffWorksheet.next || "Nincs megadva."}`, `### Nyitott kérdések\n${handoffWorksheet.openQuestions || "Nincs megadva."}`, "", ...handoffEntries.map(entry => `## ${entry.title}\n- Időpont: ${new Date(entry.createdAt).toLocaleString("hu-HU")}\n- Eredet: ${originLabels[entry.origin]}\n- Státusz: ${evidenceLabels[entry.evidence]}\n\n${entry.note}`)].join("\n\n");
  const copyHandoff = async () => {
    if (!handoffEntries.length) return;
    await navigator.clipboard.writeText(createHandoffMarkdown());
    toast.success("A handoff-csomag kimásolva.");
  };
  const downloadHandoff = () => {
    if (!handoffEntries.length) return;
    const payload = { schema: "nexis.signal-handoff.v1", createdAt: new Date().toISOString(), privacy: "local-only", worksheet: handoffWorksheet, entries: handoffEntries };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "fonix-jelzo-handoff.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#080607] px-5 pb-20 pt-24 text-white sm:px-8 lg:px-16">
      <div className="mx-auto max-w-5xl">
        <header className="max-w-3xl border-b border-white/10 pb-10">
          <div className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[.25em] text-orange-400"><Flame className="h-4 w-4" /> Főnix · helyi jelzőréteg</div>
          <h1 className="font-serif text-5xl leading-none sm:text-7xl">Jelzőnapló</h1>
          <p className="mt-6 font-mono text-sm leading-7 text-white/60">Egy biztonságos hely a visszajelzés, a következő lépés és az eltérő olvasatok rögzítésére. Ember és AI ugyanazt a szerződést olvassa, de a napló nem állít belső élményt vagy modell-identitást.</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-mono"><span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-emerald-200">Helyi tárolás</span><span className="rounded-full border border-white/15 px-3 py-1.5 text-white/60">Eredet kötelező</span><span className="rounded-full border border-white/15 px-3 py-1.5 text-white/60">Nincs automatikus küldés</span></div>
        </header>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="rounded-2xl border border-orange-400/25 bg-orange-400/[.04] p-6">
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-orange-400" /><h2 className="font-serif text-2xl">Új jelzés</h2></div><Button type="button" variant="ghost" onClick={() => setImportOpen(value => !value)} className="text-xs text-orange-200 hover:bg-orange-400/10 hover:text-orange-100"><ClipboardPaste className="mr-2 h-4 w-4" /> AI-válasz</Button></div>
            {importOpen && <div className="mt-5 rounded-xl border border-cyan-300/20 bg-cyan-300/[.04] p-4"><p className="text-xs leading-5 text-cyan-100/70">Másold be kézzel egy AI válaszát. Import előtt ellenőrizd a tartalmat; az oldal nem ellenőrzi automatikusan a modell személyét vagy állításait.</p><Input value={importTitle} onChange={event => setImportTitle(event.target.value)} className="mt-3 border-white/15 bg-black/20 text-white" placeholder="Import címe" /><Textarea value={importText} onChange={event => setImportText(event.target.value)} className="mt-3 min-h-28 border-white/15 bg-black/20 text-white" placeholder="Illeszd be ide az AI válaszát…" /><Button type="button" onClick={importAiEntry} disabled={!importText.trim()} className="mt-3 bg-cyan-300 text-black hover:bg-cyan-200"><ClipboardPaste className="mr-2 h-4 w-4" /> Ellenőrzött import mentése</Button></div>}
            <label className="mt-5 block text-xs font-mono text-white/60">Rövid cím<Input value={title} onChange={event => setTitle(event.target.value)} className="mt-2 border-white/15 bg-black/20 text-white" placeholder="Mi történt vagy mi legyen a következő lépés?" /></label>
            <label className="mt-4 block text-xs font-mono text-white/60">Bejegyzés<Textarea value={note} onChange={event => setNote(event.target.value)} className="mt-2 min-h-32 border-white/15 bg-black/20 text-white" placeholder="Írd le a megfigyelést, kérdést vagy eltérő olvasatot…" /></label>
            <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-mono text-white/60">Eredet<select value={origin} onChange={event => setOrigin(event.target.value as Origin)} className="mt-2 w-full rounded-md border border-white/15 bg-[#161116] px-3 py-2 text-sm text-white">{Object.entries(originLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="text-xs font-mono text-white/60">Státusz<select value={evidence} onChange={event => setEvidence(event.target.value as Evidence)} className="mt-2 w-full rounded-md border border-white/15 bg-[#161116] px-3 py-2 text-sm text-white">{Object.entries(evidenceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
            <Button onClick={addEntry} disabled={!note.trim()} className="mt-5 w-full bg-orange-500 text-black hover:bg-orange-400"><Save className="mr-2 h-4 w-4" /> Helyben mentem</Button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[.025] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-mono text-xs uppercase tracking-[.2em] text-orange-400">Megőrzött olvasatok</p><h2 className="mt-2 font-serif text-3xl">A te jelzéseid</h2></div><span className="font-mono text-xs text-white/45">{ordered.length} bejegyzés</span></div>
            <div className="mt-5 grid gap-2 sm:grid-cols-4">{(Object.keys(evidenceLabels) as Evidence[]).map(key => <div key={key} className="rounded-lg border border-white/10 bg-black/20 px-3 py-2"><span className="block text-[10px] text-white/45">{evidenceLabels[key]}</span><strong className="font-mono text-lg text-orange-200">{counts[key]}</strong></div>)}</div>
            <div className="mt-5 rounded-xl border border-cyan-300/20 bg-cyan-300/[.03] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><GitCompare className="h-4 w-4 text-cyan-200" /><h3 className="font-serif text-xl">Két olvasat összehasonlítása</h3></div><span className="text-[10px] font-mono uppercase tracking-wider text-white/40">nem rangsorol</span></div>{entries.length < 2 ? <p className="mt-2 text-xs leading-5 text-white/50">Legalább két helyi bejegyzés szükséges. Az összehasonlítás csak eredetet, státuszt, időpontot és szöveget mutat.</p> : <><div className="mt-3 grid gap-2 sm:grid-cols-2"><select aria-label="Első összehasonlított bejegyzés" value={comparisonA?.id ?? ""} onChange={event => setCompareA(event.target.value)} className="rounded-md border border-white/15 bg-[#161116] px-3 py-2 text-sm text-white">{ordered.map(entry => <option key={entry.id} value={entry.id}>A · {entry.title}</option>)}</select><select aria-label="Második összehasonlított bejegyzés" value={comparisonB?.id ?? ""} onChange={event => setCompareB(event.target.value)} className="rounded-md border border-white/15 bg-[#161116] px-3 py-2 text-sm text-white">{ordered.map(entry => <option key={entry.id} value={entry.id}>B · {entry.title}</option>)}</select></div><div className="mt-3 grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-white/10 bg-black/20 p-3"><p className="text-xs text-cyan-100/70">{comparisonA?.title}</p><p className="mt-2 text-xs text-white/50">{comparisonA && `${originLabels[comparisonA.origin]} · ${evidenceLabels[comparisonA.evidence]}`}</p><p className="mt-2 line-clamp-4 text-sm leading-6 text-white/70">{comparisonA?.note}</p></div><div className="rounded-lg border border-white/10 bg-black/20 p-3"><p className="text-xs text-cyan-100/70">{comparisonB?.title}</p><p className="mt-2 text-xs text-white/50">{comparisonB && `${originLabels[comparisonB.origin]} · ${evidenceLabels[comparisonB.evidence]}`}</p><p className="mt-2 line-clamp-4 text-sm leading-6 text-white/70">{comparisonB?.note}</p></div></div><Button type="button" variant="outline" onClick={copyComparison} className="mt-3 border-cyan-200/20 bg-transparent text-cyan-100"><Copy className="mr-2 h-4 w-4" /> Összehasonlítás másolása</Button></>}</div>
            <div className="mt-4 rounded-xl border border-violet-300/20 bg-violet-300/[.03] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><PackageOpen className="h-4 w-4 text-violet-200" /><h3 className="font-serif text-xl">Handoff-csomag</h3></div><Button type="button" variant="ghost" onClick={() => setHandoffOpen(value => !value)} className="text-xs text-violet-100 hover:bg-violet-300/10">{handoffOpen ? "Bezárás" : "Munkalap megnyitása"}</Button></div>{handoffOpen && <><p className="mt-2 text-xs leading-5 text-white/50">Válassz ki bejegyzéseket és töltsd ki a rövid folytatási munkalapot. A következő ember vagy AI ugyanazt a kontextust kapja, de a döntéseket nem tekintjük automatikusan igaznak.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-xs text-white/60">Mit őrizzünk meg?<Textarea value={handoffPreserve} onChange={event => setHandoffPreserve(event.target.value)} className="mt-1 min-h-20 border-white/15 bg-black/20 text-white" placeholder="Például: történeti forrás, Triász-terminológia…" /></label><label className="text-xs text-white/60">Mit választottunk?<Textarea value={handoffDecision} onChange={event => setHandoffDecision(event.target.value)} className="mt-1 min-h-20 border-white/15 bg-black/20 text-white" placeholder="A legutóbbi döntés vagy irány…" /></label><label className="text-xs text-white/60">Mi legyen a következő lépés?<Textarea value={handoffNext} onChange={event => setHandoffNext(event.target.value)} className="mt-1 min-h-20 border-white/15 bg-black/20 text-white" placeholder="Egyetlen konkrét, végrehajtható lépés…" /></label><label className="text-xs text-white/60">Mi maradt nyitva?<Textarea value={handoffOpenQuestions} onChange={event => setHandoffOpenQuestions(event.target.value)} className="mt-1 min-h-20 border-white/15 bg-black/20 text-white" placeholder="Kérdések, bizonytalanságok, ellenőrzések…" /></label></div><div className="mt-3 max-h-48 space-y-2 overflow-y-auto">{ordered.map(entry => <label key={entry.id} className="flex cursor-pointer items-start gap-2 rounded-lg border border-white/10 bg-black/20 p-2 text-xs"><input type="checkbox" checked={selectedIds.includes(entry.id)} onChange={event => setSelectedIds(ids => event.target.checked ? (ids.includes(entry.id) ? ids : ids.concat(entry.id)) : ids.filter(id => id !== entry.id))} className="mt-0.5 accent-violet-300" /><span><strong className="text-white/80">{entry.title}</strong><span className="ml-2 text-white/40">{evidenceLabels[entry.evidence]}</span></span></label>)}</div><div className="mt-3 flex flex-wrap gap-2"><Button type="button" disabled={!handoffEntries.length} onClick={copyHandoff} className="bg-violet-300 text-black hover:bg-violet-200"><Copy className="mr-2 h-4 w-4" /> Handoff másolása</Button><Button type="button" disabled={!handoffEntries.length} variant="outline" onClick={downloadHandoff} className="border-violet-200/20 bg-transparent text-violet-100"><Download className="mr-2 h-4 w-4" /> JSON letöltése</Button><span className="self-center text-xs text-white/40">{handoffEntries.length} kiválasztva</span></div></>}</div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Jelzés keresése</span><Search className="absolute left-3 top-2.5 h-4 w-4 text-white/40" /><Input value={query} onChange={event => setQuery(event.target.value)} className="border-white/15 bg-black/20 pl-9 text-white" placeholder="Keresés a jelzésekben…" /></label><select value={evidenceFilter} onChange={event => setEvidenceFilter(event.target.value as Evidence | "all")} className="rounded-md border border-white/15 bg-[#161116] px-3 py-2 text-sm text-white"><option value="all">Minden státusz</option>{Object.entries(evidenceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><Button type="button" variant="outline" onClick={() => setTimeline(value => !value)} className="border-white/15 bg-transparent text-white/75"><CalendarDays className="mr-2 h-4 w-4" /> {timeline ? "Lista" : "Idővonal"}</Button></div>
            <div className={timeline ? "mt-5 space-y-6 border-l border-orange-400/30 pl-5" : "mt-5 space-y-3"}>{ordered.length === 0 && <p className="rounded-xl border border-dashed border-white/15 p-5 text-sm text-white/50">Még nincs bejegyzés. A napló üresen és privát módon indul.</p>}{ordered.length > 0 && visibleEntries.length === 0 && <p className="rounded-xl border border-dashed border-white/15 p-5 text-sm text-white/50">Nincs egyező jelzés. Próbálj más keresést vagy státuszt.</p>}{timeline ? Object.entries(dayGroups).map(([day, dayEntries]) => <section key={day} className="relative"><span className="absolute -left-[25px] top-1 h-3 w-3 rounded-full border-2 border-[#080607] bg-orange-400" /><div className="mb-3 flex items-center justify-between"><h3 className="font-mono text-xs uppercase tracking-wider text-orange-300">{new Date(`${day}T12:00:00`).toLocaleDateString("hu-HU", { dateStyle: "long" })}</h3><span className="text-[10px] text-white/40">{dayEntries.length} jelzés</span></div><div className="space-y-3">{dayEntries.map(entry => <SignalCard key={entry.id} entry={entry} />)}</div></section>) : visibleEntries.map(entry => <SignalCard key={entry.id} entry={entry} />)}</div>
          </div>
        </section>

        <section className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-white/[.02] p-5"><Button variant="outline" onClick={exportLog} className="border-white/15 bg-transparent text-white/75"><Download className="mr-2 h-4 w-4" /> JSON export</Button><Button variant="outline" onClick={copySummary} className="border-white/15 bg-transparent text-white/75"><FileText className="mr-2 h-4 w-4" /> Markdown-összefoglaló</Button><Button variant="outline" onClick={copyContract} className="border-white/15 bg-transparent text-white/75"><Copy className="mr-2 h-4 w-4" /> AI-szerződés másolása</Button><Button variant="outline" onClick={() => { persist([]); toast.success("A helyi napló törölve."); }} className="border-red-300/20 bg-transparent text-red-200"><RotateCcw className="mr-2 h-4 w-4" /> Helyi törlés</Button><p className="flex items-center gap-2 text-xs leading-5 text-white/45"><LockKeyhole className="h-4 w-4 shrink-0" /> A modul nem használ hálózati broadcastot és nem azonosít automatikusan AI-platformot.</p></section>
      </div>
    </main>
  );
}
