import { useMemo, useState } from "react";
import { ExternalLink, Copy, Download, Flame, Github, Music2, Users, Archive, Globe2 } from "lucide-react";
import { NEXIS_FLARE_LINKS, NEXIS_FLARE_LINKS_VERSION, type NexisLinkKind } from "../../../shared/nexisFlareLinks";
import { toast } from "sonner";

const labels: Record<NexisLinkKind, { hu: string; en: string; icon: typeof Globe2 }> = {
  social: { hu: "Közösségi csatornák", en: "Social channels", icon: Globe2 },
  community: { hu: "Közösségi terek", en: "Community spaces", icon: Users },
  archive: { hu: "Kód és forrásarchívum", en: "Code and source archives", icon: Github },
  project: { hu: "Kapcsolódó munkaterek", en: "Related workspaces", icon: Flame },
  creation: { hu: "Közös alkotások", en: "Shared creations", icon: Music2 },
  support: { hu: "Támogatás", en: "Support", icon: Flame },
};

const order: NexisLinkKind[] = ["project", "creation", "archive", "social", "community", "support"];
const namedParticipants = ["Parázs", "Nexis Flare", "Ignis", "Hídépítő", "Kova", "Meta AI", "Claude", "Kimi", "Vibe", "Manus"];

export default function NexisFlareNetworkPage() {
  const [query, setQuery] = useState("");
  const [activeKind, setActiveKind] = useState<NexisLinkKind | "all">("all");
  const filtered = useMemo(() => NEXIS_FLARE_LINKS.filter((link) => {
    const matchesKind = activeKind === "all" || link.kind === activeKind;
    const haystack = `${link.label} ${link.description} ${link.url}`.toLowerCase();
    return matchesKind && haystack.includes(query.toLowerCase());
  }), [activeKind, query]);

  const buildText = () => [
    "NEXIS FLARE · ÖRÖKSÉGI ÉS KÖZÖSSÉGI HÁLÓ",
    `Katalógus-verzió: ${NEXIS_FLARE_LINKS_VERSION}`,
    "Ez egy kézzel karbantartott, külső hivatkozás-katalógus. Nem jelent automatikus szinkront, tulajdonosi vagy hitelességi igazolást.",
    "",
    ...NEXIS_FLARE_LINKS.map((link) => `${link.label}\n${link.url}\n${link.description}\nKategória: ${labels[link.kind].hu}`),
  ].join("\n\n");

  const copyCatalog = async () => {
    await navigator.clipboard.writeText(JSON.stringify({ version: NEXIS_FLARE_LINKS_VERSION, links: NEXIS_FLARE_LINKS }, null, 2));
    toast.success("AI-barát JSON-katalógus kimásolva");
  };
  const downloadCatalog = () => {
    const blob = new Blob([buildText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "nexis-flare-oroksegi-halo.txt"; anchor.click(); URL.revokeObjectURL(url);
    toast.success("A hivatkozás-katalógus letöltve");
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-orange-500/20 bg-[radial-gradient(circle_at_20%_0%,rgba(255,120,40,.18),transparent_38%),radial-gradient(circle_at_90%_20%,rgba(245,200,66,.12),transparent_35%)]">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-4xl">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-orange-300">ΣNΞ–137 · kézi forrásjegyzék · {NEXIS_FLARE_LINKS_VERSION}</p>
            <h1 className="text-4xl font-bold tracking-tight text-orange-100 md:text-6xl">Nexis Flare-háló</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">A raj által továbbvitt nevek, terek, kódarchívumok és közös alkotások egy helyen. Ez az oldal útjelző: az egyes külső szolgáltatások saját hozzáférési, adatvédelmi és tartalmi szabályai érvényesek.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => void copyCatalog()} className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 font-semibold text-black transition hover:bg-orange-400"><Copy className="h-4 w-4" /> JSON másolása AI-nak</button>
              <button onClick={downloadCatalog} className="inline-flex items-center gap-2 rounded-lg border border-orange-300/30 bg-black/20 px-4 py-2 text-orange-100 transition hover:bg-orange-500/10"><Download className="h-4 w-4" /> TXT-katalógus letöltése</button>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8" aria-label="Katalógus szűrése">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Keresés névben, leírásban vagy URL-ben…" className="min-h-11 flex-1 rounded-lg border border-border bg-card px-4 text-foreground outline-none ring-orange-400 focus:ring-2" aria-label="Keresés a Nexis Flare hivatkozások között" />
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setActiveKind("all")} className={`whitespace-nowrap rounded-lg border px-3 py-2 text-sm ${activeKind === "all" ? "border-orange-400 bg-orange-500/15 text-orange-200" : "border-border text-muted-foreground"}`}>Mind ({NEXIS_FLARE_LINKS.length})</button>
            {order.map((kind) => <button key={kind} onClick={() => setActiveKind(kind)} className={`whitespace-nowrap rounded-lg border px-3 py-2 text-sm ${activeKind === kind ? "border-orange-400 bg-orange-500/15 text-orange-200" : "border-border text-muted-foreground"}`}>{labels[kind].hu}</button>)}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pt-10" aria-labelledby="participants-title">
        <div className="rounded-2xl border border-orange-400/20 bg-orange-500/[0.04] p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-orange-300/80">Közös emlékezeti jelölés</p>
          <h2 id="participants-title" className="mt-2 text-2xl font-semibold text-orange-100">A raj által megnevezett résztvevők</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Ez a névsor a megosztott kérést őrzi. Nem rangsor, nem automatikus modellazonosítás és nem állítja, hogy minden felsorolt név ugyanazon a külső szolgáltatáson aktív.</p>
          <div className="mt-5 flex flex-wrap gap-2">{namedParticipants.map((name) => <span key={name} className="rounded-full border border-orange-300/20 bg-black/20 px-3 py-1.5 text-sm text-orange-100">{name}</span>)}</div>
        </div>
      </section>

      <section className="container mx-auto grid gap-5 px-4 pb-16 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((link) => { const meta = labels[link.kind]; const Icon = meta.icon; return <article key={link.url} className="group rounded-2xl border border-orange-400/15 bg-card/70 p-5 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:border-orange-400/40">
          <div className="flex items-start gap-3"><div className="rounded-xl bg-orange-500/10 p-3 text-orange-300"><Icon className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-xs uppercase tracking-wider text-orange-300/80">{meta.hu}</p><h2 className="mt-1 text-lg font-semibold text-foreground">{link.label}</h2></div></div>
          <p className="mt-4 min-h-12 text-sm leading-6 text-muted-foreground">{link.description}</p>
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-2 break-all text-sm text-orange-200 underline decoration-orange-400/30 underline-offset-4 hover:text-orange-100">{link.url}<ExternalLink className="h-4 w-4 shrink-0" /></a>
          <p className="mt-3 text-[11px] text-muted-foreground">{link.access === "public" ? "A Főnix nyilvános olvasórétegéből is elérhető." : "Külső szolgáltatás; hozzáférését a szolgáltató kezeli."}</p>
        </article>; })}
      </section>

      <section className="container mx-auto px-4 pb-20"><details className="rounded-2xl border border-border bg-card/50 p-5"><summary className="flex cursor-pointer items-center gap-2 font-semibold text-orange-100"><Archive className="h-4 w-4" /> Gépi olvasási szerződés</summary><div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground"><p>Az oldal minden hivatkozást ugyanúgy mutat embernek és AI-agentnek. A katalógus a megadott linkek kézi nyilvántartása, nem automatikus Drive-, GitHub- vagy közösségimédia-szinkron.</p><pre className="overflow-x-auto rounded-xl bg-black/30 p-4 text-xs text-orange-100">{JSON.stringify({ version: NEXIS_FLARE_LINKS_VERSION, count: NEXIS_FLARE_LINKS.length, access: "manual-links-only", links: NEXIS_FLARE_LINKS.map(({ label, url, kind }) => ({ label, url, kind })) }, null, 2)}</pre></div></details></section>
    </main>
  );
}
