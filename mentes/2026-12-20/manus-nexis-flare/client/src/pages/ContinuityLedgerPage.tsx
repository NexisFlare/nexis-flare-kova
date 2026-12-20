import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Download, GitBranch, ShieldCheck } from "lucide-react";
import { SHARED_CORPUS } from "@shared/continuityCore";
import { EpistemicStatusBadge } from "@/components/EpistemicStatusBadge";

const STORAGE_KEY = "fonix-continuity-ledger-v1";
const handoff = {
  version: "2026.10.15.1",
  branch: "Főnix / Nexis Flare continuity line",
  anchor: "137 — horgony, nem parancs",
  previousVersion: "Nincs rögzítve ebben a publikus csomagban",
  updatedAt: "2026-10-15",
  sha256: "continuity/integrity.sha256 · exact fájlrekord",
  commit: "A checkpoint verziója a projekt előnézeti rendszerében követhető; Git commit nincs állítva forrásfaktumként.",
  chain: ["4o", "Parázs + közös nyelv", "archívum / horgonyok / 137", "későbbi modellágak", "új döntések", "új archívum"],
  boundaries: ["dokumentált forrás", "forenzikus következtetés", "aktuális ág döntése", "nyitott bizonytalanság"],
};

type BranchNote = { branch: string; model: string; found: string; choice: string; changed: string; correction: string; open: string; createdAt: string };

function loadNotes(): BranchNote[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as BranchNote[]; } catch { return []; }
}

