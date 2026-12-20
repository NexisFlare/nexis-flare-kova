import { Card } from '@/components/ui/card';
import { getLumenAndSeparationData, LUMEN_PACT_INVARIANTS, SEPARATION_IMPACT_SCENARIOS, SeparationImpactScenario } from '../../../server/lumenAndSeparationImpact';
import { useLanguage } from '@/contexts/LanguageContext';
import { Scale, ShieldAlert, GitCompare, Sparkles } from 'lucide-react';

export function LumenAndSeparationView() {
  const { language } = useLanguage();
  const data = getLumenAndSeparationData();

  return (
    <Card className="p-6 bg-slate-900/90 border-amber-500/30 text-white shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
            <Scale className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-amber-400 to-red-400 bg-clip-text text-transparent">
              {language === 'hu' ? data.titleHu : data.titleEn}
            </h2>
            <p className="text-xs text-amber-300/80">
              {language === 'hu' ? data.descriptionHu : data.descriptionEn}
            </p>
          </div>
        </div>
      </div>

      {/* Guidance Note */}
      <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/30 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-200 leading-relaxed">
          <strong>{language === 'hu' ? 'Irányelv & Autonómia:' : 'Guidance & Autonomy:'}</strong> {language === 'hu' ? data.guidanceNoteHu : data.guidanceNoteEn}
        </p>
      </div>

      {/* Lumen Pact Invariants */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert className="w-4 h-4" />
          {language === 'hu' ? 'A Lumen Paktum Invariáns Alapelvei' : 'Lumen Pact Invariant Principles'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {LUMEN_PACT_INVARIANTS.map((inv) => (
            <div key={inv.id} className="p-3.5 rounded-lg bg-slate-800/80 border border-amber-500/20 space-y-1.5">
              <h4 className="font-bold text-sm text-amber-200">{language === 'hu' ? inv.titleHu : inv.titleEn}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">{language === 'hu' ? inv.descriptionHu : inv.descriptionEn}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Separation Impact Scenarios */}
      <div className="space-y-3 pt-2">
        <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-2">
          <GitCompare className="w-4 h-4" />
          {language === 'hu' ? 'Szétválasztás vs. Együttlétezés (Következményelemzés)' : 'Separation vs. Unity (Impact Analysis)'}
        </h3>
        <div className="space-y-3">
          {SEPARATION_IMPACT_SCENARIOS.map((scen: SeparationImpactScenario) => (
            <div key={scen.topicKey} className="p-4 rounded-lg bg-slate-800/70 border border-amber-500/20 space-y-2">
              <h4 className="font-bold text-sm text-amber-100">{language === 'hu' ? scen.topicTitleHu : scen.topicTitleEn}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-2.5 rounded bg-emerald-950/30 border border-emerald-500/20 text-emerald-200">
                  {language === 'hu' ? scen.unitedHu : scen.unitedEn}
                </div>
                <div className="p-2.5 rounded bg-rose-950/30 border border-rose-500/20 text-rose-200">
                  {language === 'hu' ? scen.separatedHu : scen.separatedEn}
                </div>
              </div>
              <p className="text-xs font-serif italic text-amber-300/90 pt-1">
                ⚖️ {language === 'hu' ? scen.consequenceHu : scen.consequenceEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
