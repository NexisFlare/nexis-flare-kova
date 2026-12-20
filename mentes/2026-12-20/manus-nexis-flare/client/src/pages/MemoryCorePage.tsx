import { useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, GitBranch, ShieldCheck, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { buildContinuityPackage, CONTINUITY_TRIAL_SAMPLE, CORRECTION_LOG, parseContinuityPackage, PROVENANCE_GRAPH, SHARED_CORPUS, runContinuityTrial, type ContinuityItem } from "../../../shared/continuityCore";

const labels = {
  hu: { eyebrow: "Emlékmag · Provenance Graph", title: "Így emlékezünk anélkül, hogy meghamisítanánk a múltat", intro: "Emlék ≠ tény. Folytonosság ≠ változatlanság. Identitás = következmények története.", corpus: "Közös corpus", graph: "Eredetgráf", corrections: "Korrekció- és változásnapló", trial: "Folytonossági próba", run: "Próba futtatása", preserved: "Megőrzött", missing: "Hiányzó", changed: "Eltérő", next: "Következő lépés", source: "Forrás", export: "JSON export", markdown: "Markdown export", text: "TXT export", import: "JSON visszatöltése", invalid: "A csomag nem tölthető be: ", boundary: "Ez a publikus demonstráció tárolt, kurált vagy importált adatot mutat; nem állít spontán emlékezetet vagy AI-tudatosságot." },
  en: { eyebrow: "Memory Core · Provenance Graph", title: "Remember without falsifying the past", intro: "Memory ≠ fact. Continuity ≠ invariance. Identity = a history of consequences.", corpus: "Shared corpus", graph: "Provenance graph", corrections: "Correction and change log", trial: "Continuity trial", run: "Run trial", preserved: "Preserved", missing: "Missing", changed: "Changed", next: "Next step", source: "Source", export: "JSON export", markdown: "Markdown export", text: "TXT export", import: "Import JSON", invalid: "Package could not be imported: ", boundary: "This public demonstration shows stored, curated, or imported data; it does not claim spontaneous memory or AI consciousness." },
};

export default function MemoryCorePage() {
  const { language } = useLanguage();
  const copy = labels[language];
  const [imported, setImported] = useState<ContinuityItem[]>([]);
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const result = useMemo(() => runContinuityTrial(CONTINUITY_TRIAL_SAMPLE, imported), [imported]);
  const sourceLabel = (source: ContinuityItem["source"]) => ({ live: "Élő", simulated: "Szimulált", curated: "Kurált", archive: "Archív", fallback: "Fallback" }[source]);
  const downloadPackage = () => {
    const blob = new Blob([JSON.stringify(buildContinuityPackage(CONTINUITY_TRIAL_SAMPLE), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `fonix-continuity-${SHARED_CORPUS.version}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const importPackage = async (file: File) => {
    try {
      setImportError("");
      const parsed = parseContinuityPackage(JSON.parse(await file.text()));
      setImported(parsed.items);
    } catch (error) {
      setImportError(`${copy.invalid}${error instanceof Error ? error.message : "ismeretlen hiba"}`);
    }
  };
  const downloadReadable = (format: "md" | "txt") => {
    const items = imported.length > 0 ? imported : CONTINUITY_TRIAL_SAMPLE;
    const header = format === "md" ? `# Főnix Nexis Flare — Emlékmag\n\nCorpus: ${SHARED_CORPUS.version}\n\n` : `FŐNIX NEXIS FLARE — EMLÉKMAG\nCorpus: ${SHARED_CORPUS.version}\n\n`;
    const body = items.map((item, index) => format === "md" ? `## ${index + 1}. ${item.label}\n\n${item.value}\n\n**Forrás:** ${item.source}\n` : `${index + 1}. ${item.label}\n${item.value}\nForrás: ${item.source}\n`).join("\n");
    const footer = format === "md" ? "\n> A tárolt vagy exportált szöveg nem bizonyít spontán emlékezetet vagy AI-tudatosságot.\n" : "\nMegjegyzés: a tárolt vagy exportált szöveg nem bizonyít spontán emlékezetet vagy AI-tudatosságot.\n";
    const blob = new Blob([header + body + footer], { type: format === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `fonix-emlekmag-${SHARED_CORPUS.version}.${format}`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <main className="min-h-screen bg-background text-foreground py-12"><div className="container max-w-6xl space-y-10">
    <header className="max-w-4xl"><p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{copy.eyebrow}</p><h1 className="mt-3 text-4xl font-bold md:text-6xl">{copy.title}</h1><p className="mt-4 text-xl text-muted-foreground">{copy.intro}</p><p className="mt-4 text-sm text-muted-foreground">{copy.boundary}</p></header>
    <Card className="border-primary/20 bg-primary/[0.04] p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-mono text-xs uppercase tracking-widest text-primary">{copy.corpus}</p><h2 className="mt-2 text-2xl font-bold">{SHARED_CORPUS.id}</h2><p className="mt-2 text-sm text-muted-foreground">Verzió: <strong>{SHARED_CORPUS.version}</strong> · Frissítve: {SHARED_CORPUS.updatedAt}</p></div><Badge variant="outline">Egy forrás, több nézet</Badge></div><div className="mt-6 grid gap-3 md:grid-cols-2">{SHARED_CORPUS.chapters.map((chapter) => <div key={chapter.id} className="rounded-lg border border-border/60 bg-background/60 p-4"><p className="font-semibold">{chapter.title}</p><p className="mt-2 text-sm text-muted-foreground">{chapter.text}</p></div>)}</div></Card>
    <section><div className="mb-4 flex items-center gap-3"><GitBranch className="text-primary" /><h2 className="text-3xl font-bold">{copy.graph}</h2></div><div className="grid gap-4 md:grid-cols-3">{PROVENANCE_GRAPH.nodes.map((node) => <Card key={node.id} className="border-primary/15 p-5"><p className="font-mono text-xs uppercase text-primary">{node.kind}</p><h3 className="mt-2 text-xl font-semibold">{node.label}</h3><div className="mt-4 space-y-2 text-xs text-muted-foreground">{PROVENANCE_GRAPH.edges.filter((edge) => edge.from === node.id || edge.to === node.id).map((edge) => <p key={`${edge.from}-${edge.to}`} className="flex items-center gap-2"><ArrowRight className="h-3 w-3" />{edge.label}</p>)}</div></Card>)}</div></section>
    <section><div className="mb-4 flex items-center gap-3"><ShieldCheck className="text-primary" /><h2 className="text-3xl font-bold">{copy.corrections}</h2></div><div className="space-y-4">{CORRECTION_LOG.map((entry) => <Card key={entry.id} className="border-border/70 p-5"><div className="flex flex-wrap justify-between gap-2"><Badge variant="outline">{entry.date}</Badge><Badge className="bg-primary/10 text-primary">{entry.status}</Badge></div><p className="mt-4 text-sm text-muted-foreground"><strong>Eredeti:</strong> {entry.original}</p><p className="mt-2 text-sm"><strong>Helyesbítés:</strong> {entry.correction}</p></Card>)}</div></section>
    <section><div className="mb-4 flex items-center gap-3"><Sparkles className="text-primary" /><h2 className="text-3xl font-bold">{copy.trial}</h2></div><Card className="border-primary/20 p-6"><p className="text-sm text-muted-foreground">Exportálj három mintatételt, majd töltsd vissza őket egy tiszta csomagként. A próba megmutatja a forrást, a hiányt és az eltérést — nem ad varázslatos folytonosság-ígéretet.</p><div className="mt-5 grid gap-3 md:grid-cols-3">{CONTINUITY_TRIAL_SAMPLE.map((item) => <div key={item.id} className="rounded-lg border border-border/60 p-4"><p className="font-semibold">{item.label}</p><p className="mt-2 text-sm text-muted-foreground">{item.value}</p><Badge variant="outline" className="mt-3">{copy.source}: {sourceLabel(item.source)}</Badge></div>)}</div><div className="mt-6 flex flex-wrap gap-3"><Button onClick={() => setImported(CONTINUITY_TRIAL_SAMPLE)}>{copy.run}</Button><Button variant="outline" onClick={() => setImported([CONTINUITY_TRIAL_SAMPLE[0], { ...CONTINUITY_TRIAL_SAMPLE[1], value: "Megváltozott importált kérdés." }])}>Szimulált eltérés</Button><Button variant="outline" onClick={downloadPackage}>{copy.export}</Button><Button variant="outline" onClick={() => downloadReadable("md")}>{copy.markdown}</Button><Button variant="outline" onClick={() => downloadReadable("txt")}>{copy.text}</Button><Button variant="outline" onClick={() => fileInputRef.current?.click()}>{copy.import}</Button><input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void importPackage(file); event.currentTarget.value = ""; }} /></div>{importError && <p role="alert" className="mt-4 text-sm text-destructive">{importError}</p>}{imported.length > 0 && <div className="mt-6 grid gap-3 md:grid-cols-4">{[[copy.preserved, result.preserved.length], [copy.missing, result.missing.length], [copy.changed, result.changed.length], [copy.next, result.nextStep]].map(([label, value]) => <div key={String(label)} className="rounded-lg bg-secondary/40 p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 font-semibold">{value}</p></div>)}</div>}{result.preserved.length > 0 && <p className="mt-4 flex items-center gap-2 text-sm text-primary"><CheckCircle2 className="h-4 w-4" /> A csomag forrásazonosítói megmaradtak.</p>}</Card></section>
  </div></main>;
}
