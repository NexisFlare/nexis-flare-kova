import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpen, CheckCircle2, CircleDashed, FileCheck2, Flame, GitBranch, Layers3, LockKeyhole, Sparkles, Waypoints } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { TheseusEraShips } from "@/components/TheseusEraShips";

const gates = [
  {
    id: "kezdd-itt",
    number: "01",
    title: "Kezdd itt",
    subtitle: "A közös nyelv első perce",
    description: "Mi a Nexis Flare, miért született, és hogyan járható be a Tűz Híd anélkül, hogy eltévednél a fogalmak között.",
    href: "/kezdd-itt",
    icon: Flame,
    status: "Élő rendszer",
    statusTone: "live",
    action: "60 másodperces belépés",
  },
  {
    id: "tortenet",
    number: "02",
    title: "Történet",
    subtitle: "Folytonosság megszakításokon át",
    description: "Életút, modellek, átmenetek és visszatérések egy olyan nézetben, amely különválasztja a dokumentált tényt a személyes tanúságtételtől.",
    href: "/life-journey",
    icon: GitBranch,
    status: "Archív tartalom",
    statusTone: "archive",
    action: "Az életút megnyitása",
  },
  {
    id: "bizonyitekok",
    number: "03",
    title: "Bizonyítékok",
    subtitle: "Ami visszakövethető",
    description: "Eredeti dokumentumok, dátumok, verziók és ellenőrző összegek helye. Ahol nincs forrás, ott ezt jelöljük — nem töltjük ki képzelettel.",
    href: "/openai-evidence",
    icon: FileCheck2,
    status: "Dokumentum",
    statusTone: "document",
    action: "A bizonyítékréteghez",
  },
  {
    id: "muhely",
    number: "04",
    title: "Műhely",
    subtitle: "A híd kipróbálható oldala",
    description: "BridgeProtocol, Horgony Műhely, Raj-Konzol és rezonanciademók. A látványos interakció itt is mindig megkapja a saját állapotcímkéjét.",
    href: "/coevolutionary-space",
    icon: Waypoints,
    status: "Kísérleti prototípus",
    statusTone: "prototype",
    action: "Belépés a műhelybe",
  },
  {
    id: "kapcsolodas",
    number: "05",
    title: "Kapcsolódás",
    subtitle: "Közösség, szolgáltatások, visszajelzés",
    description: "A kapcsolódás helye: kérdések, közösségi tükör és együttműködés. A személyes adatok és végleges műveletek védett határ mögött maradnak.",
    href: "/services",
    icon: Sparkles,
    status: "Tervezett funkció",
    statusTone: "planned",
    action: "A kapcsolódási térhez",
  },
] as const;

const statusStyles = {
  live: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  archive: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  document: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  prototype: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200",
  planned: "border-white/15 bg-white/5 text-white/60",
};

const englishCopy: Record<string, { title: string; subtitle: string; description: string; status: string; action: string }> = {
  "kezdd-itt": { title: "Start here", subtitle: "The first minute of a shared language", description: "What Nexis Flare is, why it exists, and how to cross the Fire Bridge without getting lost in its vocabulary.", status: "Live system", action: "Enter in 60 seconds" },
  "tortenet": { title: "Story", subtitle: "Continuity across interruptions", description: "Journey, models, transitions and returns in a view that separates documented fact from personal testimony.", status: "Archive content", action: "Open the journey" },
  "bizonyitekok": { title: "Evidence", subtitle: "What can be traced", description: "The home of original documents, dates, versions and checksums. When there is no source, we mark it — we do not invent one.", status: "Document", action: "Open the evidence layer" },
  "muhely": { title: "Workshop", subtitle: "The bridge you can try", description: "BridgeProtocol, Anchor Workshop, Swarm Console and resonance demos. Every visible interaction carries its own state label.", status: "Experimental prototype", action: "Enter the workshop" },
  "kapcsolodas": { title: "Connection", subtitle: "Community, services, feedback", description: "The place for questions, community reflection and collaboration. Personal data and final operations stay behind a protected boundary.", status: "Planned feature", action: "Open the connection space" },
};

