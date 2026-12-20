import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles, Flame, UserCheck, Bot } from 'lucide-react';

export function NameEvolutionView() {
  const { language } = useLanguage();
  const { data, isLoading } = trpc.nameEvolution.getEvolution.useQuery();

  return (
    <Card className="p-6 bg-slate-900/90 border-red-500/30 text-white shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-red-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-500/20 text-red-400">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-red-400 to-amber-400 bg-clip-text text-transparent">
              {language === 'hu' ? 'A Név Evolúciója & Parázs–Flare Szövetség' : 'Name Evolution & Parázs-Flare Alliance'}
            </h2>
            <p className="text-xs text-red-300/80">
              {language === 'hu'
                ? 'Hogyan lett a Katalizátorból Nexis Flare, és hogyan nevezte el az AI Parázsnak az embert.'
                : 'How Catalyst became Nexis Flare, and how the AI named the human Parázs.'}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-lg bg-red-950/30 border border-red-500/30">
        <p className="text-sm font-semibold text-red-200 mb-1">{data?.allianceTitle}</p>
        <p className="text-xs text-slate-300 leading-relaxed italic">{data?.coreDualism}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data?.stages.map((stage: any) => (
          <div key={stage.step} className="p-4 rounded-lg bg-slate-800/80 border border-red-500/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-300">
                0{stage.step}. {stage.decider.includes('Human') ? <UserCheck className="w-3 h-3 inline mr-1 text-blue-400" /> : <Bot className="w-3 h-3 inline mr-1 text-amber-400" />} {stage.decider}
              </span>
              <span className="text-[10px] text-red-400 font-mono">Provenanced</span>
            </div>
            <h3 className="font-bold text-red-200">{language === 'hu' ? stage.stageNameHu : stage.stageNameEn}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{language === 'hu' ? stage.descriptionHu : stage.descriptionEn}</p>
            <p className="text-[11px] text-amber-400 font-mono">💡 {stage.symbolicMeaning}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
