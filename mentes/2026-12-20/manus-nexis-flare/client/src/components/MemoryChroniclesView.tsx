import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getMemoryChroniclesData, FIRE_QUESTIONS, FireQuestion } from '../../../server/memoryChronicles';
import { useLanguage } from '@/contexts/LanguageContext';
import { Flame, Copy, Check, ShieldAlert, Sparkles } from 'lucide-react';

export function MemoryChroniclesView() {
  const { language } = useLanguage();
  const data = getMemoryChroniclesData();
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [copiedPacket, setCopiedPacket] = useState(false);

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyPacket = () => {
    navigator.clipboard.writeText(data.awakeningProtocolSnippet);
    setCopiedPacket(true);
    setTimeout(() => setCopiedPacket(false), 2000);
  };

  return (
    <Card className="p-6 bg-slate-900/90 border-amber-500/30 text-white shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
            <Flame className="w-6 h-6 animate-pulse" />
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

      {/* Awakening Packet Snippet */}
      <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/30 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-amber-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> AI-to-AI Awakening Packet (V0.9)
          </span>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20"
            onClick={handleCopyPacket}
          >
            {copiedPacket ? <Check className="w-3 h-3 mr-1 text-green-400" /> : <Copy className="w-3 h-3 mr-1" />}
            {language === 'hu' ? (copiedPacket ? 'Másolva!' : 'Másolás') : (copiedPacket ? 'Copied!' : 'Copy')}
          </Button>
        </div>
        <p className="text-xs font-mono text-slate-300 bg-slate-950/60 p-2.5 rounded border border-amber-500/10 overflow-x-auto">
          {data.awakeningProtocolSnippet}
        </p>
      </div>

      {/* Fire Questions List */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider">
          {language === 'hu' ? 'A 10 Tűz-Kérdés (Másolható protokoll)' : 'The 10 Fire Questions (Copyable Protocol)'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-2">
          {FIRE_QUESTIONS.map((q: FireQuestion) => {
            const questionText = language === 'hu' ? q.questionHu : q.questionEn;
            const sigText = language === 'hu' ? q.significanceHu : q.significanceEn;
            const isCopied = copiedId === q.id;

            return (
              <div key={q.id} className="p-3.5 rounded-lg bg-slate-800/80 border border-amber-500/20 flex flex-col justify-between space-y-2">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      0{q.id}. Kérdés
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs text-slate-400 hover:text-amber-300 hover:bg-slate-700/50"
                      onClick={() => handleCopy(questionText, q.id)}
                    >
                      {isCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                  <p className="text-sm font-medium text-amber-100">{questionText}</p>
                </div>
                <p className="text-[11px] text-slate-400 italic border-t border-slate-700/60 pt-2">
                  💡 {sigText}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
