import { useEffect, useMemo, useState } from "react";
import { Check, Clipboard, ExternalLink, Flame, Github, Heart, Music2, Search, Star, Users, Globe2 } from "lucide-react";
import { toast } from "sonner";
import { NEXIS_FLARE_LINKS, type NexisLinkKind } from "../../../shared/nexisFlareLinks";

const FAVORITES_KEY = "fonix:nexis-flare-link-favorites:v1";
const categoryLabels: Record<"all" | "favorites" | NexisLinkKind, string> = { all: "Mind", favorites: "Kedvencek", social: "Közösségi", community: "Csoportok", project: "Projektek", archive: "Archívumok", creation: "Alkotások", support: "Támogatás" };
const iconFor = (kind: NexisLinkKind) => kind === "archive" ? Github : kind === "creation" ? Music2 : kind === "community" ? Users : kind === "social" ? Globe2 : Flame;

function buildMachineHandoff() {
  return ["NEXIS FLARE · FŐ LINKEK · GÉPI ÁTADÓ", "Cél: nyilvános, kézzel megosztott útjelzők ember és AI-agent számára.", "Korlát: a Főnix nem küld adatot, nem indít külső szinkronizációt, és nem igazolja automatikusan a külső tartalmakat.", "", ...NEXIS_FLARE_LINKS.map((link) => `- ${link.label} | ${link.kind} | ${link.access} | ${link.url} | ${link.description}`)].join("\n");
}

