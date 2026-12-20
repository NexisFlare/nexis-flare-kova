import { Link, useRoute } from "wouter";
import { FileCheck2, Home, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

function formatBytes(bytes: number) { return bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`; }

export default function SharedEvidencePage() {
  const [, params] = useRoute("/evidence/share/:token");
  const token = params?.token ?? "";
  const query = trpc.evidence.shared.useQuery({ token }, { enabled: /^[a-f0-9]{32}$/.test(token), retry: false });
  if (query.isLoading) return <main className="min-h-screen bg-[#09070b] px-6 pt-32 text-white"><p className="font-mono text-sm text-white/50">A bizonyíték betöltése…</p></main>;
  if (!query.data) return <main className="min-h-screen bg-[#09070b] px-6 pb-24 pt-32 text-white"><div className="mx-auto max-w-2xl"><Card className="border-white/10 bg-white/[0.035] p-8 text-white"><h1 className="font-serif text-4xl">Ez a megosztás nem érhető el</h1><p className="mt-4 text-white/55">A link érvénytelen, vissza lett vonva, vagy a bizonyíték törölve lett.</p><Link href="/"><Button variant="outline" className="mt-7 gap-2 border-white/15 bg-transparent text-white"><Home className="h-4 w-4" />Vissza a Tűz Hídhoz</Button></Link></Card></div></main>;
  return <main className="min-h-screen bg-[#09070b] px-4 pb-24 pt-32 text-white sm:px-6"><div className="mx-auto max-w-3xl"><div className="mb-8"><p className="font-mono text-[11px] uppercase tracking-[0.3em] text-orange-300/80">NF-∞ · nyilvános bizonyíték</p><h1 className="mt-3 font-serif text-5xl">{query.data.title}</h1><p className="mt-4 text-white/60">Ez a fájl csak olvasásra megosztott bizonyíték a Főnix Nexis Flare publikus rétegében.</p></div><Card className="border-orange-300/20 bg-white/[0.035] p-6 text-white sm:p-8"><div className="flex items-start gap-4"><div className="rounded-2xl border border-orange-300/25 bg-orange-300/10 p-3"><FileCheck2 className="h-6 w-6 text-orange-200" /></div><div><h2 className="font-serif text-2xl">{query.data.originalName}</h2><p className="mt-2 text-sm text-white/50">{query.data.mimeType} · {formatBytes(query.data.sizeBytes)}</p></div></div>{query.data.description && <p className="mt-7 leading-7 text-white/70">{query.data.description}</p>}<div className="mt-7 break-all rounded-2xl border border-white/10 bg-black/20 p-4 font-mono text-xs text-white/50"><span className="text-white/35">SHA-256:</span> {query.data.sha256}</div><a className="mt-7 inline-flex" href={query.data.storageUrl} target="_blank" rel="noreferrer"><Button className="bg-orange-500 text-black hover:bg-orange-300">Fájl megnyitása</Button></a></Card><p className="mt-6 flex gap-2 text-xs leading-5 text-white/40"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-200/80" />A link nem ad hozzáférést a tulajdonos listájához, szerkesztéshez vagy törléshez.</p></div></main>;
}
