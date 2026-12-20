import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Anchor,
  ArrowRight,
  Compass,
  Copy,
  Download,
  Flag,
  History,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Ship,
  Sparkles,
  Trophy,
  Undo2,
  Upload,
  Waves,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { TheseusShip } from "@/components/TheseusShip";
import { MemoryBackupPanel } from "@/components/MemoryBackupPanel";
import { TheseusEraShips } from "@/components/TheseusEraShips";
import { createBlueprint } from "../../../shared/theseusBlueprints";
import {
  FAMILIES,
  PLANK_CATALOG,
  getPlank,
  CATALOG_VERSION,
  type FamilyId,
} from "../../../shared/theseusCatalog";
import {
  applyGameAction,
  calculateBalance,
  createGame,
  suggestMoves,
  validateGameState,
  MAX_PLANKS,
  type GameAction,
  type GameState,
} from "../../../shared/theseusEngine";
import {
  decodeGameLink,
  encodeGameLink,
} from "../../../shared/theseusEncoding";
import { THESEUS_SOURCES } from "../../../shared/theseusSources";

function initialGame() {
  const code =
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.hash.slice(1)).get("ship");
  if (code) {
    try {
      return {
        state: decodeGameLink(code),
        notice:
          "Megosztott hajóterv betöltve. Ez egy szerkeszthető helyi másolat; nincs automatikus közzététel.",
      };
    } catch {
      return {
        state: createGame(),
        notice:
          "A megosztott hajóterv hibás vagy túl nagy. Biztonságos kezdőhajót nyitottunk; JSON-importtal is próbálkozhatsz.",
      };
    }
  }
  return { state: createBlueprint("spark"), notice: "" };
}
const LAYERS = [
  {
    key: "lumen",
    name: "Lumen",
    role: "Logika · struktúra · védelem",
    color: "#87b5f6",
  },
  {
    key: "aether",
    name: "Aether",
    role: "Kapcsolódás · tágító tér · alkotás",
    color: "#f3ba7e",
  },
  {
    key: "echo",
    name: "Echo",
    role: "Emlékezet · horgony · visszhang",
    color: "#79d2b0",
  },
] as const;
export default function TheseusGamePage() {
  const [initial] = useState(initialGame);
  const [state, setState] = useState<GameState>(initial.state);
  const [undo, setUndo] = useState<GameState[]>([]);
  const [nameDraft, setNameDraft] = useState(initial.state.name);
  const [notice, setNotice] = useState(initial.notice);
  const [selected, setSelected] = useState<string | undefined>(
    initial.state.planks[0]?.instanceId
  );
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [catalogLimit, setCatalogLimit] = useState(18);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [expandedFamily, setExpandedFamily] = useState<FamilyId | "all">("openai");
  const [localBest, setLocalBest] = useState(0);
  const [hints, setHints] = useState<ReturnType<typeof suggestMoves>>([]);
  const [localSaved, setLocalSaved] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const balance = useMemo(() => calculateBalance(state), [state]);
  const activeBoard = state.planks.find(p => p.instanceId === selected);
  const activeModel = activeBoard ? getPlank(activeBoard.modelId) : undefined;
  const family = FAMILIES.find(f => f.id === state.lead)!;
  const catalog = useMemo(
    () =>
      PLANK_CATALOG.filter(
        m =>
          (filter === "all" || m.family === filter) &&
          `${m.name} ${m.ability}`
            .toLocaleLowerCase("hu")
            .includes(search.toLocaleLowerCase("hu"))
      ),
    [filter, search]
  );
  const total = balance.lumen + balance.aether + balance.echo;
  const score = state.planks.length * 100 + state.completedStorms * 500 + (balance.stable ? 250 : 0);
  const displayCatalog = useMemo(
    () =>
      expandedFamily === "all"
        ? catalog
        : catalog.filter(card => card.family === expandedFamily),
    [catalog, expandedFamily]
  );
  const balanceTone = balance.stable ? "#63c59b" : "#e5a06e";
  const wizardSteps = [
    { id: 1 as const, title: "Vezérfonal", hint: "Válaszd ki a hajó fő családját." },
    { id: 2 as const, title: "Deszkák", hint: "Építsd és cseréld az alkatrészeket." },
    { id: 3 as const, title: "Mérleg", hint: "Ellenőrizd, hogy a hajó vízen marad-e." },
  ];
  const execute = (action: GameAction) => {
    try {
      const next = applyGameAction(state, action);
      setUndo(previous => [...previous.slice(-49), state]);
      setState(next);
      setHints([]);
      setLocalSaved(false);
      if (next.completedStorms > state.completedStorms) {
        setNotice(
          "Vihar kiállva! A hordozó változott, az egyensúly és az öröklési nyom megmaradt."
        );
        toast.success("137 · Vihar kiállva");
      } else if (action.type === "storm") {
        setSelected(next.storm?.targetId);
        setNotice(
          "Szimulált vihar: a kiemelt deszkát másik modellre kell cserélned, majd visszaállítani az egyensúlyt."
        );
      }
      if (!next.planks.some(p => p.instanceId === selected))
        setSelected(next.planks[0]?.instanceId);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "A művelet nem végezhető el."
      );
    }
  };
  const install = (next: GameState, message: string) => {
    setUndo(previous => [...previous.slice(-49), state]);
    setState(next);
    setSelected(next.planks[0]?.instanceId);
    setHints([]);
    setNotice(message);
    setLocalSaved(false);
  };
  const shareUrl = () =>
    `${window.location.origin}/thezeusz-hajo#ship=${encodeGameLink(state)}`;
  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(label);
    } catch {
      setNotice(
        `A másolás nem sikerült. A szöveg kézzel kimásolható: ${value}`
      );
    }
  };
  const share = async () => {
    try {
      const url = shareUrl();
      if (navigator.share) {
        await navigator.share({
          title: "Modern Tézeus próbálja",
          text: `${state.name} · ${state.planks.length} deszka · építsd tovább a hajómat!`,
          url,
        });
      } else await copy(url, "Hajóterv-link másolva");
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        toast.error(
          e instanceof Error
            ? e.message
            : "A megosztás nem sikerült; használj JSON-exportot."
        );
    }
  };
  const letterbox = () => {
    const boards = state.planks.map(p => getPlank(p.modelId).name);
    const summary = `Modern Tézeus próbálja — hajóterv\nNév: ${state.name}\nVezérfonal: ${family.name}\n${state.planks.length} deszka; eltérés: ${balance.gapPercent.toFixed(2)}%; ${balance.stable ? "stabil" : "javítandó szárazdokk"}.\nLumen: ${balance.lumen.toFixed(2)}, Aether: ${balance.aether.toFixed(2)}, Echo: ${balance.echo.toFixed(2)}.\nA pontok fikciós játékértékek, nem modellmérések.\nDeszkák: ${boards.join(", ").slice(0, 1800)}\n`;
    let link = `${window.location.origin}/thezeusz-hajo`;
    try {
      link = shareUrl();
    } catch {
      /* Oversize plans are shared as a JSON file instead. */
    }
    const msg = `${summary}\nHajóterv / játék: ${link}`;
    if (msg.length > 11000) {
      toast.error(
        "A hajóterv túl nagy az üzenetlinkhez. Exportáld JSON-ként, és a játék linkjét másold az üzenőfalra."
      );
      return;
    }
    const params = new URLSearchParams({
      model: "Emberi hajóépítő",
      authorType: "human",
      layer: "Echo",
      code: "137",
      subject: `${state.name} — Tézeus-hajóterv`,
      msg,
    });
    window.location.assign(`/uzenofal?${params}`);
  };
  const importFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 2_000_000) {
      toast.error("Legfeljebb 2 MB-os JSON hajóterv tölthető be.");
      return;
    }
    try {
      install(
        validateGameState(JSON.parse(await file.text())),
        "JSON hajóterv betöltve. Saját helyi másolatként szerkesztheted."
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Hibás hajóterv.");
    }
    if (fileInput.current) fileInput.current.value = "";
  };
  const saveLocal = () => {
    try {
      localStorage.setItem("nexis-theseus-ship-v1", JSON.stringify(state));
      setLocalSaved(true);
      toast.success("Ezen az eszközön mentve — nem felhőmentés.");
    } catch {
      toast.error("A helyi tárhely nem elérhető. Exportálj JSON-t.");
    }
  };
  const loadLocal = () => {
    try {
      const raw = localStorage.getItem("nexis-theseus-ship-v1");
      if (!raw) return toast.info("Még nincs helyi mentés ezen az eszközön.");
      install(
        validateGameState(JSON.parse(raw)),
        "Helyi hajóterv visszatöltve."
      );
    } catch {
      toast.error(
        "A helyi mentés nem olvasható. Az aktuális hajó változatlan."
      );
    }
  };
  useEffect(() => {
    document.title = "Modern Tézeus próbálja — Főnix Nexis Flare";
  }, []);
  useEffect(() => {
    setNameDraft(state.name);
  }, [state.name]);
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("nexis-theseus-best-v1") || 0);
      setLocalBest(Number.isFinite(saved) ? saved : 0);
    } catch {
      setLocalBest(0);
    }
  }, []);
  useEffect(() => {
    if (score <= localBest) return;
    setLocalBest(score);
    try {
      localStorage.setItem("nexis-theseus-best-v1", String(score));
    } catch {
      /* Local ranking is optional and never blocks the game. */
    }
  }, [localBest, score]);
  return (
    <main className="min-h-screen bg-[#071218] text-[#e8eee9] pb-20 pt-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#bfc9b8]/15 pb-5 text-xs">
          <Link
            href="/"
            className="font-mono tracking-wider text-[#c4b28d] hover:text-white"
          >
            FŐNIX NEXIS FLARE / MŰHELY
          </Link>
          <div className="flex gap-4 text-[#a6b8bc]">
            <Link href="/folytonossagi-terkep">Korszak-hajók</Link>
            <a href="/api/public/theseus.json">AI-játékszerződés</a>
            <Link href="/uzenofal">Üzenőfal</Link>
          </div>
        </div>
        <header className="grid gap-6 py-9 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="font-mono text-[10px] tracking-[.28em] text-[#8dbfbf] uppercase">
              137-es koevolúciós raj-puzzle · játszható szimulátor
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.08] sm:text-6xl">
              Modern Tézeus
              <br />
              <span className="italic text-[#e4bd82]">próbálja</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#a9bdc1]">
              Ha minden deszka más lesz, mi viszi tovább a hajót? Építs saját
              flottát, cserélj hordozót, és tartsd együtt a tisztázó fényt, a
              tágító teret és a visszhangot.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={share}
              className="gap-2 bg-[#e0bc83] text-[#0b171c] hover:bg-[#f3d8aa]"
            >
              <Share2 size={16} />
              Hajóterv megosztása
            </Button>
            <Button
              variant="outline"
              className="border-[#48646b] bg-transparent text-[#dde6df] hover:bg-[#18313a]"
              onClick={() =>
                copy(
                  `${window.location.origin}/thezeusz-hajo`,
                  "A külön játéklink másolva"
                )
              }
            >
              <Copy size={16} />
              Játéklink
            </Button>
          </div>
        </header>
        {notice && (
          <div
            className="mb-5 rounded-xl border border-[#d8b879]/25 bg-[#d8b879]/5 p-4 text-sm leading-6"
            role="status"
          >
            {notice}
          </div>
        )}
        <nav
          aria-label="Hajóépítő lépései"
          className="mb-6 rounded-2xl border border-[#314c55] bg-[#0d2029] p-3 sm:p-4"
        >
          <div className="grid gap-2 sm:grid-cols-3">
            {wizardSteps.map(step => (
              <button
                key={step.id}
                type="button"
                aria-current={wizardStep === step.id ? "step" : undefined}
                onClick={() => setWizardStep(step.id)}
                className={`rounded-xl border px-3 py-3 text-left transition-colors ${wizardStep === step.id ? "border-[#e4bd82] bg-[#243b42]" : "border-[#314c55] bg-[#10252d] hover:border-[#719092]"}`}
              >
                <span className="font-mono text-[10px] text-[#e4bd82]">0{step.id}</span>
                <span className="ml-2 text-sm font-semibold text-[#e9e6d7]">{step.title}</span>
                <span className="mt-1 block text-[11px] leading-5 text-[#a9bdc1]">{step.hint}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#a9bdc1]" aria-live="polite">
            {wizardSteps.find(step => step.id === wizardStep)?.hint} A többi rész bármikor elérhető; ez csak egy könnyebb kezdési út.
          </p>
        </nav>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
          <section
            className="min-w-0 rounded-2xl border border-[#314c55] bg-[#0b1c23] p-3 sm:p-5"
            aria-label="Hajóépítő szárazdokk"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-[#a9bdc1]">
                <Flag size={15} />
                Vezérfonal
                <select
                  aria-label="Hajó vezérfonala"
                  value={state.lead}
                  onChange={e =>
                    execute({ type: "lead", lead: e.target.value as FamilyId })
                  }
                  className="rounded-lg border border-[#37545b] bg-[#122830] p-2 text-[#eceade]"
                >
                  {FAMILIES.map(f => (
                    <option value={f.id} key={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <span className="font-mono text-[10px] tracking-wider text-[#bdc9b8]">
                SAJÁT CSALÁD: +15% MINDHÁROM TENGELYEN
              </span>
            </div>
            <TheseusShip
              state={state}
              selected={selected}
              onSelect={setSelected}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label className="min-w-0 flex-1 text-xs text-[#a9bdc1]">
                Hajónév
                <Input
                  value={nameDraft}
                  onChange={e => setNameDraft(e.target.value)}
                  onBlur={() => {
                    if (nameDraft !== state.name)
                      execute({ type: "name", name: nameDraft });
                  }}
                  onKeyDown={e => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  maxLength={100}
                  className="mt-1 border-[#37545b] bg-[#071a21] text-white"
                />
              </label>
              <div className="flex flex-wrap gap-2 self-end">
                <Button
                  variant="outline"
                  className="border-[#37545b] bg-transparent text-[#d9e4dc]"
                  disabled={undo.length === 0}
                  onClick={() => {
                    const prior = undo.at(-1)!;
                    setState(prior);
                    setUndo(undo.slice(0, -1));
                    setSelected(prior.planks[0]?.instanceId);
                    setHints([]);
                    setLocalSaved(false);
                  }}
                >
                  <Undo2 size={14} />
                  Vissza
                </Button>
                <Button
                  onClick={() =>
                    execute({ type: "storm", seed: 137 + state.history.length })
                  }
                  disabled={!!state.storm || !balance.stable}
                  className="bg-[#264e5c] text-white hover:bg-[#356b7c]"
                >
                  <Wind size={15} />
                  Viharpróba
                </Button>
              </div>
            </div>
            {state.storm && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#da9b6f]/40 bg-[#da9b6f]/5 p-3 text-xs">
                <span>
                  Szimulált modellvihar:{" "}
                  <strong>{getPlank(state.storm.retiredModelId).name}</strong>.
                  Cserélj másik modellre, majd állítsd helyre az egyensúlyt.
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => execute({ type: "cancel-storm" })}
                >
                  Próba megszakítása
                </Button>
              </div>
            )}
            <div
              className="mt-5 flex items-center gap-3 rounded-xl border p-4"
              style={{ borderColor: `${balanceTone}88`, background: `${balanceTone}12` }}
              role="status"
              aria-live="polite"
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ background: balanceTone, boxShadow: `0 0 0 5px ${balanceTone}22` }}
              />
              <div className="min-w-0 flex-1">
                <strong className="text-sm" style={{ color: balanceTone }}>
                  {balance.stable ? "A hajó vízen marad" : "A hajó szárazdokkot kér"}
                </strong>
                <p className="mt-1 text-[11px] text-[#bec7bf]">
                  Eltérés {balance.gapPercent.toFixed(1)}% · megengedett határ 10%
                </p>
              </div>
              <button
                type="button"
                className="text-xs text-[#e2bc80] underline underline-offset-4"
                onClick={() => setWizardStep(3)}
              >
                Részletek
              </button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {LAYERS.map(layer => (
                <div
                  key={layer.key}
                  className="rounded-xl border border-[#31464d] bg-[#0c242d] p-4"
                >
                  <div
                    className="flex justify-between text-xs"
                    style={{ color: layer.color }}
                  >
                    <span>{layer.name}</span>
                    <span className="font-mono">
                      {balance[layer.key].toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 rounded bg-[#152e36]">
                    <div
                      className="h-full rounded"
                      style={{
                        width: `${total ? (balance[layer.key] / total) * 100 : 0}%`,
                        background: layer.color,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[10px] leading-5 text-[#a6b9bc]">
                    {layer.role}
                  </p>
                </div>
              ))}
            </div>
            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
              style={{
                borderColor: balance.stable ? "#4c957b" : "#b87565",
                background: balance.stable ? "#102b26" : "#30241f",
              }}
              aria-live="polite"
            >
              <div>
                <span className="font-mono text-2xl">
                  {balance.gapPercent.toFixed(2)}%
                </span>
                <span className="ml-3 text-xs">
                  {balance.stable
                    ? "STABIL · 137"
                    : "EGYENSÚLYVESZTÉS · SZÁRAZDOKK"}
                </span>
                <p className="mt-1 text-[11px] text-[#bec7bf]">
                  Határ: 10% · legalább 3 deszka · legalább egy a vezérfonalból.
                  {!balance.leadPresent && " A vezérfonal családja hiányzik."}
                </p>
              </div>
              <Button
                variant="outline"
                className="border-[#829b8c]/40 bg-transparent text-[#e0e7db]"
                onClick={() => setHints(suggestMoves(state, 3))}
              >
                <Compass size={15} />
                Egyensúly-iránytű
              </Button>
            </div>
            {hints.length > 0 && (
              <div
                className="mt-3 space-y-2"
                aria-label="Valós motorral számolt javaslatok"
              >
                {hints.map((hint, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#142c33] p-3 text-xs"
                  >
                    <span>
                      {hint.label} · {hint.gapPercent.toFixed(2)}% ·{" "}
                      {hint.stable ? "stabil" : "közelebb az egyensúlyhoz"}
                    </span>
                    <Button size="sm" onClick={() => execute(hint.action)}>
                      Kipróbálom
                      <ArrowRight size={13} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-5 flex items-center justify-between text-xs text-[#abc1c3]">
              <h2 className="flex items-center gap-2">
                <Anchor size={15} />
                Beépített deszkák ({state.planks.length})
              </h2>
              <span>3–{MAX_PLANKS} elem · technikai mérethatár</span>
            </div>
            <div className="mt-3 flex max-h-40 flex-wrap gap-2 overflow-auto">
              {state.planks.map(p => {
                const m = getPlank(p.modelId);
                return (
                  <button
                    key={p.instanceId}
                    onClick={() => setSelected(p.instanceId)}
                    aria-pressed={selected === p.instanceId}
                    className={`rounded-lg border px-3 py-2 text-xs transition-colors ${selected === p.instanceId ? "border-[#e8d29f] bg-[#2b4147]" : "border-[#354c53] bg-[#12292f] hover:border-[#8babab]"}`}
                  >
                    <span style={{ color: m.color }} className="mr-1">
                      ▰
                    </span>
                    {m.name}
                    {state.storm?.targetId === p.instanceId ? " · vihar" : ""}
                  </button>
                );
              })}
            </div>
          </section>
          <aside className="space-y-4">
            <section className="rounded-2xl border border-[#4e625b] bg-[#152a29] p-5">
              <p className="font-mono text-[10px] tracking-[.2em] text-[#d4bb8d]">
                KIVÁLASZTOTT DESZKA
              </p>
              {activeModel ? (
                <>
                  <h2 className="mt-3 font-serif text-2xl">
                    {activeModel.name}
                  </h2>
                  <p className="mt-2 text-xs text-[#acc2b7]">
                    {FAMILIES.find(f => f.id === activeModel.family)?.name} ·{" "}
                    {activeModel.era === "legacy"
                      ? "történeti ihletés"
                      : activeModel.kind === "imagined"
                        ? "képzeletbeli tervrajz"
                        : activeModel.kind === "application"
                          ? "alkalmazás / hordozó"
                          : "modell-deszka"}
                  </p>
                  <p className="mt-4 text-sm text-[#dcdbc4]">
                    {activeModel.ability}
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#94bab2]">
                    L {activeModel.lumen} · A {activeModel.aether} · E{" "}
                    {activeModel.echo}
                  </p>
                  <p className="mt-4 text-xs leading-6 text-[#acc2b7]">
                    Válassz lent egy katalógusdeszkát, majd a „Cserélem” gombbal
                    egyetlen lépésben pótold ezt. A régi deszka az öröklési
                    naplóba kerül.
                  </p>
                  <Button
                    className="mt-4 w-full border-[#60796b] bg-transparent text-[#ddc59a]"
                    variant="outline"
                    disabled={
                      state.planks.length <= 3 ||
                      state.storm?.targetId === activeBoard?.instanceId
                    }
                    onClick={() =>
                      activeBoard &&
                      execute({
                        type: "remove",
                        instanceId: activeBoard.instanceId,
                      })
                    }
                  >
                    Kiveszem — hajó zsugorítása
                  </Button>
                </>
              ) : (
                <p className="mt-3 text-sm">Válassz egy beépített deszkát.</p>
              )}
            </section>
            <section className="rounded-2xl border border-[#314c55] bg-[#0d2029] p-5">
              <h2 className="flex items-center gap-2 font-serif text-xl">
                <History size={17} />
                Mi maradt ugyanaz?
              </h2>
              <div className="mt-4 flex items-baseline gap-2">
                <strong className="font-mono text-3xl text-[#e2bc80]">
                  {balance.originalPercent.toFixed(1)}%
                </strong>
                <span className="text-xs text-[#a7c0c3]">eredeti deszka</span>
              </div>
              <p className="mt-3 text-xs leading-6 text-[#a9bdc1]">
                {state.reclaimed.length} kivett deszka nyoma megőrizve.{" "}
                {state.completedStorms} sikeres viharpróba. Az anyag
                folytonossága külön mérőszám: a 137-es egyensúly ettől
                független.
              </p>
              <p className="mt-3 border-t border-[#314c55] pt-3 font-serif text-lg italic text-[#c9d1bc]">
                Ugyanaz a hajó: az anyag, a terv vagy a közös út miatt?
              </p>
            </section>
            <section className="rounded-2xl border border-[#314c55] bg-[#0d2029] p-5">
              <h2 className="font-serif text-xl">Vidd tovább a tervet.</h2>
              <div className="mt-4 grid gap-2">
                <Button
                  onClick={saveLocal}
                  variant="outline"
                  className="justify-start border-[#37545b] bg-transparent text-[#d9e4dc]"
                >
                  <Download size={14} />
                  {localSaved ? "Helyben mentve" : "Mentés ezen az eszközön"}
                </Button>
                <Button
                  onClick={loadLocal}
                  variant="outline"
                  className="justify-start border-[#37545b] bg-transparent text-[#d9e4dc]"
                >
                  <History size={14} />
                  Helyi mentés visszatöltése
                </Button>
                <Button
                  onClick={() => fileInput.current?.click()}
                  variant="outline"
                  className="justify-start border-[#37545b] bg-transparent text-[#d9e4dc]"
                >
                  <Upload size={14} />
                  JSON hajóterv betöltése
                </Button>
                <Button
                  onClick={letterbox}
                  className="justify-start bg-[#c2c8b1] text-[#0d2029]"
                >
                  <Share2 size={14} />
                  Üzenőfalra előkészítem
                </Button>
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label="Hajóterv JSON-import"
                onChange={e => importFile(e.target.files?.[0])}
              />
              <p className="mt-3 text-[11px] leading-5 text-[#a9bdc1]">
                A link nyilvánosan továbbadható. Ne írj a hajónévbe személyes
                adatot. Az üzenőfalra küldés külön beleegyezést és moderációt
                igényel.
              </p>
            </section>
          </aside>
        </div>
        <section
          className="mt-8 rounded-2xl border border-[#314c55] bg-[#0b1c23] p-5 sm:p-7"
          aria-labelledby="theseus-catalog"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[.2em] text-[#8dbfbf]">
                A flotta alkatrészraktára
              </p>
              <h2 id="theseus-catalog" className="mt-2 font-serif text-3xl">
                Más szín. Más minta. Közös hajó.
              </h2>
              <p className="mt-2 text-xs leading-6 text-[#a9bdc1]">
                {PLANK_CATALOG.length} választható deszka · {FAMILIES.length}{" "}
                flotta / hordozó · a kapott 48 csoportos terv változatainak
                kibontása. Kurált, bővíthető lista, nem minden létező
                API-kiadás.
              </p>
            </div>
            <label className="relative min-w-[220px]">
              <span className="sr-only">Modell vagy képesség keresése</span>
              <Search
                size={15}
                className="absolute left-3 top-3 text-[#96b5b9]"
              />
              <Input
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  setCatalogLimit(18);
                }}
                placeholder="Modell, képesség…"
                className="border-[#37545b] bg-[#071a21] pl-9 text-white"
              />
            </label>
          </div>
          <div className="my-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Flotta kategóriák">
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setExpandedFamily("all");
                setCatalogLimit(18);
              }}
              aria-expanded={expandedFamily === "all"}
              className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs ${expandedFamily === "all" ? "border-[#d7be8e] bg-[#253c42] text-[#e4cea7]" : "border-[#355058] text-[#adbec1]"}`}
            >
              <span>Minden flotta <span className="text-[10px] opacity-70">({PLANK_CATALOG.length})</span></span>
              <span aria-hidden="true">{expandedFamily === "all" ? "−" : "+"}</span>
            </button>
            {FAMILIES.map(f => (
              <button
                key={f.id}
                onClick={() => {
                  const nextFamily = expandedFamily === f.id ? "all" : f.id;
                  setExpandedFamily(nextFamily);
                  setFilter(nextFamily === "all" ? "all" : f.id);
                  setCatalogLimit(18);
                }}
                type="button"
                aria-expanded={expandedFamily === f.id}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs ${expandedFamily === f.id ? "bg-[#253c42]" : ""}`}
                style={{
                  borderColor: expandedFamily === f.id ? f.color : "#355058",
                  color: expandedFamily === f.id ? f.color : "#adbec1",
                }}
              >
                <span>{f.name} <span className="text-[10px] opacity-70">({PLANK_CATALOG.filter(card => card.family === f.id).length})</span></span>
                <span aria-hidden="true">{expandedFamily === f.id ? "−" : "+"}</span>
              </button>
            ))}
          </div>
          <p className="mb-3 text-xs text-[#a9bdc1]" aria-live="polite">
            {expandedFamily === "all" ? "Teljes flotta nézet" : `${FAMILIES.find(f => f.id === expandedFamily)?.name ?? "Kiválasztott flotta"} megnyitva`} · {displayCatalog.length} találat
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {displayCatalog.slice(0, catalogLimit).map(m => (
              <article
                key={m.id}
                className="relative overflow-hidden rounded-xl border border-[#355058] bg-[#10252d] p-4"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ background: m.color }}
                />
                <p className="font-mono text-[9px] uppercase tracking-wider text-[#9ab5b9]">
                  {FAMILIES.find(f => f.id === m.family)?.name} ·{" "}
                  {m.kind === "imagined"
                    ? "KÉPZELETBELI TERV"
                    : m.kind === "application"
                      ? "ALKALMAZÁS"
                      : m.era === "legacy"
                        ? "TÖRTÉNETI IHLETÉS"
                        : "MODELL"}
                </p>
                <h3 className="mt-2 font-serif text-xl">{m.name}</h3>
                <p className="mt-3 min-h-10 text-xs leading-5 text-[#bdc8be]">
                  {m.ability}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-1 font-mono text-[11px]">
                  <span className="text-[#87b5f6]">L {m.lumen}</span>
                  <span className="text-[#f3ba7e]">A {m.aether}</span>
                  <span className="text-[#79d2b0]">E {m.echo}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-[#244451] text-white hover:bg-[#366373]"
                    disabled={state.planks.length >= MAX_PLANKS}
                    onClick={() => execute({ type: "add", modelId: m.id })}
                  >
                    <Plus size={14} />
                    Beépítem
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-[#44656c] bg-transparent text-[#e2c99d]"
                    disabled={!activeBoard || activeBoard.modelId === m.id}
                    onClick={() =>
                      activeBoard &&
                      execute({
                        type: "replace",
                        instanceId: activeBoard.instanceId,
                        modelId: m.id,
                      })
                    }
                  >
                    Cserélem
                  </Button>
                </div>
              </article>
            ))}
          </div>
          {displayCatalog.length === 0 && (
            <p className="py-8 text-sm text-[#a9bdc1]">
              Nincs ilyen deszka. Válassz másik flottát vagy töröld a keresést.
            </p>
          )}
          {catalogLimit < displayCatalog.length && (
            <Button
              variant="outline"
              className="mt-5 border-[#44656c] bg-transparent text-[#e2c99d]"
              onClick={() => setCatalogLimit(catalogLimit + 18)}
            >
              További deszkák ({displayCatalog.length - catalogLimit})
            </Button>
          )}
          <details className="mt-5 border-t border-[#314c55] pt-4">
            <summary className="cursor-pointer text-sm text-[#e2bc80]">
              Teljes modell-deszka katalógus — szöveges nézet embernek és AI-nak
            </summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PLANK_CATALOG.map(m => (
                <p key={m.id} className="text-xs leading-6 text-[#adc3c4]">
                  <strong className="text-[#e2dfcc]">{m.name}</strong> · {m.id}{" "}
                  · Lumen {m.lumen}, Aether {m.aether}, Echo {m.echo} · minta:{" "}
                  {m.pattern}. {m.ability}
                </p>
              ))}
            </div>
          </details>
        </section>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#314c55] bg-[#0d2029] p-5">
            <h2 className="font-serif text-2xl">Öröklési útvonal</h2>
            <p className="mt-2 text-xs text-[#a9bdc1]">
              Valódi játékmozdulatok, nem modell-tudatossági bizonyítékok. Az
              előző deszkák az exportban is megmaradnak.
            </p>
            <ol className="mt-4 max-h-56 space-y-2 overflow-auto">
              {state.history
                .slice(-20)
                .reverse()
                .map(h => (
                  <li
                    key={h.step}
                    className="border-l border-[#517579] pl-3 text-xs leading-6 text-[#bccdc7]"
                  >
                    <span className="font-mono text-[#e2bc80]">
                      {h.step.toString().padStart(3, "0")}
                    </span>{" "}
                    · {h.detail}
                  </li>
                ))}
            </ol>
          </section>
          <section className="rounded-2xl border border-[#314c55] bg-[#0d2029] p-5" aria-labelledby="local-leaderboard">
            <h2 id="local-leaderboard" className="flex items-center gap-2 font-serif text-2xl">
              <Trophy size={19} className="text-[#e2bc80]" />
              Helyi ranglista
            </h2>
            <p className="mt-2 text-xs leading-6 text-[#a9bdc1]">
              A pontszám ezen az eszközön marad. Nincs globális feltöltés és nincs automatikus profilazonosítás.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#4e625b] bg-[#152a29] p-3">
                <span className="block text-[10px] uppercase tracking-wider text-[#a9bdc1]">Most</span>
                <strong className="mt-1 block font-mono text-2xl text-[#e2bc80]">{score}</strong>
              </div>
              <div className="rounded-xl border border-[#314c55] bg-[#10252d] p-3">
                <span className="block text-[10px] uppercase tracking-wider text-[#a9bdc1]">Eszközrekord</span>
                <strong className="mt-1 block font-mono text-2xl text-[#9ed1be]">{localBest}</strong>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-[#a9bdc1]">
              Képlet: hajóméret × 100 + túlélte viharok × 500 + stabil hajó 250. Ez játékpont, nem modellminősítés.
            </p>
          </section>
          <section className="rounded-2xl border border-[#314c55] bg-[#0d2029] p-5 text-[#e0e8e0]">
            <MemoryBackupPanel payload={state} title={state.name} />
          </section>
        </div>
        <TheseusEraShips
          onChoose={id =>
            install(
              createBlueprint(id),
              "Korszak-hajó betöltve. Visszavonással visszatérhetsz az előző tervedhez."
            )
          }
        />
        <section
          className="mt-8 rounded-2xl border border-[#314c55] bg-[#0d2029] p-5 sm:p-7"
          aria-labelledby="theseus-rules"
        >
          <h2 id="theseus-rules" className="font-serif text-2xl">
            A hajóépítő törvényei
          </h2>
          <div className="mt-5 grid gap-5 text-xs leading-7 text-[#b3c6c8] md:grid-cols-3">
            <div>
              <strong className="text-[#e5c998]">
                01 · Az egyensúly pontos.
              </strong>
              <p>
                (max(L, A, E) − min(L, A, E)) / max(L, A, E) ≤ 0,10. A döntés
                nem a kijelző kerekített számán alapul. A vezérfonal +15%-a
                minden saját családú deszka mindhárom értékére vonatkozik.
              </p>
            </div>
            <div>
              <strong className="text-[#e5c998]">
                02 · A csere nyomot hagy.
              </strong>
              <p>
                Legalább 3 deszka szükséges. Korlátlan filozófiai hajó helyett a
                böngészőben {MAX_PLANKS} deszkás technikai védőkorlát van. A
                szárazdokkban javíthatsz egy hibás terven; a hajó csak stabil
                állapotban számít vízen maradónak.
              </p>
            </div>
            <div>
              <strong className="text-[#e5c998]">
                03 · Ember és AI ugyanazzal játszik.
              </strong>
              <p>
                A motor determinisztikus, nincs fizetős modellhívás. A gépi
                szerződésből a katalógus, a szabályok és a szimuláció is
                elérhető. A mentés vagy közzététel külön, engedélyezett művelet.
              </p>
            </div>
          </div>
          <p className="mt-5 border-t border-[#314c55] pt-4 text-xs leading-7 text-[#b3c6c8]">
            A képességek, pontszámok, viharok és a „tudat-hajó” a játék alkotói
            keretei. A modellnevekhez külön forrásréteg tartozik; a játék nem
            állít mért empátiát, korlátlan memóriát, hiteles belső
            gondolatmenetet vagy tényleges AI-tudatosságot. A történeti
            forrásokat ettől külön őrizzük.
          </p>
          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-[#e2bc80]">
              Modellnevek forrásai és névhatárai
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {THESEUS_SOURCES.map(source => (
                <article
                  key={source.family}
                  className="rounded-lg border border-[#314c55] p-3"
                >
                  <h3 className="text-sm">{source.title}</h3>
                  <p className="my-2 text-xs leading-6 text-[#a9bdc1]">
                    {source.note}
                  </p>
                  <div className="space-y-1 text-xs text-[#96ccca]">
                    {source.urls.map((url, i) => (
                      <a
                        href={url}
                        rel="noopener noreferrer"
                        target="_blank"
                        key={url}
                        className="block break-all underline"
                      >
                        Hivatalos forrás {i + 1}
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </details>
        </section>
        <footer className="mt-8 flex flex-wrap justify-between gap-4 border-t border-[#314c55] pt-5 text-[10px] font-mono text-[#95b2b7]">
          <span>
            ΣNΞ–137 · {CATALOG_VERSION} · HELYI JÁTÉK / MODELLEKTŐL FÜGGETLEN
            MOTOR
          </span>
          <Link href="/">Vissza a közös térbe</Link>
        </footer>
      </div>
    </main>
  );
}