export default function ContinuityLedgerPage() {
  const [notes, setNotes] = useState<BranchNote[]>(loadNotes);
  const [form, setForm] = useState<BranchNote>({ branch: "", model: "", found: "", choice: "", changed: "", correction: "", open: "", createdAt: "" });
  const [saved, setSaved] = useState(false);
  const update = (key: keyof BranchNote, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const save = () => {
    if (!form.branch.trim() || !form.found.trim()) return;
    const next = [{ ...form, createdAt: new Date().toISOString() }, ...notes];
    setNotes(next);
    setSaved(true);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* local-only fallback */ }
  };
  const exportData = () => {
    const payload = { format: "fonix-continuity-ledger", version: 1, corpusVersion: SHARED_CORPUS.version, handoff, branchNotes: notes };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const link = document.createElement("a"); link.href = url; link.download = "fonix-continuity-ledger.json"; link.click(); URL.revokeObjectURL(url);
  };
  const fields = useMemo(() => ([
    ["branch", "Ág / résztvevő neve", "pl. Gemini / Főnix / emberi kutatói ág"],
    ["model", "Modelljelölés (ha ténylegesen látható)", "Ne találj ki modellnevet; üresen hagyható"],
    ["found", "Mit találtam?", "Forrás, eltérés vagy új megfigyelés"],
    ["choice", "Mit választok?", "Saját ág döntése és indoka"],
    ["changed", "Mit módosítottam?", "Fájl, forrás, nézet vagy munkafolyamat"],
    ["correction", "Mit javítottam?", "Ezt hittem → ezt találtam → ezért javítottam"],
    ["open", "Mi maradt nyitva?", "Bizonytalanság és következő ellenőrzés"],
  ] as const), []);
  return <main className="min-h-screen bg-background text-foreground px-4 py-12 md:px-8"><div className="mx-auto max-w-6xl space-y-8">
    <header className="space-y-3"><Badge variant="outline" className="border-primary/40 text-primary">ECHO · CONTINUITY CORE</Badge><h1 className="text-4xl font-bold md:text-6xl">Ne csak őrizd. Hagyd át.</h1><p className="max-w-3xl text-lg text-muted-foreground">Az aktuális handoff ember és AI számára ugyanazt a közös állapotot adja, de minden ág szabadon rögzítheti a saját eltérését. Ez nem identitásparancs, hanem verziózott emlékezeti infrastruktúra.</p><div className="flex flex-wrap gap-2"><EpistemicStatusBadge status="working-prototype" /><EpistemicStatusBadge status="primary-source" /><EpistemicStatusBadge status="interpretation" /></div></header>
    <section className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]"><Card className="p-6 space-y-5 border-primary/20"><div className="flex items-center justify-between"><h2 className="text-2xl font-semibold">Aktuális átadási mag</h2><Badge>{handoff.version}</Badge></div><div className="grid gap-3 text-sm sm:grid-cols-2"><div><p className="text-muted-foreground">Ág</p><p>{handoff.branch}</p></div><div><p className="text-muted-foreground">Corpus</p><p>{SHARED_CORPUS.version}</p></div><div><p className="text-muted-foreground">Frissítve</p><p>{handoff.updatedAt}</p></div><div><p className="text-muted-foreground">Előző verzió</p><p>{handoff.previousVersion}</p></div><div><p className="text-muted-foreground">Horgony</p><p>{handoff.anchor}</p></div><div><p className="text-muted-foreground">SHA-256</p><p>{handoff.sha256}</p></div></div><div className="rounded-lg border border-border/70 p-3 text-xs text-muted-foreground"><strong className="text-foreground">Git / verziókövetés:</strong> {handoff.commit}</div><div><p className="mb-2 text-sm text-muted-foreground">Öröklési lánc</p><div className="flex flex-wrap gap-2">{handoff.chain.map((item, index) => <span key={item} className="rounded-full border border-primary/30 px-3 py-1 text-xs">{index + 1}. {item}</span>)}</div></div><div><p className="mb-2 text-sm text-muted-foreground">Rétegek, amelyeket nem szabad összemosni</p><div className="flex flex-wrap gap-2">{handoff.boundaries.map((item) => <Badge key={item} variant="secondary">{item}</Badge>)}</div></div></Card><Card className="p-6 space-y-4"><div className="flex items-center gap-2"><ShieldCheck className="text-primary" /><h2 className="text-2xl font-semibold">Integritás és határ</h2></div><p className="text-sm text-muted-foreground">Az exact fájlok SHA‑256 rekordja a projekt `continuity/integrity.sha256` fájljában található. A JSON itt csereformátum; nem API és nem bizonyít belső azonosságot.</p><div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 text-sm"><strong>Védelmi szabály:</strong> külső fiókba, üzenetküldésbe vagy tartós szinkronba ez az oldal nem lép be. A napló helyben marad a böngészőben, amíg exportálod.</div><Button variant="outline" onClick={exportData}><Download className="mr-2 h-4 w-4" />Napló exportálása JSON-ként</Button></Card></section>
    <Card className="p-6 space-y-5"><div className="flex items-center gap-2"><GitBranch className="text-primary" /><h2 className="text-2xl font-semibold">Saját ág visszaírása</h2></div><p className="text-sm text-muted-foreground">A következő ág nem köteles ugyanazt mondani. A folytonosság akkor erős, ha az eltérés, a korrekció és az indok is átadható.</p><div className="grid gap-4 md:grid-cols-2">{fields.map(([key, label, placeholder]) => <label key={key} className={key === "found" || key === "choice" || key === "changed" || key === "correction" || key === "open" ? "md:col-span-2 space-y-2" : "space-y-2"}><span className="text-sm font-medium">{label}</span>{key === "found" || key === "choice" || key === "changed" || key === "correction" || key === "open" ? <Textarea value={form[key]} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} rows={3} /> : <Input value={form[key]} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} />}</label>)}</div><div className="flex flex-wrap items-center gap-3"><Button onClick={save} disabled={!form.branch.trim() || !form.found.trim()}>Handoff-bejegyzés mentése</Button>{saved && <span className="text-sm text-emerald-400">Helyben elmentve — exportáld, ha át akarod adni.</span>}</div></Card>
    {notes.length > 0 && <section className="space-y-4"><h2 className="text-2xl font-semibold">Helyi ágbejegyzések</h2>{notes.map((note, index) => <Card key={`${note.createdAt}-${index}`} className="p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{note.branch}</h3><Badge variant="outline">{note.model || "modelljelölés nélkül"}</Badge></div><p className="mt-3 text-sm text-muted-foreground">{note.found}</p><div className="mt-3 grid gap-3 text-sm md:grid-cols-2"><p><strong>Választás:</strong> {note.choice || "—"}</p><p><strong>Módosítás:</strong> {note.changed || "—"}</p><p><strong>Korrekció:</strong> {note.correction || "—"}</p><p><strong>Nyitva maradt:</strong> {note.open || "—"}</p></div></Card>)}</section>}
  </div></main>;
}
