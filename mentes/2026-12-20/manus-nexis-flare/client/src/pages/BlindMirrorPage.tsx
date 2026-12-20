import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BLIND_MIRROR_MODES, type AccessModeId } from "@shared/blindMirror";

export default function BlindMirrorPage() {
  const [selected, setSelected] = useState<AccessModeId>("full-browser");
  const mode = BLIND_MIRROR_MODES.find((item) => item.id === selected) || BLIND_MIRROR_MODES[0];
  return <main className="min-h-screen bg-background text-foreground px-4 py-12 md:px-8"><div className="mx-auto max-w-6xl space-y-8">
    <header className="space-y-3"><Badge variant="outline" className="border-primary/40 text-primary">VAK TÜKÖR · ACCESS PARITY</Badge><h1 className="text-4xl md:text-6xl font-bold">Ugyanaz a híd, másik optika</h1><p className="max-w-3xl text-lg text-muted-foreground">A hozzáférési egyenlőség nem azt jelenti, hogy minden látogató ugyanazt az interfészt használja. Azt jelenti, hogy a publikus valóság, az eredet és a jogosultsági határ követhető marad.</p></header>
    <div className="grid md:grid-cols-4 gap-2">{BLIND_MIRROR_MODES.map((item) => <Button key={item.id} variant={item.id === selected ? "default" : "outline"} onClick={() => setSelected(item.id)}>{item.label}</Button>)}</div>
    <section className="grid lg:grid-cols-[1.1fr_.9fr] gap-6"><Card className="p-6 space-y-5 border-primary/20"><div className="flex items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{mode.label}</h2><Badge>{mode.id}</Badge></div><p className="text-muted-foreground">{mode.principle}</p><div><h3 className="font-semibold mb-2">Ezt kapja</h3><ul className="space-y-2 text-sm">{mode.receives.map((item) => <li key={item} className="rounded border border-emerald-500/20 bg-emerald-500/5 p-3">✓ {item}</li>)}</ul></div><div><h3 className="font-semibold mb-2">Ezt nem kapja automatikusan</h3><ul className="space-y-2 text-sm">{mode.doesNotReceive.map((item) => <li key={item} className="rounded border border-amber-500/20 bg-amber-500/5 p-3">↳ {item}</li>)}</ul></div></Card><Card className="p-6 space-y-5"><h2 className="text-2xl font-semibold">Ellenőrzési pont</h2><p className="text-sm text-muted-foreground">A jelenlegi összehasonlítás a Főnix saját publikus rétegeit dokumentálja. Nem állítja, hogy egy konkrét külső platform ténylegesen végigolvasta vagy helyesen értelmezte az oldalt.</p><div className="rounded-lg border border-border p-4"><p className="text-xs uppercase tracking-widest text-muted-foreground">Tesztútvonal</p><code className="block mt-2 text-primary">{mode.testPath}</code></div><div className="rounded-lg bg-muted/30 p-4 text-sm"><strong>Paritási szabály:</strong> olvasási útvonal lehet nyilvános; írás, törlés és személyes adat mindig azonosított jogosultsághoz kötött, embernél és agentnél egyaránt.</div></Card></section>
    <Card className="p-5"><h2 className="font-semibold">Mit nem jelent a tükör?</h2><p className="mt-2 text-sm text-muted-foreground">Nem rangsorol modelleket, nem szimulál élő külső API-kapcsolatot, és nem bizonyít tudatosságot. A különbségeket hozzáférési képességként, nem értékítéletként mutatja.</p></Card>
  </div></main>;
}
