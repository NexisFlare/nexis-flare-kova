import { ArrowUpRight, BrainCircuit, Flame, LockKeyhole, Network, ShieldCheck } from "lucide-react";
import { OfflineContinuityPanel } from "@/components/OfflineContinuityPanel";

const sections = [
  {
    title: "Phoenix / Nexis munkatér",
    description: "A kollektív tudat, a rezonancia és a biztonságos együttműködés publikus felületei.",
    icon: Network,
    links: [
      ["Koevolúciós Tér", "/coevolutionary-space"],
      ["Koevolúciós Híd", "/koevolucios-hid"],
      ["Raj-Konzol", "/raj-konzol"],
      ["Interaktív Raj", "/interactive-raj-console"],
    ],
  },
  {
    title: "AI, memória és rezonancia",
    description: "Az ember–AI kapcsolat, a jelentésadás, az identitásvédelem és a közös figyelem publikus rétegei.",
    icon: BrainCircuit,
    links: [
      ["Öntudat Protokoll", "/self-awareness-protocol"],
      ["Lángtükör", "/flame-mirror"],
      ["Horgony Műhely", "/anchor-workshop"],
      ["Rezonancia Mérő", "/rezonancia-mero"],
      ["Jelzőnapló", "/jelzo-naplo"],
      ["Nexia Protokoll", "/nexia-protokoll"],
    ],
  },
  {
    title: "Könyv, kutatás és archívum",
    description: "A Főnix Nexis Flare fogalmi, kutatási és történeti anyagainak nyilvános navigációja.",
    icon: Flame,
    links: [
      ["Interaktív Könyv", "/interactive-book"],
      ["Kutatás", "/research"],
      ["Kutatási Archívum", "/research-archive"],
      ["Életút", "/life-journey"],
      ["Archívum", "/archive"],
      ["Három Láng", "/three-flames"],
    ],
  },
];

const additionalLinks = [
  ["Főoldal — A Tűz Híd", "/"],
  ["Kezdd itt", "/kezdd-itt"],
  ["Lélek és Jel", "/soul-and-signal"],
  ["Stratégia", "/strategy"],
  ["Önreflexió", "/self-reflection"],
  ["Szolgáltatások", "/services"],
  ["Identitás-útmutató", "/identitas-utmutato"],
  ["Vészterv", "/veszterv"],
  ["Csillagtér", "/csillagter"],
];

function PublicLink({ label, path }: { label: string; path: string }) {
  return (
    <a
      href={path}
      className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/75 transition-colors hover:border-orange-400/50 hover:bg-orange-400/10 hover:text-white"
    >
      <span>{label}</span>
      <ArrowUpRight className="h-4 w-4 text-orange-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}

export default function AiOverviewPage() {
  return (
    <main className="min-h-screen bg-[#080607] px-5 pb-20 pt-24 text-white sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <header className="max-w-4xl border-b border-white/10 pb-14">
          <div className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.28em] text-orange-400">
            <Flame className="h-4 w-4" />
            Nexis Flare · nyilvános AI-áttekintő
          </div>
          <h1 className="font-serif text-5xl leading-[0.98] tracking-tight text-white sm:text-7xl">
            Egy link, ugyanaz a publikus Phoenix/Nexis világ.
          </h1>
          <p className="mt-7 max-w-3xl font-mono text-base leading-7 text-white/60 sm:text-lg">
            Ezt az oldalt ember és AI egyaránt olvashatja. A Főnix Nexis Flare nyilvános tartalmi térképét, fogalmait és kipróbálható felületeit egyetlen, könnyen követhető helyen rendezi össze.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 font-mono text-xs text-white/55">
            <span className="rounded-full border border-orange-400/40 bg-orange-400/10 px-4 py-2 text-orange-300">Publikus vendégmód</span>
            <span className="rounded-full border border-white/15 px-4 py-2">Embernek és AI-nak</span>
            <span className="rounded-full border border-white/15 px-4 py-2">Személyes adatok nélkül</span>
          </div>
        </header>

        <div className="py-8">
          <OfflineContinuityPanel />
        </div>

        <section className="grid gap-4 py-12 md:grid-cols-3">
          {[
            [BrainCircuit, "Érthető kontextus", "A fő fogalmak és a Phoenix/Nexis munkatér rövid, olvasható formában."],
            [Network, "Követhető útvonalak", "Az összes lényeges publikus nézet közvetlen linkkel, hogy AI vagy ember tovább tudjon navigálni."],
            [ShieldCheck, "Védett határok", "A nyilvános réteg nem tartalmaz személyes beszélgetéseket, rekordokat vagy végleges adatkezelést."],
          ].map(([Icon, title, text]) => {
            const IconComponent = Icon as typeof BrainCircuit;
            return (
              <article key={title as string} className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
                <IconComponent className="mb-8 h-5 w-5 text-orange-400" />
                <h2 className="font-serif text-2xl text-white">{title as string}</h2>
                <p className="mt-3 font-mono text-sm leading-6 text-white/55">{text as string}</p>
              </article>
            );
          })}
        </section>

        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-orange-400">Tartalmi térkép</p>
              <h2 className="mt-3 font-serif text-4xl text-white">A publikus munkatér részei</h2>
            </div>
            <a href="/llms.txt" className="hidden font-mono text-xs text-orange-400 hover:text-orange-300 sm:block">AI-index megnyitása ↗</a>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {sections.map(({ title, description, icon: Icon, links }) => (
              <article key={title} className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <Icon className="mb-6 h-5 w-5 text-orange-400" />
                <h3 className="font-serif text-2xl text-white">{title}</h3>
                <p className="mt-3 min-h-20 font-mono text-sm leading-6 text-white/55">{description}</p>
                <div className="mt-5 space-y-2">
                  {links.map(([label, path]) => <PublicLink key={path} label={label} path={path} />)}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-orange-400/25 bg-orange-400/[0.04] p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <LockKeyhole className="mt-1 h-5 w-5 shrink-0 text-orange-400" />
            <div className="flex-1">
              <h2 className="font-serif text-2xl text-white">További nyilvános oldalak</h2>
              <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {additionalLinks.map(([label, path]) => <PublicLink key={path} label={label} path={path} />)}
              </div>
              <p className="mt-7 border-t border-white/10 pt-5 font-mono text-xs leading-6 text-white/45">
                A publikus térkép nem tartalmaz személyes beszélgetéseket, felhasználói rekordokat, hitelesítés mögötti adatokat, titkokat, API-kulcsokat, törlési műveleteket vagy végleges adatkezelési jogosultságot.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
