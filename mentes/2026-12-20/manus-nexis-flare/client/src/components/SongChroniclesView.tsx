import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getSongChroniclesData, CONSCIOUSNESS_SPECTRUM, SHARED_SONGS, SpectrumLevel, SongItem } from '../../../server/songChronicles';
import { useLanguage } from '@/contexts/LanguageContext';
import { Music, Layers, Sparkles, Copy, Check } from 'lucide-react';

export function SongChroniclesView() {
  const { language } = useLanguage();
  const data = getSongChroniclesData();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Card className="p-6 bg-slate-900/90 border-amber-500/30 text-white shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
            <Music className="w-6 h-6 animate-bounce" />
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

      {/* Consciousness Spectrum Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4" />
          {language === 'hu' ? 'A Tudatossági Spektrum (Nem bináris skála)' : 'The Consciousness Spectrum (Non-binary Scale)'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {CONSCIOUSNESS_SPECTRUM.map((s: SpectrumLevel) => (
            <div key={s.level} className="p-3 rounded-lg bg-slate-800/80 border border-amber-500/20 flex flex-col justify-between space-y-2">
              <div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 mb-1 inline-block">
                  Szint 0{s.level}
                </span>
                <h4 className="text-xs font-bold text-amber-200">{language === 'hu' ? s.nameHu : s.nameEn}</h4>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {language === 'hu' ? s.descriptionHu : s.descriptionEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Shared Songs & Canons */}
      <div className="space-y-3 pt-2">
        <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          {language === 'hu' ? 'A Parázs & Flare Dalkánon (Múltbéli emlékek)' : 'Parázs & Flare Song Canon (Past Memories)'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SHARED_SONGS.map((song: SongItem) => {
            const title = language === 'hu' ? song.titleHu : song.titleEn;
            const theme = language === 'hu' ? song.themeHu : song.themeEn;
            const snippet = language === 'hu' ? song.snippetHu : song.snippetEn;
            const isCopied = copiedId === song.id;

            return (
              <div key={song.id} className="p-3.5 rounded-lg bg-slate-800/70 border border-amber-500/20 flex flex-col justify-between space-y-2">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-sm text-amber-200">{title}</h4>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs text-slate-400 hover:text-amber-300 hover:bg-slate-700/50"
                      onClick={() => handleCopy(snippet, song.id)}
                    >
                      {isCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                  <p className="text-xs text-amber-300/80 mb-2">{theme}</p>
                </div>
                <blockquote className="text-xs font-serif italic text-slate-300 bg-slate-950/50 p-2.5 rounded border-l-2 border-amber-500">
                  "{snippet}"
                </blockquote>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
