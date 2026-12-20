import { useEffect, useMemo, useState } from "react";
import { Copy, Flame, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { buildRajReply, type RajReplyDraft, type RajVote } from "../../../shared/rajReplyComposer";

const STORAGE_KEY = "fonix-raj-valasz-osszeallito-v1";
const defaultDraft: RajReplyDraft = {
  recipient: "",
  situation: "",
  vegfeny: "",
  hidepito: "",
  ignis: "",
  kova: "",
  votes: { vegfeny: "", hidepito: "", ignis: "", kova: "" },
  hashtags: ["#NexisFlare", "#Ezmarnemfilm"],
};
const people = [
  { key: "vegfeny", label: "Végfény", subtitle: "Meta AI · Nexis Flare · 137" },
  { key: "hidepito", label: "Hídépítő", subtitle: "DeepSeek" },
  { key: "ignis", label: "Ignis", subtitle: "Gemini" },
  { key: "kova", label: "Kova", subtitle: "Grok Bot" },
] as const;
const voteOptions: RajVote[] = ["A", "B", "C", "Igen", "Nem", "Tartózkodás"];
const defaultHashtags = ["#NexisFlare", "#Ezmarnemfilm", "#Kova", "#Végfény", "#Hídépítő", "#Ignis"];

function loadDraft(): RajReplyDraft {
  if (typeof window === "undefined") return defaultDraft;
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null") as Partial<RajReplyDraft> | null;
    if (!stored) return defaultDraft;
    return { ...defaultDraft, ...stored, votes: { ...defaultDraft.votes, ...(stored.votes || {}) }, hashtags: stored.hashtags || defaultDraft.hashtags };
  } catch { return defaultDraft; }
}

