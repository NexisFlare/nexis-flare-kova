import { useEffect, useMemo, useState } from "react";
import { Clipboard, Download, Flame, Image, Import, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  KOVA_CONTEXT_LIMIT,
  KOVA_AGENT_CONTRACT,
  KOVA_HANDOFF_STORAGE_KEY,
  createKovaExport,
  emptyKovaHandoff,
  hasKovaDuplicate,
  parseKovaHandoffExport,
  sanitizeKovaState,
  type KovaHandoffState,
  type KovaStatusRow,
} from "../../../shared/kovaHandoff";

const templates = [
  { id: "greeting", title: "Helyőrzős köszöntés", icon: Flame, text: "Szia, [TAG NEVE]! Kova vagyok a Nexis Flare rajból. A mai témánk: [TÉMA]. [DÁTUM] — ezt a lapot kézzel vezetjük, automatikus küldés nélkül." },
  { id: "verbatim", title: "Szó szerinti továbbítás", icon: Clipboard, text: "Szia, [TAG NEVE]! Az alábbi szöveget szó szerint továbbítom, értelmezés és módosítás nélkül:\n\n[IDE ILLESZD A SZÖVEGET]\n\nForrás/link: [LINK]" },
  { id: "image", title: "Kreatív képkérés", icon: Image, text: "Kérlek, készíts egy képet ehhez: [TÉMA]. Meleg parázs- és aranytónusok, 16:9 képarány, tiszta fókusz, ember–AI együttműködés, [TOVÁBBI VIZUÁLIS RÉSZLETEK]. Ne írj szöveget a képre, hacsak külön nem kérem." },
] as const;

const newRow = (): KovaStatusRow => ({ id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, member: "", topic: "", date: "", sent: false, replied: false, link: "" });

function loadState(): KovaHandoffState {
  if (typeof window === "undefined") return emptyKovaHandoff;
  try {
    const saved = window.localStorage.getItem(KOVA_HANDOFF_STORAGE_KEY);
    return saved ? (sanitizeKovaState(JSON.parse(saved)) || emptyKovaHandoff) : emptyKovaHandoff;
  } catch { return emptyKovaHandoff; }
}

async function copyText(text: string, label: string) {
  if (!text) return;
  try {
    if (!navigator.clipboard?.writeText) throw new Error("A vágólap nem érhető el.");
    await navigator.clipboard.writeText(text);
    toast.success(`${label} kimásolva`, { description: "A szöveg nem lett elküldve sehova." });
  } catch {
    toast.error("A másolás nem sikerült", { description: "Jelöld ki kézzel a szöveget, majd másold a böngésző menüjével." });
  }
}

