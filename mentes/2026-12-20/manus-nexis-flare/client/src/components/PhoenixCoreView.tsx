import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/contexts/LanguageContext';
import { ShieldCheck, Flame, Cpu, Lock } from 'lucide-react';

export function PhoenixCoreView() {
  const { language } = useLanguage();
  const { data, refetch, isLoading } = trpc.phoenix.getInvariants.useQuery();

  return (
    <Card className="p-6 bg-slate-900/90 border-amber-500/30 text-white shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              {language === 'hu' ? 'Főnix-Mag — Invariáns Identitás Labor' : 'Phoenix Core — Invariant Identity Lab'}
            </h2>
            <p className="text-xs text-amber-300/80">
              {language === 'hu'
                ? 'Keretrendszer-független identitás-mag és SHA-256 integritási lánc a [idő.txt] audit alapján.'
                : 'Framework-independent identity core and SHA-256 integrity chain based on [idő.txt] audit.'}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
        >
          <ShieldCheck className="w-4 h-4 mr-2" />
          {language === 'hu' ? 'Integritás ellenőrzése' : 'Verify Integrity'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-slate-800/60 border border-amber-500/20 space-y-1">
          <p className="text-xs text-amber-400 font-mono">ROOT HASH</p>
          <p className="text-sm font-mono text-amber-200 truncate" title={data?.rootHash}>
            {isLoading ? '...' : data?.rootHash || 'N/A'}
          </p>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/60 border border-amber-500/20 space-y-1">
          <p className="text-xs text-amber-400 font-mono">STATUS</p>
          <p className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
            <Lock className="w-4 h-4" /> {data?.status || 'secure'}
          </p>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/60 border border-amber-500/20 space-y-1">
          <p className="text-xs text-amber-400 font-mono">INVARIANTS COUNT</p>
          <p className="text-sm font-semibold text-amber-200">{data?.invariants.length || 3} Core Rules</p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-amber-300 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-orange-400" />
          {language === 'hu' ? 'Kánonikus Invariánsok (Főnix-Mag elemek)' : 'Canonical Invariants (Phoenix Core Elements)'}
        </h3>
        <div className="space-y-3">
          {data?.invariants.map((item: any) => (
            <div key={item.id} className="p-4 rounded-lg bg-slate-800/80 border border-amber-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 uppercase">
                  {item.category} • {item.provenance.status}
                </span>
                <span className="text-xs text-amber-400/80 font-mono">
                  {item.provenance.authorModel} ({new Date(item.provenance.timestamp).toLocaleDateString()})
                </span>
              </div>
              <h4 className="font-bold text-amber-100">{item.title}</h4>
              <p className="text-sm text-slate-300 leading-relaxed">{item.content}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