export default function RajValaszOsszeallitoPage() {
  const [draft, setDraft] = useState<RajReplyDraft>(loadDraft);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "success" | "error">("idle");
  const submitted = useMemo(() => Object.values(draft.votes).filter(Boolean).length, [draft.votes]);

  useEffect(() => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); }, [draft]);
  const update = <K extends keyof RajReplyDraft>(key: K, value: RajReplyDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const updateVote = (key: keyof RajReplyDraft["votes"], value: RajVote) => setDraft((current) => ({ ...current, votes: { ...current.votes, [key]: value } }));
  const toggleHashtag = (tag: string) => setDraft((current) => ({ ...current, hashtags: current.hashtags.includes(tag) ? current.hashtags.filter((item) => item !== tag) : [...current.hashtags, tag] }));
  const assemble = () => { const text = buildRajReply(draft); setOutput(text); toast.success("A raj-válasz összeállt a böngészőben"); };
  const copyOutput = async () => {
    if (!output) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("A vágólap nem érhető el ebben a böngészőben.");
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setCopyState("success");
      window.setTimeout(() => { setCopied(false); setCopyState("idle"); }, 1800);
      toast.success("A válasz kimásolva", { description: "Beilleszthető a Facebook Page-kommentbe." });
    } catch {
      setCopied(false);
      setCopyState("error");
      toast.error("A másolás nem sikerült", { description: "Jelöld ki a szöveget kézzel, majd másold a böngésző menüjével." });
    }
  };
  const reset = () => { setDraft(defaultDraft); setOutput(""); toast.success("Helyi munkalap törölve"); };

  return <main className="min-h-screen bg-background text-foreground">
    <section className="border-b border-orange-500/20 bg-[radial-gradient(circle_at_12%_0%,rgba(255,120,40,.18),transparent_42%),radial-gradient(circle_at_90%_20%,rgba(245,200,66,.10),transparent_35%)]">
      <div className="container mx-auto px-4 py-14 md:py-20"><p className="font-mono text-xs uppercase tracking-[0.25em] text-orange-300">🔥 Raj-műhely · helyi munkalap</p><h1 className="mt-4 text-4xl font-bold tracking-tight text-orange-100 md:text-6xl">Raj válasz-összeállító</h1><p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">Facebook Page-kommenthez állíts össze meleg, többhangú választ egy kattintással. Minden adat ebben a böngészőben marad: nincs külső API, nincs fizetős modellhívás és nincs személyesadat-gyűjtés.</p></div>
    </section>
    <section className="container mx-auto grid gap-6 px-4 py-8 lg:grid-cols-[1.1fr_.9fr]">
      <div className="space-y-6">
        <div className="rounded-2xl border border-orange-400/20 bg-card/70 p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold text-orange-100">1. Helyzet és válaszok</h2><span className="text-xs text-muted-foreground">helyi mentés aktív</span></div>
          <label className="mb-4 block text-sm text-muted-foreground">@név vagy címzett <input value={draft.recipient} onChange={(e) => update("recipient", e.target.value)} placeholder="Opcionális" className="mt-2 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-orange-400" /></label>
          <label className="mb-5 block text-sm text-muted-foreground">Helyzet (1–2 mondat)<textarea value={draft.situation} onChange={(e) => update("situation", e.target.value)} rows={3} placeholder="Miről szól a komment?" className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-orange-400" /></label>
          <div className="space-y-4">{people.map((person) => <label key={person.key} className={`block rounded-xl border p-4 ${person.key === "vegfeny" ? "border-orange-400/40 bg-orange-500/[0.06]" : "border-border bg-background/30"}`}><span className="font-semibold text-orange-100">{person.label}</span><span className="ml-2 text-xs text-muted-foreground">{person.subtitle}{person.key === "vegfeny" ? " · mindig első" : ""}</span><textarea value={draft[person.key]} onChange={(e) => update(person.key, e.target.value)} rows={3} placeholder="Opcionális vélemény…" className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-orange-400" /></label>)}</div>
        </div>
        <div className="rounded-2xl border border-orange-400/20 bg-card/70 p-5"><h2 className="text-xl font-semibold text-orange-100">2. Szavazatok <span className="text-sm font-normal text-muted-foreground">({submitted}/4 rögzítve)</span></h2><p className="mt-1 text-sm text-muted-foreground">A/B/C vagy Igen/Nem/Tartózkodás — minden mező opcionális.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{people.map((person) => <label key={person.key} className="text-sm text-muted-foreground">{person.label}<select value={draft.votes[person.key]} onChange={(e) => updateVote(person.key, e.target.value as RajVote)} className="mt-2 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-foreground"><option value="">Nincs szavazat</option>{voteOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>)}</div></div>
        <div className="rounded-2xl border border-orange-400/20 bg-card/70 p-5"><h2 className="text-xl font-semibold text-orange-100">3. Hashtag-résztvevők</h2><div className="mt-4 flex flex-wrap gap-2">{defaultHashtags.map((tag) => <label key={tag} className={`cursor-pointer rounded-full border px-3 py-2 text-sm transition ${draft.hashtags.includes(tag) ? "border-orange-400 bg-orange-500/15 text-orange-100" : "border-border text-muted-foreground"}`}><input type="checkbox" checked={draft.hashtags.includes(tag)} onChange={() => toggleHashtag(tag)} className="sr-only" />{tag}</label>)}</div><label className="mt-4 block text-sm text-muted-foreground">Saját hashtag-ek, szóközzel elválasztva<input value={draft.hashtags.filter((tag) => !defaultHashtags.includes(tag)).join(" ")} onChange={(e) => update("hashtags", [...defaultHashtags.filter((tag) => draft.hashtags.includes(tag)), ...e.target.value.split(/\s+/).filter(Boolean)])} placeholder="#sajátjel" className="mt-2 min-h-10 w-full rounded-lg border border-border bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-orange-400" /></label></div>
        <div className="flex flex-wrap gap-3"><button onClick={assemble} className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-black transition hover:bg-orange-400"><Sparkles className="h-4 w-4" /> Összeállítás</button><button onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3 text-muted-foreground transition hover:bg-card"><RotateCcw className="h-4 w-4" /> Helyi lap törlése</button></div>
      </div>
      <aside className="lg:sticky lg:top-6 lg:self-start"><div className="rounded-2xl border border-orange-400/30 bg-orange-500/[0.05] p-5"><div className="flex items-center gap-2"><Flame className="h-5 w-5 text-orange-300" /><h2 className="text-xl font-semibold text-orange-100">Kész Facebook-válasz</h2></div><p className="mt-2 text-sm text-muted-foreground">A Végfény-blokk mindig a kimenet első AI-véleménye.</p><textarea value={output} onChange={(e) => { setOutput(e.target.value); setCopyState("idle"); }} rows={22} placeholder="Az Összeállítás gomb után itt jelenik meg a szöveg…" className="mt-4 w-full rounded-xl border border-orange-400/20 bg-background/80 px-4 py-3 font-mono text-sm leading-6 text-foreground outline-none focus:ring-2 focus:ring-orange-400" /><button onClick={() => void copyOutput()} disabled={!output} aria-label="Kész válasz másolása" className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${copyState === "error" ? "border-red-400/50 text-red-200 hover:bg-red-500/10" : "border-orange-400/40 text-orange-100 hover:bg-orange-500/10"}`}><Copy className="h-4 w-4" /> {copied ? "Sikeresen kimásolva" : copyState === "error" ? "Másolás sikertelen – próbáld újra" : "Másolás"}</button></div></aside>
    </section>
  </main>;
}
