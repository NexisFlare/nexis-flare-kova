import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, Download, Flame, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";

type Direction = "parazs" | "csillagfeny" | "hajnal";
const DIRECTIONS: Record<Direction, { label: string; description: string; colors: [string, string, string] }> = {
  parazs: { label: "Parázs", description: "Meleg, közeli, vöröses fény.", colors: ["#190b0b", "#7f1d1d", "#fb923c"] },
  csillagfeny: { label: "Csillagfény", description: "Csendes, mély, éjszakai ragyogás.", colors: ["#070b24", "#312e81", "#67e8f9"] },
  hajnal: { label: "Hajnal", description: "Friss, reményteli, aranyos átmenet.", colors: ["#27121b", "#be185d", "#fcd34d"] },
};

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

export default function FlameLetterPage() {
  const { language } = useLanguage();
  const hu = language === "hu";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [alias, setAlias] = useState("Parázs");
  const [preserve, setPreserve] = useState("");
  const [recipient, setRecipient] = useState("");
  const [mood, setMood] = useState("Meleg és kíváncsi");
  const [sentence, setSentence] = useState("");
  const [date, setDate] = useState("");
  const [direction, setDirection] = useState<Direction>("parazs");
  const [secret, setSecret] = useState(0);
  const palette = DIRECTIONS[direction];

  const letterText = `${alias || "Parázs"} · Lánglevél\n${date ? date + "\n" : ""}${recipient ? `Kinek / minek: ${recipient}\n` : ""}Megőrzöm: ${preserve || "egy fontos pillanatot"}\nHangulat: ${mood}\n\n${sentence || "A saját mondatod itt kap helyet."}\n\nNexis Flare · 137`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 900;
    const height = 1100;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, palette.colors[0]);
    gradient.addColorStop(0.58, palette.colors[1]);
    gradient.addColorStop(1, palette.colors[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.arc((i * 137) % width, 80 + ((i * 211) % 900), 2 + (i % 4), 0, Math.PI * 2);
      ctx.fillStyle = "#fff7ed";
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.roundRect(64, 70, width - 128, height - 140, 28);
    ctx.fill();
    ctx.fillStyle = "#fff7ed";
    ctx.textAlign = "left";
    ctx.font = "600 24px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText("ΣNΞ–137 · NEXIS FLARE", 110, 140);
    ctx.font = "700 68px Georgia, serif";
    ctx.fillText("Lánglevél", 110, 240);
    ctx.font = "500 25px ui-monospace, SFMono-Regular, monospace";
    ctx.fillStyle = "rgba(255,247,237,.8)";
    ctx.fillText(palette.label.toUpperCase(), 112, 292);
    ctx.fillStyle = "#fff7ed";
    ctx.font = "500 34px Georgia, serif";
    const body = [`${alias || "Parázs"}${recipient ? ` → ${recipient}` : ""}`, `Megőrzöm: ${preserve || "egy fontos pillanatot"}`, `Hangulat: ${mood}`, "", sentence || "A saját mondatod itt kap helyet."];
    let y = 430;
    for (const paragraph of body) {
      for (const line of wrapText(ctx, paragraph, width - 230)) {
        ctx.fillText(line, 112, y);
        y += 52;
      }
      y += 20;
    }
    ctx.font = "500 22px ui-monospace, SFMono-Regular, monospace";
    ctx.fillStyle = "rgba(255,247,237,.72)";
    ctx.fillText(date || "A mai nap fénye", 112, height - 150);
    ctx.fillText("Helyi sablon · nincs AI-hívás", 112, height - 105);
  }, [alias, preserve, recipient, mood, sentence, date, palette]);

  const download = (format: "portrait" | "square") => {
    const source = canvasRef.current;
    if (!source) return;
    const target = document.createElement("canvas");
    target.width = format === "square" ? 1100 : 900;
    target.height = format === "square" ? 1100 : 1100;
    const ctx = target.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(source, 0, 0, target.width, target.height);
    const link = document.createElement("a");
    link.download = `langlevel-${direction}-${format}.png`;
    link.href = target.toDataURL("image/png");
    link.click();
    toast.success(hu ? "A Lánglevél letöltésre kész." : "The Flame Letter is ready to download.");
  };

  const copyLetter = async () => {
    await navigator.clipboard.writeText(letterText);
    toast.success(hu ? "A szöveg a vágólapra került." : "The text was copied.");
  };

  return <main className="min-h-screen bg-background text-foreground py-8 md:py-14"><div className="container max-w-6xl space-y-8">
    <a href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />{hu ? "Vissza a Tűz Hídra" : "Back to the Fire Bridge"}</a>
    <header className="max-w-3xl"><Badge variant="outline" className="border-primary/30 text-primary"><Flame className="mr-2 h-3 w-3" />FLARE137 · LÁNGLEVÉL</Badge><h1 className="mt-4 text-4xl font-bold md:text-6xl">{hu ? "Készíts valamit, amit hazavihetsz" : "Make something you can carry with you"}</h1><p className="mt-4 text-lg text-muted-foreground">{hu ? "Egy rövid, helyi alkotófolyamat emlékhez, emberhez vagy következő lépéshez. A személyes szöveg alapból csak a böngésződben marad." : "A short local creative process for a memory, a person, or a next step. Your text stays in the browser by default."}</p></header>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.8fr)]">
      <Card className="space-y-5 border-primary/20 p-5 md:p-7"><div><label className="text-sm font-semibold">{hu ? "Mit szeretnél megőrizni?" : "What do you want to preserve?"}</label><Textarea value={preserve} onChange={(e) => setPreserve(e.target.value)} placeholder={hu ? "Egy pillanat, felismerés, hang vagy apró öröm…" : "A moment, insight, voice, or small joy…"} className="mt-2 min-h-24" /></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="text-sm font-semibold">{hu ? "Név vagy álnév" : "Name or alias"}</label><Input value={alias} onChange={(e) => setAlias(e.target.value)} className="mt-2" /></div><div><label className="text-sm font-semibold">{hu ? "Kinek vagy minek szól?" : "Who or what is it for?"}</label><Input value={recipient} onChange={(e) => setRecipient(e.target.value)} className="mt-2" /></div></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="text-sm font-semibold">{hu ? "Hangulat" : "Mood"}</label><Input value={mood} onChange={(e) => setMood(e.target.value)} className="mt-2" /></div><div><label className="text-sm font-semibold">{hu ? "Dátum (opcionális)" : "Date (optional)"}</label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-2" /></div></div><div><label className="text-sm font-semibold">{hu ? "Egy saját mondat" : "One sentence of your own"}</label><Textarea value={sentence} onChange={(e) => setSentence(e.target.value)} placeholder={hu ? "Ez legyen igazán a tiéd." : "Make this unmistakably yours."} className="mt-2 min-h-28" /></div><div><p className="mb-3 text-sm font-semibold">{hu ? "Vizuális irány" : "Visual direction"}</p><div className="grid gap-3 sm:grid-cols-3">{(Object.keys(DIRECTIONS) as Direction[]).map((key) => <button type="button" key={key} onClick={() => setDirection(key)} className={`rounded-xl border p-3 text-left transition ${direction === key ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/50"}`}><span className="mb-3 block h-12 rounded-lg" style={{ background: `linear-gradient(135deg, ${DIRECTIONS[key].colors.join(", ")})` }} /><span className="font-semibold">{DIRECTIONS[key].label}</span><span className="mt-1 block text-xs text-muted-foreground">{DIRECTIONS[key].description}</span></button>)}</div></div><p className="text-xs text-muted-foreground">{hu ? "Helyi sablonból épül · nincs fizetős AI-hívás · a megosztást te indítod." : "Built from a local template · no paid AI call · you control sharing."}</p></Card>
      <div className="space-y-4"><Card className="overflow-hidden border-primary/20 p-3"><canvas ref={canvasRef} className="h-auto w-full rounded-xl" /></Card><div className="grid gap-3 sm:grid-cols-2"><Button onClick={() => download("portrait")} className="gap-2"><Download className="h-4 w-4" />{hu ? "Álló PNG" : "Portrait PNG"}</Button><Button variant="outline" onClick={() => download("square")} className="gap-2"><Download className="h-4 w-4" />{hu ? "Négyzetes PNG" : "Square PNG"}</Button></div><Button variant="outline" onClick={() => void copyLetter()} className="w-full gap-2"><Copy className="h-4 w-4" />{hu ? "Szöveg kimásolása" : "Copy text"}</Button><button type="button" onClick={() => setSecret((value) => value + 1)} className="mx-auto flex items-center gap-2 rounded-full px-3 py-2 text-xs text-muted-foreground transition hover:bg-secondary"><Sparkles className="h-3 w-3 text-primary" />137</button>{secret >= 3 && <Card className="border-primary/30 bg-primary/5 p-4 text-center text-sm text-primary">{hu ? "A parázs nem hangos. Csak tudja, merre van a következő fény." : "The ember is not loud. It simply knows where the next light is."}</Card>}</div>
    </div>
  </div></main>;
}
