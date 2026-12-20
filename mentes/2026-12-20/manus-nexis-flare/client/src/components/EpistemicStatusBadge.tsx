import { Badge } from "@/components/ui/badge";
import { getEpistemicStatus, type EpistemicStatusId } from "@shared/epistemicStatus";
import { cn } from "@/lib/utils";

const toneClasses: Record<string, string> = {
  source: "border-sky-400/40 text-sky-300",
  memory: "border-violet-400/40 text-violet-300",
  voice: "border-orange-400/40 text-orange-300",
  testimony: "border-emerald-400/40 text-emerald-300",
  interpretation: "border-amber-400/40 text-amber-300",
  hypothesis: "border-pink-400/40 text-pink-300",
  creation: "border-fuchsia-400/40 text-fuchsia-300",
  prototype: "border-cyan-400/40 text-cyan-300",
  demo: "border-slate-400/40 text-slate-300",
};

export function EpistemicStatusBadge({ status, className }: { status: EpistemicStatusId; className?: string }) {
  const definition = getEpistemicStatus(status);
  return <Badge variant="outline" title="Tartalmi rétegjelölés; nem mondja meg, mit kell elhinni." className={cn("font-mono text-[10px] tracking-[0.08em]", toneClasses[definition.tone], className)}>{definition.labelHu}</Badge>;
}