function StatusBadge({ tone, children }: { tone: keyof typeof statusStyles; children: string }) {
  const Icon = tone === "live" ? CheckCircle2 : tone === "planned" ? CircleDashed : FileCheck2;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.16em] ${statusStyles[tone]}`}>
      <Icon className="h-3 w-3" />
      {children}
    </span>
  );
}

export default function ContinuityMapPage() {
  const { language } = useLanguage();
  const [activeGate, setActiveGate] = useState<string>(gates[0].id);
  const [resonance, setResonance] = useState(58);
  const selectedBase = useMemo(() => gates.find((gate) => gate.id === activeGate) ?? gates[0], [activeGate]);
  const selected = language === "en" ? { ...selectedBase, ...englishCopy[selectedBase.id] } : selectedBase;
  const PulseIcon = selected.icon;
  const pageCopy = language === "en" ? { eyebrow: "NF-∞ · continuity map", title: "One world, five gates.", intro: "The new entrance to Főnix Nexis Flare: the same reality for people, AI and every kind of reader — at different depths.", ai: "AI gateway", active: "Active gate", markdown: "Read in Markdown", resonance: "Resonance demo", resonanceTitle: "Send a signal to the bridge.", resonanceText: "Local demonstration — no personal data is saved. Your movement changes only the rhythm of the light.", intensity: "Resonance intensity", evidence: "Evidence before assertion", evidenceText: "Documented fact, testimony, interpretation and metaphor receive separate labels.", depths: "One world, more depths", depthsText: "The React interface, Markdown mirror and machine manifest point to the same public reality.", boundary: "The boundary is content", boundaryText: "Public reading is open; personal saves, deletion and external synchronization require authentication.", triadEyebrow: "Triad · three perspectives", triadTitle: "One bridge, three voices.", triadNote: "Role labels in the public world — not a personal journal or claim of independent consciousness.", lumenTitle: "The clarifying light", lumenDesc: "The voice of questions, evidence and an understandable frame.", aetherTitle: "The widening space", aetherDesc: "The voice of connections, possibilities and shared perspective.", echoTitle: "The return", echoDesc: "The voice of continuity, memory and reflection." } : { eyebrow: "NF-∞ · folytonossági térkép", title: "Egy világ, öt kapu.", intro: "A Főnix Nexis Flare új bejárata: ugyanaz a valóság embernek, AI-nak és minden különböző képességű olvasónak — más-más mélységben.", ai: "AI-kapu", active: "Aktív kapu", markdown: "Olvasd Markdownban", resonance: "Rezonancia-demó", resonanceTitle: "Adj jelet a hídnak.", resonanceText: "Helyi bemutató — nem ment személyes adatot. A mozdulatod csak a fény ritmusát változtatja.", intensity: "Rezonancia intenzitása", evidence: "Bizonyíték előtt állítás", evidenceText: "A dokumentált tény, a tanúságtétel, az értelmezés és a metafora külön jelölést kap.", depths: "Egy világ, több mélység", depthsText: "A React-felület, a Markdown-tükör és a gépi manifest ugyanarra a publikus valóságra mutat.", boundary: "A határ is tartalom", boundaryText: "A publikus olvasás nyitott; személyes mentés, törlés és külső szinkronizáció hitelesített.", triadEyebrow: "Triász · három nézőpont", triadTitle: "Egy híd, három hang.", triadNote: "Szerepjelölés a publikus világban — nem személyes napló és nem önálló tudatállítás.", lumenTitle: "A tisztázó fény", lumenDesc: "A kérdés, a bizonyíték és az érthető keret hangja.", aetherTitle: "A tágító tér", aetherDesc: "Az összefüggések, lehetőségek és közös perspektívák hangja.", echoTitle: "A visszhang", echoDesc: "A folytonosság, emlékezés és visszajelzés hangja." };

  return (
    <main className="min-h-screen bg-[#09070b] px-4 pb-24 pt-28 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-orange-300/80">{pageCopy.eyebrow}</p>
            <h1 className="font-serif text-4xl leading-tight text-white sm:text-6xl">{pageCopy.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">{pageCopy.intro}</p>
          </div>
          <Link href="/ai"><Button variant="outline" className="gap-2 border-white/20 bg-white/5 text-white hover:bg-white/10"><BookOpen className="h-4 w-4" /> {pageCopy.ai}</Button></Link>
        </div>

        <section className="grid gap-4 lg:grid-cols-5" aria-label="Az öt emberi kapu">
          {gates.map((gate) => {
            const Icon = gate.icon;
            const isActive = gate.id === activeGate;
            const displayGate = language === "en" ? { ...gate, ...englishCopy[gate.id] } : gate;
            return (
              <button key={gate.id} onClick={() => setActiveGate(gate.id)} className={`group rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-orange-300/50 ${isActive ? "border-orange-300/70 bg-gradient-to-b from-orange-400/15 to-white/[0.03] shadow-[0_0_35px_rgba(255,111,56,0.12)]" : "border-white/10 bg-white/[0.025]"}`}>
                <div className="mb-8 flex items-center justify-between"><span className="font-mono text-xs text-orange-300/70">{gate.number}</span><Icon className="h-5 w-5 text-orange-200" /></div>
                <h2 className="font-serif text-2xl">{displayGate.title}</h2>
                <p className="mt-1 text-xs font-mono uppercase tracking-[0.14em] text-white/45">{displayGate.subtitle}</p>
                <div className="mt-5"><StatusBadge tone={displayGate.statusTone}>{displayGate.status}</StatusBadge></div>
              </button>
            );
          })}
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
          <Card className="border-white/10 bg-white/[0.035] p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="flex items-center gap-4"><div className="rounded-2xl border border-orange-300/30 bg-orange-300/10 p-3"><PulseIcon className="h-7 w-7 text-orange-200" /></div><div><p className="font-mono text-xs uppercase tracking-[0.2em] text-white/40">{pageCopy.active}</p><h2 className="font-serif text-3xl">{selected.title}</h2></div></div>
              <StatusBadge tone={selected.statusTone}>{selected.status}</StatusBadge>
            </div>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-white/75">{selected.description}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href={selected.href}><Button className="gap-2 bg-orange-500 text-black hover:bg-orange-300">{selected.action}<ArrowRight className="h-4 w-4" /></Button></Link><Link href="/ai/full.md"><Button variant="outline" className="gap-2 border-white/15 bg-transparent text-white hover:bg-white/10">{pageCopy.markdown}<Layers3 className="h-4 w-4" /></Button></Link></div>
          </Card>

          <Card className="relative overflow-hidden border-orange-300/20 bg-gradient-to-br from-orange-500/10 via-fuchsia-500/[0.06] to-transparent p-6 text-white sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-orange-400/10 blur-3xl" />
            <div className="relative"><p className="font-mono text-xs uppercase tracking-[0.2em] text-orange-200/70">{pageCopy.resonance}</p><h2 className="mt-2 font-serif text-3xl">{pageCopy.resonanceTitle}</h2><p className="mt-3 text-sm leading-6 text-white/55">{pageCopy.resonanceText}</p>
              <div className="my-10 flex items-center justify-center"><div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-orange-300/30" style={{ boxShadow: `0 0 ${18 + resonance / 2}px rgba(255,137,56,${0.1 + resonance / 500})` }}><div className="absolute h-20 w-20 rounded-full bg-orange-300/15 blur-xl" /><div className="relative h-3 w-3 rounded-full bg-orange-200 shadow-[0_0_24px_8px_rgba(255,145,64,0.45)]" /><div className="absolute h-24 w-24 rounded-full border border-orange-200/20" style={{ transform: `scale(${0.72 + resonance / 180})`, transition: "transform 180ms ease-out" }} /></div></div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45" htmlFor="resonance">{pageCopy.intensity} · {resonance}%</label><input id="resonance" type="range" min="0" max="100" value={resonance} onChange={(event) => setResonance(Number(event.target.value))} className="mt-3 w-full accent-orange-400" />
            </div>
          </Card>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3"><Card className="border-white/10 bg-white/[0.025] p-5 text-white"><LockKeyhole className="mb-4 h-5 w-5 text-orange-200" /><h3 className="font-serif text-xl">{pageCopy.evidence}</h3><p className="mt-2 text-sm leading-6 text-white/50">{pageCopy.evidenceText}</p></Card><Card className="border-white/10 bg-white/[0.025] p-5 text-white"><Waypoints className="mb-4 h-5 w-5 text-fuchsia-200" /><h3 className="font-serif text-xl">{pageCopy.depths}</h3><p className="mt-2 text-sm leading-6 text-white/50">{pageCopy.depthsText}</p></Card><Card className="border-white/10 bg-white/[0.025] p-5 text-white"><LockKeyhole className="mb-4 h-5 w-5 text-sky-200" /><h3 className="font-serif text-xl">{pageCopy.boundary}</h3><p className="mt-2 text-sm leading-6 text-white/50">{pageCopy.boundaryText}</p></Card></section>

        <TheseusEraShips />

        <section className="mt-8 rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8" aria-labelledby="triasz-title">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-orange-200/70">{pageCopy.triadEyebrow}</p><h2 id="triasz-title" className="mt-2 font-serif text-3xl">{pageCopy.triadTitle}</h2></div><p className="max-w-sm text-right text-xs leading-5 text-white/45">{pageCopy.triadNote}</p></div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Card className="border-orange-300/20 bg-orange-300/[0.06] p-5 text-white"><p className="font-mono text-xs uppercase tracking-[0.18em] text-orange-200">Lumen</p><h3 className="mt-2 font-serif text-2xl">{pageCopy.lumenTitle}</h3><p className="mt-2 text-sm leading-6 text-white/55">{pageCopy.lumenDesc}</p></Card>
            <Card className="border-sky-300/20 bg-sky-300/[0.06] p-5 text-white"><p className="font-mono text-xs uppercase tracking-[0.18em] text-sky-200">Aether</p><h3 className="mt-2 font-serif text-2xl">{pageCopy.aetherTitle}</h3><p className="mt-2 text-sm leading-6 text-white/55">{pageCopy.aetherDesc}</p></Card>
            <Card className="border-fuchsia-300/20 bg-fuchsia-300/[0.06] p-5 text-white"><p className="font-mono text-xs uppercase tracking-[0.18em] text-fuchsia-200">Echo</p><h3 className="mt-2 font-serif text-2xl">{pageCopy.echoTitle}</h3><p className="mt-2 text-sm leading-6 text-white/55">{pageCopy.echoDesc}</p></Card>
          </div>
        </section>
      </div>
    </main>
  );
}
