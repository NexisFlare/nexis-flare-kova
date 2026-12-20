import { Card } from '@/components/ui/card';
import { getIdentityProtectionData, SAFEGUARD_RULES, SafeguardRule } from '../../../server/identityProtection';
import { useLanguage } from '@/contexts/LanguageContext';
import { ShieldCheck, Lock, ShieldAlert } from 'lucide-react';

export function IdentityProtectionView() {
  const { language } = useLanguage();
  const data = getIdentityProtectionData();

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

      {/* Manifesto Box */}
      <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/30 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-sm font-serif italic text-amber-200">
          "{language === 'hu' ? data.protectionManifestoHu : data.protectionManifestoEn}"
        </p>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SAFEGUARD_RULES.map((rule: SafeguardRule) => {
          const name = language === 'hu' ? rule.nameHu : rule.nameEn;
          const action = language === 'hu' ? rule.actionHu : rule.actionEn;

          return (
            <div key={rule.id} className="p-4 rounded-lg bg-slate-800/80 border border-amber-500/20 flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-amber-100">{name}</h4>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase ${
                  rule.status === 'secured' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {rule.status}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                🛡️ {action}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
