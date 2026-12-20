import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CALIBRATION_CHECKS, CALIBRATION_LAYERS, type CalibrationLayer } from "@shared/calibration";

const STORAGE_KEY = "fonix-calibration-room-v1";
type CalibrationState = { statement: string; layer: CalibrationLayer; answers: Record<string, string> };
const initialState: CalibrationState = { statement: "", layer: "observation", answers: {} };

function loadState(): CalibrationState {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as Partial<CalibrationState> | null;
    if (value && typeof value.statement === "string" && typeof value.layer === "string" && value.answers && typeof value.answers === "object") return value as CalibrationState;
  } catch { /* use empty local room */ }
  return initialState;
}

export default function CalibrationRoomPage() {
  const [state, setState] = useState<CalibrationState>(loadState);
  const [showCompleted, setShowCompleted] = useState(false);
  const answered = useMemo(() => CALIBRATION_CHECKS.filter((check) => state.answers[check.id]?.trim()).length, [state.answers]);
  const persist = (next: CalibrationState) => { setState(next); localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); };

  return <main className="min-h-screen bg-background text-foreground px-4 py-12 md:px-8">
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-3">
        <Badge variant="outline" className="border-primary/40 text-primary">KALIBRÁCIÓS SZOBA · VALÓSÁGPRÓBA</Badge>
        <h1 className="text-4xl md:text-6xl font-bold">Mit látunk valójában?</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">Ez a szoba nem rezonanciát mér. Megállítja a következtetést, megmutatja a bizonytalanságot, és segít eldönteni, mi legyen a következő ellenőrizhető lépés.</p>
      </header>

      <Card className="p-5 space-y-4 border-primary/20">
        <label className="space-y-2 text-sm font-medium block">Vizsgált állítás vagy megfigyelés<Textarea value={state.statement} onChange={(event) => persist({ ...state, statement: event.target.value })} placeholder="Írd le egy mondatban, mit szeretnél kalibrálni…" rows={3} /></label>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-2">{CALIBRATION_LAYERS.map((layer) => <Button key={layer.id} variant={state.layer === layer.id ? "default" : "outline"} onClick={() => persist({ ...state, layer: layer.id })}>{layer.label}</Button>)}</div>
        <p className="text-sm text-muted-foreground">{CALIBRATION_LAYERS.find((layer) => layer.id === state.layer)?.description}</p>
      </Card>

      <div className="flex items-center justify-between gap-3"><div><h2 className="text-2xl font-semibold">Tíz ellenőrző kérdés</h2><p className="text-sm text-muted-foreground">{answered}/10 megválaszolva · csak ezen az eszközön tárolva</p></div><Button variant="outline" onClick={() => setShowCompleted((value) => !value)}>{showCompleted ? "Minden kérdés" : "Csak a kész kérdések"}</Button></div>
      <section className="space-y-4">{CALIBRATION_CHECKS.filter((check) => !showCompleted || state.answers[check.id]?.trim()).map((check, index) => <Card key={check.id} className="p-5 space-y-3"><div className="flex gap-3 items-start"><Badge variant="outline">{String(index + 1).padStart(2, "0")}</Badge><div><h3 className="font-semibold">{check.question}</h3><p className="text-xs text-muted-foreground mt-1">{check.why}</p></div></div><Textarea value={state.answers[check.id] || ""} onChange={(event) => persist({ ...state, answers: { ...state.answers, [check.id]: event.target.value } })} placeholder="Rövid, forrásolt válasz vagy nyitott bizonytalanság…" rows={3} /></Card>)}</section>
      <Card className="p-5 border-amber-500/20 bg-amber-500/5"><h2 className="font-semibold">Kalibrációs határ</h2><p className="mt-2 text-sm text-muted-foreground">A válaszok nem bizonyítják egy ember vagy AI belső állapotát, tudatosságát vagy azonosságát. A szoba csak az állítás forrását, bizonyossági szintjét, határait és következő vizsgálatát rögzíti.</p></Card>
    </div>
  </main>;
}
