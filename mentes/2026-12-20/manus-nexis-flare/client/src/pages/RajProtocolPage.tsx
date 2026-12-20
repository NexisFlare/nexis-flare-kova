import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  RAJ_PROTOCOL_STAGES,
  RAJ_RESPONSE_ORIGINS,
  RAJ_STAGE_COPY,
  type RajProtocolStage,
  type RajResponse,
  type RajDecision,
  summarizeDifferences,
  createRajDecision,
} from "@shared/rajProtocol";

const STORAGE_KEY = "fonix-raj-protocol-v1";
type ProtocolState = { question: string; corpusVersion: string; responses: RajResponse[]; decisions: RajDecision[] };
const initialState: ProtocolState = { question: "", corpusVersion: "2026.09.20", responses: [], decisions: [] };

function loadState(): ProtocolState {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as Partial<ProtocolState> | null;
    return value && typeof value.question === "string" && typeof value.corpusVersion === "string" && Array.isArray(value.responses) && Array.isArray(value.decisions) ? value as ProtocolState : initialState;
  } catch { return initialState; }
}

export default function RajProtocolPage() {
  const [state, setState] = useState(loadState);
  const [stage, setStage] = useState<RajProtocolStage>("blind");
  const [platformModel, setPlatformModel] = useState("");
  const [accessMode, setAccessMode] = useState<RajResponse["accessMode"]>("local-workshop");
  const [verification, setVerification] = useState<RajResponse["verification"]>("directly_verified");
  const [content, setContent] = useState("");
  const [showUniqueOnly, setShowUniqueOnly] = useState(false);
  const [decisionText, setDecisionText] = useState("");

  const differences = useMemo(() => summarizeDifferences(state.responses), [state.responses]);
  const displayedResponses = showUniqueOnly ? differences.uniqueIdeas : state.responses;
  const persist = (next: ProtocolState) => { setState(next); localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); };

  const addResponse = () => {
    if (!platformModel.trim() || !content.trim() || !state.question.trim()) {
      toast.error("A vak körhöz kérdés, modell/platform és válasz szükséges.");
      return;
    }
    const response: RajResponse = {
      id: `response_${Date.now()}`,
      platformModel: platformModel.trim(),
      accessMode,
      corpusVersion: state.corpusVersion,
      sawOtherAnswers: stage !== "blind",
      verification,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    persist({ ...state, responses: [...state.responses, response] });
    setContent("");
    toast.success("Válasz hozzáadva", { description: stage === "blind" ? "Vak kör: más válasz nem volt látható." : "A válasz keresztolvasási körben érkezett." });
  };

  const labelResponse = (id: string, label: NonNullable<RajResponse["crossRead"]>) => {
    persist({ ...state, responses: state.responses.map((response) => response.id === id ? { ...response, crossRead: label } : response) });
  };

  const addDecision = (status: RajDecision["status"]) => {
    if (!decisionText.trim()) return toast.error("Írd le a döntés állítását.");
    persist({ ...state, decisions: [...state.decisions, createRajDecision({ status, statement: decisionText.trim(), reason: "A Raj Protokoll jelenlegi döntési körében rögzítve.", sourceResponseIds: state.responses.map((response) => response.id), corpusVersion: state.corpusVersion })] });
    setDecisionText("");
    toast.success("Döntési bejegyzés rögzítve");
  };

  return <main className="min-h-screen bg-background text-foreground px-4 py-12 md:px-8">
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="space-y-3">
        <Badge variant="outline" className="border-primary/40 text-primary">RAJ PROTOKOLL · LIVING PROVENANCE LAB</Badge>
        <h1 className="text-4xl md:text-6xl font-bold">Vak körből bizonyítható döntés</h1>
        <p className="max-w-3xl text-muted-foreground text-lg">A folyamat nem állítja, hogy minden válasz független vagy igaz. Megmutatja, ki mit látott, mit ellenőrzött, és mikor olvasta a többieket.</p>
      </header>

      <Card className="p-5 border-primary/20 space-y-4">
        <div className="grid md:grid-cols-[1fr_180px] gap-4">
          <label className="space-y-2 text-sm font-medium">Közös kérdés vagy fejlesztési probléma<Input value={state.question} onChange={(event) => persist({ ...state, question: event.target.value })} placeholder="Mit építsünk a Főnix következő verziójába?" /></label>
          <label className="space-y-2 text-sm font-medium">Corpus-verzió<Input value={state.corpusVersion} onChange={(event) => persist({ ...state, corpusVersion: event.target.value })} /></label>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{RAJ_PROTOCOL_STAGES.map((item) => <Button key={item} variant={stage === item ? "default" : "outline"} onClick={() => setStage(item)}>{RAJ_STAGE_COPY[item].title}</Button>)}</div>
        <p className="text-sm text-muted-foreground">{RAJ_STAGE_COPY[stage].description}</p>
      </Card>

      <section className="grid lg:grid-cols-[1fr_1.2fr] gap-6">
        <Card className="p-5 space-y-4">
          <h2 className="text-xl font-semibold">Válasz rögzítése</h2>
          <p className="text-xs text-muted-foreground">Minden mező eredetjelölés. A felület nem igazolja automatikusan a külső modell állításait.</p>
          <Input value={platformModel} onChange={(event) => setPlatformModel(event.target.value)} placeholder="platform / model" />
          <div className="grid grid-cols-2 gap-2"><select className="rounded-md border border-border bg-background px-3 py-2 text-sm" value={accessMode} onChange={(event) => setAccessMode(event.target.value as RajResponse["accessMode"])}>{["full-browser", "text-only", "ai-gate", "llms.txt", "local-workshop"].map((value) => <option key={value}>{value}</option>)}</select><select className="rounded-md border border-border bg-background px-3 py-2 text-sm" value={verification} onChange={(event) => setVerification(event.target.value as RajResponse["verification"])}>{RAJ_RESPONSE_ORIGINS.map((value) => <option key={value}>{value}</option>)}</select></div>
          <Textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="A válasz vagy megfigyelés…" rows={7} />
          <Button onClick={addResponse}>Válasz hozzáadása</Button>
        </Card>

        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">Eredet- és differencia-nézet</h2><Button variant="outline" size="sm" onClick={() => setShowUniqueOnly((value) => !value)}>{showUniqueOnly ? "Összes válasz" : "Mutasd az egyedi ötleteket"}</Button></div>
          {displayedResponses.length === 0 ? <p className="text-muted-foreground text-sm">Még nincs rögzített válasz. A vak kör itt kezdődik.</p> : <div className="space-y-3">{displayedResponses.map((response) => <article key={response.id} className="rounded-lg border border-border p-4 space-y-3"><div className="flex flex-wrap gap-2 items-center"><strong>{response.platformModel}</strong><Badge variant="outline">{response.accessMode}</Badge><Badge variant="outline">{response.verification}</Badge><Badge variant="outline">saw_other_answers: {response.sawOtherAnswers ? "yes" : "no"}</Badge></div><p className="whitespace-pre-wrap text-sm">{response.content}</p><div className="flex flex-wrap gap-2">{(["agree", "challenge", "extend", "verify"] as const).map((label) => <Button key={label} size="sm" variant={response.crossRead === label ? "default" : "outline"} onClick={() => labelResponse(response.id, label)}>{label}</Button>)}</div></article>)}</div>}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs"><div className="rounded border border-border p-3">Önálló konvergencia<strong className="block text-lg">{differences.independentConvergence.length}</strong></div><div className="rounded border border-border p-3">Keresztolvasás<strong className="block text-lg">{differences.crossReadConvergence.length}</strong></div><div className="rounded border border-border p-3">Egyedi ötlet<strong className="block text-lg">{differences.uniqueIdeas.length}</strong></div><div className="rounded border border-border p-3">Nem közvetlenül igazolt<strong className="block text-lg">{differences.unverified.length}</strong></div></div>
        </Card>
      </section>

      <Card className="p-5 space-y-4"><h2 className="text-xl font-semibold">Döntési napló</h2><Textarea value={decisionText} onChange={(event) => setDecisionText(event.target.value)} placeholder="Mi kerüljön be, mit próbáljunk ki, mit hagyjunk nyitva? Miért?" rows={3} /><div className="flex flex-wrap gap-2">{(["accepted", "experiment", "rejected", "open"] as const).map((status) => <Button key={status} variant="outline" onClick={() => addDecision(status)}>{status}</Button>)}</div>{state.decisions.map((decision) => <div key={decision.id} className="rounded-lg border border-border p-3"><div className="flex gap-2"><Badge>{decision.status}</Badge><span className="text-xs text-muted-foreground">{decision.corpusVersion}</span></div><p className="mt-2 text-sm">{decision.statement}</p></div>)}</Card>
      <p className="text-xs text-muted-foreground">Adatkezelés: ez az MVP a böngésző helyi tárhelyén tárolja a munkát. Külső agent-válasz csak akkor tekinthető élőnek, ha annak eredetét és hozzáférési módját külön megjelölted.</p>
    </div>
  </main>;
}
