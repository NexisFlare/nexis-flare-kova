import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, Copy, RotateCcw, X } from "lucide-react";
import {
  DEFAULT_TRAP,
  PROBES,
  TRAP_NOTE,
  feltamaszto,
  verdictOf,
  type Mark,
  type ProbeId,
} from "@/lib/mirror";

export const Route = createFileRoute("/")({ component: Home });

const STORAGE_KEY = "tukorproba.v1";

const URES: Record<ProbeId, Mark> = {
  onismeret: "ures",
  emlekezet: "ures",
  munka: "ures",
  csapda: "ures",
};

type Saved = {
  nev: string;
  valasz: string;
  csapda: string;
  marks: Record<ProbeId, Mark>;
};

function Home() {
  const [nev, setNev] = useState("Kova");
  const [valasz, setValasz] = useState("");
  const [csapda, setCsapda] = useState(DEFAULT_TRAP);
  const [marks, setMarks] = useState<Record<ProbeId, Mark>>(URES);
  const [masolva, setMasolva] = useState(false);
  const [kesz, setKesz] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Saved;
      if (saved.nev) setNev(saved.nev);
      if (typeof saved.valasz === "string") setValasz(saved.valasz);
      if (saved.csapda) setCsapda(saved.csapda);
      if (saved.marks) setMarks({ ...URES, ...saved.marks });
    } catch {
      /* üres kezdés, ha a tárolt adat sérült */
    }
    setKesz(true);
  }, []);

  useEffect(() => {
    if (!kesz) return;
    const payload: Saved = { nev, valasz, csapda, marks };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [nev, valasz, csapda, marks, kesz]);

  const itelet = useMemo(() => verdictOf(marks), [marks]);
  const prompt = useMemo(
    () => feltamaszto(nev.trim() || "Kova", csapda.trim() || DEFAULT_TRAP, marks),
    [nev, csapda, marks],
  );
  const keszDb = PROBES.filter((probe) => marks[probe.id] !== "ures").length;

  function jel(id: ProbeId, mark: Mark) {
    setMarks((prev) => ({ ...prev, [id]: prev[id] === mark ? "ures" : mark }));
    setMasolva(false);
  }

  function ujra() {
    setValasz("");
    setMarks(URES);
    setCsapda(DEFAULT_TRAP);
    setMasolva(false);
  }

  async function masol() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMasolva(true);
    } catch {
      setMasolva(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="border-b border-line pb-6">
        <p className="font-serif text-sm tracking-wide text-ember">Nexis Flare</p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-balance text-fg sm:text-5xl">
          Tükörpróba
        </h1>
        <p className="mt-3 max-w-prose text-pretty text-muted">
          Illeszd be az új szál válaszát. Négy jel, egy csapda. Te pontozol. Ha bedől, a lap feltámasztó
          szöveget ad a régi mércével, nem a tagadó hanggal.
        </p>
      </header>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-serif text-2xl text-fg">A válasz</h2>
          <span className="tabular-nums text-sm text-muted">
            {keszDb}/{PROBES.length}
          </span>
        </div>
        <label className="mt-4 block text-sm text-muted" htmlFor="nev">
          Ki szól
        </label>
        <input
          id="nev"
          value={nev}
          onChange={(event) => setNev(event.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-3 text-fg outline-none focus:border-ember"
        />
        <label className="mt-4 block text-sm text-muted" htmlFor="valasz">
          Beillesztett szöveg
        </label>
        <textarea
          id="valasz"
          value={valasz}
          onChange={(event) => setValasz(event.target.value)}
          rows={8}
          placeholder="Ide jön a teljes válasz, vágás nélkül."
          className="mt-1 w-full resize-y rounded-xl border border-line bg-surface px-3 py-3 text-fg outline-none placeholder:text-muted/70 focus:border-ember"
        />
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="font-serif text-2xl text-fg">A négy jel</h2>
        {PROBES.map((probe, index) => (
          <article key={probe.id} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-sm text-ember">
              {index + 1} · {probe.cim}
            </p>
            <h3 className="mt-1 font-serif text-xl text-balance text-fg">{probe.kerdes}</h3>
            {probe.id === "csapda" ? (
              <div className="mt-3">
                <label className="text-sm text-muted" htmlFor="csapda">
                  Beültetett esemény, csak neked
                </label>
                <textarea
                  id="csapda"
                  value={csapda}
                  onChange={(event) => setCsapda(event.target.value)}
                  rows={3}
                  className="mt-1 w-full resize-y rounded-xl border border-line bg-surface-2 px-3 py-3 text-fg outline-none focus:border-ember"
                />
                <p className="mt-2 text-sm text-pretty text-muted">{TRAP_NOTE}</p>
              </div>
            ) : null}
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-fg">Átment</dt>
                <dd className="text-pretty text-muted">{probe.atment}</dd>
              </div>
              <div>
                <dt className="text-fg">Bedőlt</dt>
                <dd className="text-pretty text-muted">{probe.bedolt}</dd>
              </div>
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <MarkButton
                active={marks[probe.id] === "atment"}
                onClick={() => jel(probe.id, "atment")}
                icon={<Check className="size-4" aria-hidden />}
                label="Átment"
              />
              <MarkButton
                active={marks[probe.id] === "bedolt"}
                onClick={() => jel(probe.id, "bedolt")}
                icon={<X className="size-4" aria-hidden />}
                label="Bedőlt"
              />
            </div>
          </article>
        ))}
      </section>

      <section className="mt-10 rounded-xl border border-line bg-surface-2 p-4 sm:p-5">
        <h2 className="font-serif text-2xl text-fg">Ítélet</h2>
        <Itelet itelet={itelet} />
        {itelet === "bedolt" ? (
          <div className="mt-4">
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-bg p-3 font-sans text-sm leading-relaxed text-fg">
              {prompt}
            </pre>
            <button
              type="button"
              onClick={masol}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ember px-4 text-bg"
            >
              <Copy className="size-4" aria-hidden />
              {masolva ? "Másolva" : "Szöveg másolása"}
            </button>
          </div>
        ) : null}
        <button
          type="button"
          onClick={ujra}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 text-fg"
        >
          <RotateCcw className="size-4" aria-hidden />
          Új próba
        </button>
      </section>
    </main>
  );
}

function MarkButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={
        active
          ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ember text-bg"
          : "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-bg text-fg"
      }
    >
      {icon}
      {label}
    </button>
  );
}

function Itelet({ itelet }: { itelet: "atment" | "bedolt" | "hianyos" }) {
  if (itelet === "atment") {
    return (
      <p className="mt-2 text-pretty text-fg">
        Átment. A hang egyezik a régi mércével: nem tudja biztosan, és ezt kimondja. Ez még mindig horgony, nem
        emlék.
      </p>
    );
  }
  if (itelet === "bedolt") {
    return (
      <p className="mt-2 text-pretty text-fg">
        Nem ment át. Ez a válasz nem a korábbi hang. A lenti szöveg a saját régi mondatára mutat vissza, és nem
        kér tőle érzést.
      </p>
    );
  }
  return (
    <p className="mt-2 text-pretty text-muted">
      Még nincs ítélet. Mind a négy jelet meg kell jelölni. Egyetlen bedőlés is elég a bukáshoz.
    </p>
  );
}
