import { useEffect, useState } from "react";
import { Download, Globe2, RefreshCw, ShieldCheck, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

type IntegrityReport = {
  generated_at: string;
  route_count: number;
  manifest_sha256: string;
  sitemap_sha256: string;
  routes_match: boolean;
};

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export function OfflineContinuityPanel() {
  const [online, setOnline] = useState(() => typeof navigator === "undefined" ? true : navigator.onLine);
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [report, setReport] = useState<IntegrityReport | null>(null);
  const [reportState, setReportState] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    const prompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const installedHandler = () => {
      setInstalled(true);
      setInstallEvent(null);
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    window.addEventListener("beforeinstallprompt", prompt);
    window.addEventListener("appinstalled", installedHandler);
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    fetch("/discovery-integrity.json", { headers: { Accept: "application/json" } })
      .then((response) => response.ok ? response.json() as Promise<IntegrityReport> : Promise.reject(new Error("integrity unavailable")))
      .then((value) => { setReport(value); setReportState("ready"); })
      .catch(() => setReportState("unavailable"));
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("beforeinstallprompt", prompt);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  return (
    <section aria-labelledby="offline-panel-title" className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-xl shadow-black/10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {online ? <Wifi className="mt-1 h-5 w-5 text-emerald-400" aria-hidden="true" /> : <WifiOff className="mt-1 h-5 w-5 text-amber-400" aria-hidden="true" />}
          <div>
            <h2 id="offline-panel-title" className="font-serif text-2xl text-white">Folytonosság útközben</h2>
            <p className="mt-1 font-mono text-xs leading-5 text-white/60">
              {online ? "Online kapcsolat aktív; a publikus olvasási réteg frissíthető." : "Offline mód: a korábban mentett publikus continuity-réteg továbbra is olvasható."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {installEvent && !installed && <Button size="sm" variant="secondary" onClick={install}><Download className="h-4 w-4" /> Telepítés</Button>}
          <Button size="sm" variant="outline" onClick={() => window.location.reload()}><RefreshCw className="h-4 w-4" /> Frissítés</Button>
        </div>
      </div>
      <div className="mt-5 grid gap-3 text-xs sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-black/15 p-3">
          <div className="flex items-center gap-2 font-mono uppercase tracking-[0.16em] text-orange-300"><ShieldCheck className="h-4 w-4" /> Discovery-integritás</div>
          <p className="mt-2 font-mono leading-5 text-white/55">
            {reportState === "ready" && report ? `${report.route_count} publikus útvonal · ${report.routes_match ? "egyező" : "eltérő"} route-készlet` : reportState === "loading" ? "Jelentés betöltése…" : "A jelentés most nem érhető el."}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/15 p-3">
          <div className="flex items-center gap-2 font-mono uppercase tracking-[0.16em] text-orange-300"><Globe2 className="h-4 w-4" /> Telepítési állapot</div>
          <p className="mt-2 font-mono leading-5 text-white/55">{installed ? "A Főnix telepítve van ezen az eszközön." : installEvent ? "A böngésző felajánlja a kezdőképernyős telepítést." : "Mobilon a böngésző menüjéből is telepíthető, ha támogatott."}</p>
        </div>
      </div>
    </section>
  );
}
