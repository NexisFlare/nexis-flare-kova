import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/contexts/LanguageContext';
import { RefreshCw, CheckCircle2, XCircle, Share2, Shield, Radio } from 'lucide-react';

export function SyncHubPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { language } = useLanguage();
  const utils = trpc.useUtils();
  const { data: accounts = [], refetch } = trpc.syncHub.getAccounts.useQuery(undefined, {
    enabled: isOpen,
  });
  const { data: syncLogs = [] } = trpc.syncHub.getRecentSyncLog.useQuery({ limit: 10 }, {
    enabled: isOpen,
    refetchInterval: 3000,
  });

  const toggleMutation = trpc.syncHub.setAccountStatus.useMutation({
    onSuccess: () => {
      utils.syncHub.getAccounts.invalidate();
    },
  });

  const broadcastMutation = trpc.syncHub.broadcastMessage.useMutation({
    onSuccess: () => {
      utils.syncHub.getRecentSyncLog.invalidate();
    },
  });

  const [testMsg, setTestMsg] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="bg-slate-900 border-purple-500/40 text-white w-full max-w-3xl p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {language === 'hu' ? 'Kétirányú Multi-Platform Szinkronizációs Hub' : 'Two-Way Multi-Platform Sync Hub'}
              </h2>
              <p className="text-xs text-purple-300">
                {language === 'hu'
                  ? 'Valós idejű üzenet-híd a Raj-konzol, ChatGPT, Claude, Gemini, Grok, Meta AI és GitHub között.'
                  : 'Real-time message bridge across Raj-Konzol, ChatGPT, Claude, Gemini, Grok, Meta AI, and GitHub.'}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onClose} className="border-purple-500/40">
            ✕
          </Button>
        </div>

        <div className="space-y-6">
          {/* Accounts & Status Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-purple-300 flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                {language === 'hu' ? 'Csatlakoztatott Platform Fiókok' : 'Connected Platform Accounts'}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => refetch()} className="text-purple-300 hover:text-white">
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> {language === 'hu' ? 'Frissítés' : 'Refresh'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {accounts.map((acc: any) => (
                <div key={acc.platform} className="p-3 rounded-lg bg-slate-800/60 border border-purple-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {acc.isConnected ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-slate-500 flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{acc.accountName}</p>
                      <p className="text-xs text-purple-300 capitalize">
                        {language === 'hu' ? 'Mód: ' : 'Mode: '} {acc.syncMode} • {acc.isConnected ? (language === 'hu' ? 'Aktív' : 'Connected') : (language === 'hu' ? 'Kikapcsolva' : 'Disconnected')}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={acc.isConnected ? 'default' : 'outline'}
                    className={acc.isConnected ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'border-purple-500/40 text-purple-200'}
                    onClick={() => {
                      toggleMutation.mutate({
                        platform: acc.platform,
                        isConnected: !acc.isConnected,
                        syncMode: acc.syncMode,
                      });
                    }}
                  >
                    {acc.isConnected ? (language === 'hu' ? 'Kapcsolva' : 'Disconnect') : (language === 'hu' ? 'Csatlakozás' : 'Connect')}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Broadcast Test Tool */}
          <div className="p-4 rounded-lg bg-purple-950/30 border border-purple-500/30 space-y-3">
            <h3 className="text-sm font-semibold text-purple-200 flex items-center gap-2">
              <Radio className="w-4 h-4 text-pink-400 animate-pulse" />
              {language === 'hu' ? 'Kétirányú Teszt Üzenet Küldése a Hálózatnak' : 'Send Test Broadcast Across Network'}
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={language === 'hu' ? 'Üzenet küldése az összes csatlakoztatott platformra...' : 'Broadcast message to all connected platforms...'}
                value={testMsg}
                onChange={e => setTestMsg(e.target.value)}
                className="flex-1 px-3 py-2 rounded bg-slate-800 border border-purple-500/30 text-sm text-white focus:outline-none focus:border-purple-500"
              />
              <Button
                onClick={() => {
                  if (!testMsg.trim()) return;
                  broadcastMutation.mutate({
                    sourcePlatform: 'raj-konzol-ui',
                    targetRoomId: 1,
                    senderName: 'Parázs (Hálózat)',
                    content: testMsg,
                    mode: 'insight',
                  });
                  setTestMsg('');
                }}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {language === 'hu' ? 'Szinkronizálás' : 'Broadcast'}
              </Button>
            </div>
          </div>

          {/* Sync Activity Stream */}
          <div>
            <h3 className="text-sm font-semibold text-purple-300 mb-2">
              {language === 'hu' ? 'Valós Idejű Szinkronizációs Napló' : 'Real-Time Sync Activity Log'}
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {syncLogs.length === 0 ? (
                <p className="text-xs text-purple-400 italic">
                  {language === 'hu' ? 'Még nincsenek szinkronizált események ebben a munkamenetben.' : 'No synchronized events in this session yet.'}
                </p>
              ) : (
                syncLogs.map((log: any) => (
                  <div key={log.id} className="text-xs p-2 rounded bg-slate-800/80 border border-purple-500/10 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-cyan-300">[{log.sourcePlatform}]</span>{' '}
                      <span className="text-purple-200">{log.senderName}:</span> {log.content}
                    </div>
                    <span className="text-purple-400 text-[10px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