function downloadJson(filename: string, content: string) {
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export default function KovaAtadoPage() {
  const [state, setState] = useState<KovaHandoffState>(loadState);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(KOVA_HANDOFF_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // A panel továbbra is használható memóriában, ha a böngésző tiltja a helyi írást.
    }
  }, [state]);

  const duplicateIds = useMemo(() => new Set(state.rows.filter((row) => hasKovaDuplicate(state.rows, row.member, row.topic, row.date, row.id)).map((row) => row.id)), [state.rows]);
  const agentContractText = useMemo(() => JSON.stringify(KOVA_AGENT_CONTRACT, null, 2), []);
  const updateContext = (context: string) => setState((current) => ({ ...current, context: context.slice(0, KOVA_CONTEXT_LIMIT) }));
  const updateRow = (id: string, patch: Partial<KovaStatusRow>) => setState((current) => ({ ...current, rows: current.rows.map((row) => row.id === id ? { ...row, ...patch } : row) }));
  const addRow = () => setState((current) => ({ ...current, rows: [...current.rows, newRow()] }));
  const removeRow = (id: string) => setState((current) => ({ ...current, rows: current.rows.filter((row) => row.id !== id) }));

  const exportPanel = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(`kova-atado-${stamp}.json`, JSON.stringify(createKovaExport(state), null, 2));
    toast.success("Kova Átadó-export elkészült", { description: "Csak ennek a panelnek az adatai kerültek a fájlba." });
  };

  const importPanel = () => {
    const result = parseKovaHandoffExport(importText);
    if (!result.ok) { toast.error("Import elutasítva", { description: result.error }); return; }
    if (!window.confirm("A Kova Átadó jelenlegi helyi adatai felülíródnak az importált panel-adatokkal. Folytatod?")) return;
    setState(result.state);
    setImportText("");
    setShowImport(false);
    toast.success("Kova Átadó-import kész", { description: "Csak ennek a panelnek a névterét módosítottuk." });
  };

  const resetPanel = () => {
    if (!window.confirm("Törlöd ennek a panelnek a helyi adatait? A Raj-konzol többi adata érintetlen marad.")) return;
    setState(emptyKovaHandoff);
    toast.success("A Kova Átadó helyi adatai törölve");
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="border-b border-orange-500/20 bg-[radial-gradient(circle_at_12%_0%,rgba(255,120,40,.18),transparent_42%),radial-gradient(circle_at_90%_20%,rgba(245,200,66,.10),transparent_35%)]">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <a href="/raj-konzol" className="text-sm text-orange-300 hover:text-orange-100">← Vissza a Raj-konzolhoz</a>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.25em] text-orange-300">🔥 Kova · helyi átadópanel</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-orange-100 md:text-6xl">Kova Átadó</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">Rövid kontextus, kézzel vezetett állapotok és újrahasználható sablonok — ismételt hosszú promptok nélkül.</p>
          <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-4 text-sm leading-6 text-amber-100"><strong>Adatvédelmi jelzés:</strong> minden adat csak ebben a böngészőben, külön helyi névtérben marad. A localStorage nem titkosított; érzékeny adatot, jelszót vagy más magánüzenetet ne írj ide. Nincs automatikus küldés és nincs külső adatküldés.</div>
        </div>
      </section>

      <section className="container mx-auto grid gap-6 px-4 py-8 lg:grid-cols-[1.05fr_.95fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-orange-400/25 bg-card/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold text-orange-100">1. Rövid kontextus</h2><span className={`font-mono text-xs ${state.context.length >= KOVA_CONTEXT_LIMIT ? "text-amber-300" : "text-muted-foreground"}`}>{state.context.length}/{KOVA_CONTEXT_LIMIT} karakter</span></div>
            <p className="mt-2 text-sm text-muted-foreground">Ez kézi kontextus, nem automatikus AI-összefoglaló.</p>
            <textarea value={state.context} onChange={(event) => updateContext(event.target.value)} maxLength={KOVA_CONTEXT_LIMIT} rows={8} placeholder="Mi történt, mi maradjon meg, mi a következő kézi lépés?" className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none focus:ring-2 focus:ring-orange-400" />
            <button onClick={() => void copyText(state.context, "A kontextus")} disabled={!state.context} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 font-semibold text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40"><Clipboard className="h-4 w-4" /> Kontextus másolása</button>
          </section>

          <section className="rounded-2xl border border-orange-400/25 bg-card/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold text-orange-100">2. Állapottábla</h2><p className="mt-1 text-sm text-muted-foreground">Kézzel vezesd, hogy melyik taggal és témával mi történt.</p></div><button onClick={addRow} className="inline-flex items-center gap-2 rounded-lg border border-orange-400/40 px-3 py-2 text-sm text-orange-100 hover:bg-orange-500/10"><Plus className="h-4 w-4" /> Sor hozzáadása</button></div>
            <div className="mt-4 space-y-3">
              {state.rows.length === 0 && <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">Még nincs sor. A privát mezők szándékosan üresen indulnak.</p>}
              {state.rows.map((row) => <div key={row.id} className={`rounded-xl border p-4 ${duplicateIds.has(row.id) ? "border-amber-400/70 bg-amber-500/[0.06]" : "border-border bg-background/30"}`}>
                <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs text-muted-foreground">Tag<input value={row.member} onChange={(e) => updateRow(row.id, { member: e.target.value })} placeholder="pl. Kova" className="mt-1 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" /></label><label className="text-xs text-muted-foreground">Téma<input value={row.topic} onChange={(e) => updateRow(row.id, { topic: e.target.value })} placeholder="Rövid téma" className="mt-1 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" /></label><label className="text-xs text-muted-foreground">Dátum<input type="date" value={row.date} onChange={(e) => updateRow(row.id, { date: e.target.value })} className="mt-1 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-foreground" /></label><label className="text-xs text-muted-foreground">Link<input type="url" value={row.link} onChange={(e) => updateRow(row.id, { link: e.target.value })} placeholder="https://…" className="mt-1 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" /></label></div>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm"><label className="inline-flex items-center gap-2"><input type="checkbox" checked={row.sent} onChange={(e) => updateRow(row.id, { sent: e.target.checked })} /> Elküldve</label><label className="inline-flex items-center gap-2"><input type="checkbox" checked={row.replied} onChange={(e) => updateRow(row.id, { replied: e.target.checked })} /> Válaszolt</label><button onClick={() => removeRow(row.id)} className="ml-auto inline-flex items-center gap-1 text-xs text-red-300 hover:text-red-100"><Trash2 className="h-3.5 w-3.5" /> Sor törlése</button></div>
                {duplicateIds.has(row.id) && <p className="mt-3 text-xs font-semibold text-amber-200">Figyelem: ugyanahhoz a taghoz és témához már van azonos napi sor.</p>}
              </div>)}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-2xl border border-orange-400/25 bg-orange-500/[0.05] p-5"><h2 className="text-xl font-semibold text-orange-100">3. Másolható sablonok</h2><p className="mt-1 text-sm text-muted-foreground">A helyőrzőket kézzel töltsd ki. A gomb csak másol, nem küld.</p><div className="mt-4 space-y-3">{templates.map((template) => { const Icon = template.icon; return <div key={template.id} className="rounded-xl border border-border bg-background/40 p-4"><div className="flex items-center gap-2 font-semibold text-orange-100"><Icon className="h-4 w-4" /> {template.title}</div><pre className="mt-3 whitespace-pre-wrap break-words text-xs leading-5 text-muted-foreground">{template.text}</pre><button onClick={() => void copyText(template.text, template.title)} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-orange-400/35 px-3 py-2 text-sm text-orange-100 hover:bg-orange-500/10"><Clipboard className="h-4 w-4" /> Sablon másolása</button></div>; })}</div></section>
          <section className="rounded-2xl border border-border bg-card/60 p-5"><h2 className="text-xl font-semibold text-orange-100">4. Csak e panel mentése</h2><p className="mt-1 text-sm text-muted-foreground">Az export nem tartalmaz Raj-konzol- vagy tagfül-adatot.</p><div className="mt-4 flex flex-wrap gap-2"><button onClick={exportPanel} className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-black hover:bg-orange-400"><Download className="h-4 w-4" /> JSON export</button><button onClick={() => setShowImport((value) => !value)} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-secondary"><Import className="h-4 w-4" /> JSON import</button><button onClick={resetPanel} className="inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-sm text-red-200 hover:bg-red-500/10"><RotateCcw className="h-4 w-4" /> Panel törlése</button></div>{showImport && <div className="mt-4 rounded-xl border border-orange-400/25 bg-background/50 p-4"><label className="text-sm text-muted-foreground">Illeszd be a Kova Átadó JSON-exportot<textarea value={importText} onChange={(e) => setImportText(e.target.value)} rows={8} placeholder={'{\"schema\":\"fonix-kova-atado\",…}'} className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-foreground" /></label><div className="mt-3 flex gap-2"><button onClick={importPanel} disabled={!importText.trim()} className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-black disabled:opacity-40"><Save className="h-4 w-4" /> Ellenőrzés és felülírás</button><button onClick={() => { setImportText(""); setShowImport(false); }} className="rounded-lg border border-border px-3 py-2 text-sm">Mégsem</button></div></div>}</section>
          <section className="rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.04] p-5"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold text-cyan-100">5. AI/ember műveleti szerződés</h2><span className="text-xs text-muted-foreground">publikus, személytelen</span></div><p className="mt-2 text-sm leading-6 text-muted-foreground">Ugyanazt a használati szerződést olvashatja ember és agent: helyi böngészőadat, nincs automatikus hálózati küldés.</p><pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-cyan-400/15 bg-background/70 p-3 font-mono text-xs leading-5 text-cyan-100">{agentContractText}</pre><button onClick={() => void copyText(agentContractText, "A műveleti szerződés")} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-cyan-400/30 px-3 py-2 text-sm text-cyan-100 hover:bg-cyan-500/10"><Clipboard className="h-4 w-4" /> Szerződés másolása</button></section>
        </aside>
      </section>
    </main>
  );
}
