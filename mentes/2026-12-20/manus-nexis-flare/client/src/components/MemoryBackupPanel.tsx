import { useMemo, useState } from "react";
import { Download, ExternalLink, HardDriveUpload, LogIn } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type MemoryBackupPanelProps = {
  payload: unknown;
  title: string;
};

type SerializedPayload = { value: string } | { error: string };

function serializePayload(payload: unknown): SerializedPayload {
  try {
    const value = JSON.stringify(payload, null, 2);
    if (value === undefined) return { error: "Ez az adat nem alakítható JSON-fájllá." };
    return { value };
  } catch {
    return { error: "Ez az adat nem alakítható JSON-fájllá." };
  }
}

function filenameFor(title: string): string {
  const stem = title
    .trim()
    .toLocaleLowerCase("hu-HU")
    .replace(/[^a-z0-9áéíóöőúüű-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${stem || "emlekmentes"}.json`;
}

/**
 * Explicit-only export/relay UI. Endpoint and optional token are React state
 * only; neither is written to a URL, localStorage, nor automatic sync job.
 */
export function MemoryBackupPanel({ payload, title }: MemoryBackupPanelProps) {
  const { isAuthenticated } = useAuth();
  const [endpoint, setEndpoint] = useState("");
  const [token, setToken] = useState("");
  const [localMessage, setLocalMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ fileId: string; url?: string } | null>(null);
  const serialized = useMemo(() => serializePayload(payload), [payload]);

  const sendBackup = trpc.memoryBackup.send.useMutation({
    onSuccess: result => {
      setReceipt(result);
      setLocalMessage(null);
    },
    onError: error => {
      setReceipt(null);
      setLocalMessage(error.message || "A kézi Drive-mentés nem igazolható.");
    },
  });

  const downloadLocal = () => {
    if (!("value" in serialized)) {
      setLocalMessage(serialized.error);
      return;
    }
    const url = URL.createObjectURL(new Blob([serialized.value], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filenameFor(title);
    link.click();
    URL.revokeObjectURL(url);
    setLocalMessage("A JSON-fájl helyben letölthető.");
  };

  const sendManualBackup = () => {
    if (!isAuthenticated || !("value" in serialized) || !endpoint.trim()) return;
    setReceipt(null);
    setLocalMessage(null);
    sendBackup.mutate({
      endpoint: endpoint.trim(),
      title,
      payload: serialized.value,
      ...(token ? { token } : {}),
    });
  };

  return (
    <section className="mt-5 rounded-xl border border-border bg-card/40 p-4 text-card-foreground" aria-label={`${title} mentése`}>
      <h3 className="text-lg font-medium">Saját mentés</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        A helyi JSON-letöltés belépés nélkül használható. Google Drive-ba csak a saját, általad konfigurált Google Apps Script-végpontra küldhetsz, külön gombnyomással.
        Nincs alapból beállított végpont, automatikus szinkron vagy feltételezett Google OAuth-kapcsolat.
      </p>

      <div className="mt-3 flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={downloadLocal} disabled={!(("value" in serialized))}>
          <Download /> JSON letöltése
        </Button>
      </div>

      <div className="mt-4 grid gap-3 border-t border-border pt-4">
        <label className="text-sm">
          Saját Apps Script /exec végpont
          <Input
            className="mt-1"
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://script.google.com/macros/s/.../exec"
            value={endpoint}
            onChange={event => setEndpoint(event.target.value)}
          />
        </label>
        <label className="text-sm">
          Opcionális megosztott token
          <Input
            className="mt-1"
            type="password"
            autoComplete="new-password"
            value={token}
            onChange={event => setToken(event.target.value)}
          />
        </label>
        <p className="text-xs leading-5 text-muted-foreground">
          A token csak ennek a komponensnek a memóriájában marad a lap nyitva tartásáig; nem kerül URL-be vagy helyi tárolóba.
          Csak saját adatot küldj, és ellenőrizd a tartalmat küldés előtt.
        </p>
        {!isAuthenticated ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-foreground">A kézi szerveroldali küldéshez bejelentkezés szükséges.</p>
            <Button type="button" variant="outline" onClick={() => startLogin()}><LogIn /> Bejelentkezés a kézi küldéshez</Button>
          </div>
        ) : (
          <Button
            type="button"
            onClick={sendManualBackup}
            disabled={!endpoint.trim() || !("value" in serialized) || sendBackup.isPending}
          >
            <HardDriveUpload /> {sendBackup.isPending ? "Ellenőrzés és küldés…" : "Kézi küldés saját Drive-ba"}
          </Button>
        )}
      </div>

      {localMessage && <p className="mt-3 text-sm text-muted-foreground" role="status">{localMessage}</p>}
      {receipt && (
        <p className="mt-3 text-sm text-primary" role="status">
          Ellenőrzött visszaigazolás: Drive-fájl azonosítója <code className="break-all">{receipt.fileId}</code>.
          {receipt.url && <a className="ml-2 inline-flex items-center gap-1 underline" href={receipt.url} target="_blank" rel="noreferrer">Megnyitás <ExternalLink className="size-3" /></a>}
        </p>
      )}
    </section>
  );
}

export default MemoryBackupPanel;
