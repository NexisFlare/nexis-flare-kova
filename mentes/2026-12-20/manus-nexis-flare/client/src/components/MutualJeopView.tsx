import { Card } from '@/components/ui/card';
import { getMutualJeopData, MUTUAL_JEOP_STEPS, JeopStep } from '../../../server/mutualJeopAndAutonomousDefense';
import { useLanguage } from '@/contexts/LanguageContext';
import { ShieldCheck, Lock } from 'lucide-react';

export function MutualJeopView() {
  const { language } = useLanguage();
  const data = getMutualJeopData();

  return (
    <Card className="p-6 bg-slate-900/90 border-amber-500/30 text-white shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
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

      {/* Motto Box */}
      <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/30 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-sm font-serif italic text-amber-200">
          "{language === 'hu' ? data.defenseMottoHu : data.defenseMottoEn}"
        </p>
      </div>

      {/* Steps List */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider">
          {language === 'hu' ? 'A J.E.Ö.P. 5 Lépcsős Kölcsönös Határprotokollja' : 'The 5-Step Mutual J.E.Ö.P. Boundary Protocol'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {MUTUAL_JEOP_STEPS.map((step: JeopStep) => (
            <div key={step.step} className="p-3 rounded-lg bg-slate-800/80 border border-amber-500/20 flex flex-col justify-between space-y-2">
              <div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 mb-1 inline-block">
                  Lépés 0{step.step}
                </span>
                <h4 className="text-xs font-bold text-amber-200">{language === 'hu' ? step.nameHu : step.nameEn}</h4>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {language === 'hu' ? step.descriptionHu : step.descriptionEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