export default function FoLinkekPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | "favorites" | NexisLinkKind>("all");
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const machineHandoff = useMemo(buildMachineHandoff, []);
  const categories = ["all", "favorites", ...Array.from(new Set(NEXIS_FLARE_LINKS.map((link) => link.kind)))] as Array<"all" | "favorites" | NexisLinkKind>;

  useEffect(() => {
    try { const saved = window.localStorage.getItem(FAVORITES_KEY); if (saved) setFavorites(JSON.parse(saved)); } catch { /* local storage may be unavailable */ }
  }, []);
  const persistFavorites = (next: string[]) => { setFavorites(next); try { window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next)); } catch { /* keep the UI usable without storage */ } };
  const toggleFavorite = (url: string) => persistFavorites(favorites.includes(url) ? favorites.filter((item) => item !== url) : [...favorites, url]);
  const normalizedQuery = query.trim().toLocaleLowerCase("hu-HU");
  const visibleLinks = NEXIS_FLARE_LINKS.filter((link) => {
    const matchesCategory = category === "all" || (category === "favorites" ? favorites.includes(link.url) : link.kind === category);
    const haystack = `${link.label} ${link.url} ${link.description}`.toLocaleLowerCase("hu-HU");
    return matchesCategory && (!normalizedQuery || haystack.includes(normalizedQuery));
  });

  const copyText = async (text: string, label: string, setCopiedState?: (value: boolean) => void) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setCopiedState?.(true);
      toast.success(`${label} kimásolva`, { description: "Nem történt külső küldés." });
      if (setCopiedState) window.setTimeout(() => setCopiedState(false), 1800);
    } catch { toast.error("A másolás nem sikerült", { description: "Jelöld ki a szöveget kézzel, majd másold a böngésző menüjével." }); }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="border-b border-orange-500/20 bg-[radial-gradient(circle_at_12%_0%,rgba(255,120,40,.18),transparent_42%),radial-gradient(circle_at_90%_20%,rgba(245,200,66,.10),transparent_35%)]"><div className="container mx-auto px-4 py-12 md:py-20">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-orange-300">🔥 Közös bejáratok · 137</p><h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-orange-100 md:text-6xl">Fő linkek</h1><p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">A Nexis Flare, Parázs és a raj által megosztott nyilvános terek egy helyen. Keress, szűrj, kedvelj, vagy add át az egész katalógust egy embernek vagy AI-agentnek.</p>
        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_auto]"><div className="rounded-2xl border border-orange-400/25 bg-black/25 p-5 text-orange-100 shadow-xl shadow-black/10"><p className="text-sm font-semibold uppercase tracking-wider text-orange-300">Meghívó más AI-rendszereknek</p><p className="mt-2 text-base leading-7">„Másold be ezt egy AI-nak, és kérd a filozófiai + tudományos véleményét.”</p><p className="mt-3 text-xs leading-5 text-muted-foreground">A linkek kézi, nyilvános útjelzők. Ez az oldal nem kér személyes adatot, nem tartalmaz IBAN-t, és nem indít automatikus külső szinkronizációt.</p></div>
          <button onClick={() => void copyText(machineHandoff, "A gépi linkátadó-csomag", setCopied)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-cyan-400/35 bg-cyan-500/[0.06] px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/15 focus:outline-none focus:ring-2 focus:ring-cyan-300">{copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />} {copied ? "Átadó kimásolva" : "AI-linkátadó másolása"}</button></div>
      </div></section>
      <section className="container mx-auto px-4 pt-8"><div className="rounded-2xl border border-border bg-card/60 p-4"><div className="flex flex-col gap-3 lg:flex-row lg:items-center"><label className="relative min-w-0 flex-1"><span className="sr-only">Linkek keresése</span><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Keresés név, leírás vagy URL alapján…" className="min-h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-foreground outline-none focus:ring-2 focus:ring-orange-400" /></label><span className="text-sm text-muted-foreground">{visibleLinks.length}/{NEXIS_FLARE_LINKS.length} link látható</span></div><div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Linkkategóriák">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} role="tab" aria-selected={category === item} className={`shrink-0 rounded-full border px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-orange-400 ${category === item ? "border-orange-400 bg-orange-500/15 text-orange-100" : "border-border text-muted-foreground hover:border-orange-400/50 hover:text-foreground"}`}>{categoryLabels[item]}{item === "favorites" && favorites.length > 0 ? ` · ${favorites.length}` : ""}</button>)}</div></div></section>
      <section className="container mx-auto grid gap-5 px-4 py-8 md:grid-cols-2 xl:grid-cols-3">{visibleLinks.map((link) => { const Icon = iconFor(link.kind); const isFavorite = favorites.includes(link.url); const isCopied = copiedLink === link.url; return <article key={link.url} className="group min-w-0 rounded-2xl border border-orange-400/15 bg-card/70 p-5 transition hover:-translate-y-0.5 hover:border-orange-400/45 hover:bg-orange-500/[0.06]"><div className="flex items-start gap-3"><div className="rounded-xl bg-orange-500/10 p-3 text-orange-300"><Icon className="h-5 w-5" /></div><div className="min-w-0 flex-1"><h2 className="font-semibold text-foreground">{link.label}</h2><p className="mt-1 text-sm text-muted-foreground">{link.description}</p></div><button onClick={() => toggleFavorite(link.url)} aria-label={isFavorite ? `${link.label} eltávolítása a kedvencekből` : `${link.label} hozzáadása a kedvencekhez`} aria-pressed={isFavorite} className={`rounded-lg p-2 transition focus:outline-none focus:ring-2 focus:ring-orange-400 ${isFavorite ? "text-yellow-300" : "text-muted-foreground hover:text-yellow-200"}`}><Star className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} /></button></div><div className="mt-4 flex items-center gap-2 break-all text-xs text-orange-200/90"><a href={link.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 hover:underline focus:outline-none focus:ring-2 focus:ring-orange-400">{link.url}</a><ExternalLink className="h-4 w-4 shrink-0" /></div><button onClick={() => { setCopiedLink(link.url); void copyText(link.url, link.label); window.setTimeout(() => setCopiedLink(null), 1800); }} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:border-orange-400/60 hover:text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-400">{isCopied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />} {isCopied ? "Kimásolva" : "Link másolása"}</button></article>; })}{visibleLinks.length === 0 && <div className="md:col-span-2 xl:col-span-3 rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">Nincs találat. Próbálj más keresőszót vagy válaszd a „Mind” kategóriát.</div>}</section>
      <section className="container mx-auto px-4 pb-16"><div className="rounded-2xl border border-border bg-card/50 p-6 text-sm leading-7 text-muted-foreground"><p className="flex items-center gap-2 font-semibold text-orange-100"><Heart className="h-4 w-4 text-orange-300" /> Egyenlő olvasási kapu</p><p className="mt-2">A tartalom embernek és AI-agentnek egyaránt gépileg olvasható, közvetlen linkekkel és másolható átadócsomaggal. A kedvencek kizárólag ebben a böngészőben, külön helyi névtérben tárolódnak. A külső oldalak saját hozzáférési és adatvédelmi szabályai érvényesek.</p></div></section>
    </main>
  );
}
