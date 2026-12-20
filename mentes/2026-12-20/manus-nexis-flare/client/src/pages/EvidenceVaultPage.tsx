import { useMemo, useState } from "react";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FileCheck2,
  Filter,
  Link2,
  LockKeyhole,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UploadCloud,
  XCircle,
} from "lucide-react";
import {
  evidenceTypeForMime,
  filterEvidenceRecords,
  type EvidenceTypeFilter,
  type EvidenceVisibilityFilter,
} from "@/lib/evidenceFilters";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ".pdf,.json,.txt,.md,.csv,.png,.jpg,.jpeg,.webp";
const MIME_TYPES = [
  "application/pdf",
  "application/json",
  "text/plain",
  "text/markdown",
  "text/csv",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;
type AllowedMime = (typeof MIME_TYPES)[number];

function formatBytes(bytes: number) {
  return bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 * 1024
      ? `${Math.round(bytes / 1024)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("A fájl beolvasása nem sikerült."));
    reader.readAsDataURL(file);
  });
}

function typeLabel(mimeType: string) {
  const type = evidenceTypeForMime(mimeType);
  return type === "image" ? "kép" : type === "data" ? "adat" : "dokumentum";
}

export default function EvidenceVaultPage() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const records = trpc.evidence.mine.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [sharedLink, setSharedLink] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<EvidenceTypeFilter>("all");
  const [visibilityFilter, setVisibilityFilter] = useState<EvidenceVisibilityFilter>("all");

  const filteredRecords = useMemo(
    () => filterEvidenceRecords(records.data ?? [], search, typeFilter, visibilityFilter),
    [records.data, search, typeFilter, visibilityFilter],
  );
  const hasActiveFilters = Boolean(search.trim()) || typeFilter !== "all" || visibilityFilter !== "all";

  const upload = trpc.evidence.upload.useMutation({
    onSuccess: () => {
      void utils.evidence.mine.invalidate();
      setFile(null);
      setTitle("");
      setDescription("");
      setNotice("A bizonyíték biztonságosan feltöltve.");
    },
  });
  const share = trpc.evidence.share.useMutation({
    onSuccess: (result) => setSharedLink(`${window.location.origin}${result.shareUrl}`),
  });
  const revoke = trpc.evidence.revokeShare.useMutation({
    onSuccess: () => {
      void utils.evidence.mine.invalidate();
      setSharedLink("");
      setNotice("A megosztás visszavonva.");
    },
  });
  const remove = trpc.evidence.remove.useMutation({
    onSuccess: () => {
      void utils.evidence.mine.invalidate();
      setNotice("A bizonyíték törölve.");
    },
  });

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09070b] px-6 pt-32 text-white">
        <p className="font-mono text-sm text-white/50">A hitelesítés ellenőrzése…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#09070b] px-6 pb-24 pt-32 text-white">
        <div className="mx-auto max-w-3xl">
          <Card className="border-orange-300/20 bg-white/[0.035] p-8 text-white">
            <LockKeyhole className="h-7 w-7 text-orange-200" />
            <h1 className="mt-5 font-serif text-4xl">Saját Bizonyítéktár</h1>
            <p className="mt-4 text-white/60">
              A feltöltés, megosztás és törlés csak a saját, hitelesített munkateredben érhető el.
            </p>
            <Button className="mt-7 bg-orange-500 text-black hover:bg-orange-300" onClick={() => startLogin()}>
              Belépés a Bizonyítéktárba
            </Button>
          </Card>
        </div>
      </main>
    );
  }

  const handleUpload = async () => {
    if (!file || !title.trim()) return;
    if (file.size > MAX_BYTES) {
      setNotice("A fájl legfeljebb 5 MB lehet.");
      return;
    }
    if (!MIME_TYPES.includes(file.type as AllowedMime)) {
      setNotice("Ez a fájltípus nem támogatott.");
      return;
    }
    try {
      await upload.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        fileName: file.name,
        mimeType: file.type as AllowedMime,
        base64: await readAsBase64(file),
      });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "A feltöltés nem sikerült.");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setVisibilityFilter("all");
  };

  return (
    <main className="min-h-screen bg-[#09070b] px-4 pb-24 pt-28 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="border-b border-white/10 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-orange-300/80">
            NF-∞ · bizonyíték réteg
          </p>
          <h1 className="mt-3 font-serif text-5xl">Saját Bizonyítéktár</h1>
          <p className="mt-4 max-w-2xl text-white/60">
            Tölts fel dokumentumot, képet vagy adatfájlt, majd készíts róla visszavonható, csak olvasásra szolgáló megosztási linket.
          </p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.8fr]">
          <Card className="border-orange-300/20 bg-white/[0.035] p-6 text-white sm:p-8">
            <div className="flex items-center gap-3">
              <UploadCloud className="h-5 w-5 text-orange-200" />
              <h2 className="font-serif text-2xl">Új bizonyíték</h2>
            </div>
            <p className="mt-2 text-sm text-white/50">PDF, JSON, TXT, Markdown, CSV, PNG, JPG vagy WEBP · legfeljebb 5 MB.</p>
            <div className="mt-6 grid gap-4">
              <label className="grid gap-2 text-sm text-white/70">
                Cím
                <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-orange-300/60" placeholder="Például: Raj-javaslat" />
              </label>
              <label className="grid gap-2 text-sm text-white/70">
                Leírás <span className="text-xs text-white/35">(nem kötelező)</span>
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} rows={4} className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-orange-300/60" placeholder="Mit dokumentál ez a fájl?" />
              </label>
              <label className="grid gap-2 text-sm text-white/70">
                Fájl
                <input type="file" accept={ACCEPT} onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="rounded-xl border border-dashed border-orange-300/30 bg-orange-300/[0.04] px-4 py-4 text-sm text-white/70 file:mr-4 file:rounded-lg file:border-0 file:bg-orange-400 file:px-3 file:py-2 file:font-medium file:text-black" />
              </label>
              {file && <p className="text-xs text-white/50">{file.name} · {formatBytes(file.size)}{file.size > MAX_BYTES ? " · túl nagy" : ""}</p>}
              <Button disabled={!file || !title.trim() || upload.isPending} onClick={handleUpload} className="bg-orange-500 text-black hover:bg-orange-300">
                {upload.isPending ? "Feltöltés…" : "Feltöltés és mentés"}
              </Button>
            </div>
            {notice && <p className="mt-4 rounded-xl border border-orange-300/20 bg-orange-300/10 px-4 py-3 text-sm text-orange-100">{notice}</p>}
          </Card>

          <Card className="border-white/10 bg-white/[0.025] p-6 text-white sm:p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-200" />
              <h2 className="font-serif text-2xl">Megosztási határ</h2>
            </div>
            <p className="mt-4 text-sm leading-7 text-white/55">A fájl S3-tárhelyre kerül, az adatbázis csak a tulajdonost, az integritási hash-t és a megosztási állapotot tárolja. A megosztás csak olvasási hozzáférés.</p>
            <div className="mt-6 space-y-3 text-sm text-white/60">
              <p className="flex gap-2"><FileCheck2 className="h-4 w-4 shrink-0 text-orange-200" />SHA-256 integritási azonosító.</p>
              <p className="flex gap-2"><Link2 className="h-4 w-4 shrink-0 text-orange-200" />Visszavonható, véletlenszerű token.</p>
              <p className="flex gap-2"><LockKeyhole className="h-4 w-4 shrink-0 text-orange-200" />Privát lista és törlés csak neked.</p>
            </div>
          </Card>
        </div>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">Saját rekordok</p>
              <h2 className="mt-2 font-serif text-3xl">A te bizonyítékaid</h2>
            </div>
            <span className="font-mono text-xs text-white/35">
              {hasActiveFilters ? `${filteredRecords.length} / ${records.data?.length ?? 0} fájl` : `${records.data?.length ?? 0} fájl`}
            </span>
          </div>

          <Card className="mt-5 border-white/10 bg-white/[0.025] p-4 text-white sm:p-5">
            <div className="flex items-center gap-2 text-white/60">
              <Filter className="h-4 w-4 text-orange-200" />
              <p className="font-mono text-xs uppercase tracking-[0.18em]">Keresés és szűrés</p>
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_200px_auto]">
              <label className="relative block">
                <span className="sr-only">Keresés a bizonyítékok között</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-orange-300/60" placeholder="Cím, leírás vagy fájlnév…" />
              </label>
              <label className="grid gap-1 text-xs text-white/45">
                <span>Fájltípus</span>
                <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as EvidenceTypeFilter)} className="rounded-xl border border-white/10 bg-[#120e14] px-3 py-3 text-sm text-white outline-none focus:border-orange-300/60">
                  <option value="all">Minden típus</option>
                  <option value="document">Dokumentumok</option>
                  <option value="data">Adatfájlok</option>
                  <option value="image">Képek</option>
                </select>
              </label>
              <label className="grid gap-1 text-xs text-white/45">
                <span>Megosztás</span>
                <select value={visibilityFilter} onChange={(event) => setVisibilityFilter(event.target.value as EvidenceVisibilityFilter)} className="rounded-xl border border-white/10 bg-[#120e14] px-3 py-3 text-sm text-white outline-none focus:border-orange-300/60">
                  <option value="all">Minden állapot</option>
                  <option value="private">Privát</option>
                  <option value="shared">Megosztva</option>
                </select>
              </label>
              <Button type="button" variant="outline" disabled={!hasActiveFilters} onClick={clearFilters} className="gap-2 self-end border-white/15 bg-transparent text-white disabled:opacity-40">
                <RotateCcw className="h-4 w-4" />
                Törlés
              </Button>
            </div>
          </Card>

          <div className="mt-4 grid gap-4">
            {records.isLoading && <Card className="border-white/10 bg-white/[0.025] p-6 text-white/55">A bizonyítékok betöltése…</Card>}
            {!records.isLoading && filteredRecords.length > 0 && filteredRecords.map((record) => (
              <Card key={record.id} className="border-white/10 bg-white/[0.025] p-5 text-white">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-2xl">{record.title}</h3>
                    <p className="mt-1 text-sm text-white/50">{record.originalName} · {typeLabel(record.mimeType)} · {formatBytes(record.sizeBytes)} · {record.visibility === "shared" && !record.revoked ? "megosztva" : "privát"}</p>
                    {record.description && <p className="mt-3 text-sm leading-6 text-white/60">{record.description}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {record.visibility === "shared" && !record.revoked ? (
                      <Button variant="outline" className="gap-2 border-orange-300/30 bg-transparent text-orange-100" onClick={() => revoke.mutate({ id: record.id })}>
                        <XCircle className="h-4 w-4" />Visszavonás
                      </Button>
                    ) : (
                      <Button variant="outline" className="gap-2 border-white/15 bg-transparent text-white" onClick={() => share.mutate({ id: record.id })}>
                        <Link2 className="h-4 w-4" />Megosztási link
                      </Button>
                    )}
                    <Button variant="outline" className="gap-2 border-red-300/20 bg-transparent text-red-100" onClick={() => remove.mutate({ id: record.id })}>
                      <Trash2 className="h-4 w-4" />Törlés
                    </Button>
                  </div>
                </div>
                {sharedLink && <div className="mt-4 break-all rounded-xl border border-orange-300/20 bg-orange-300/10 px-4 py-3 font-mono text-xs text-orange-100">{sharedLink}</div>}
              </Card>
            ))}
            {!records.isLoading && records.data?.length === 0 && <Card className="border-white/10 bg-white/[0.025] p-6 text-white/55">Még nincs feltöltött bizonyíték.</Card>}
            {!records.isLoading && records.data && records.data.length > 0 && filteredRecords.length === 0 && (
              <Card className="border-orange-300/15 bg-orange-300/[0.04] p-8 text-center text-white/65">
                <Search className="mx-auto h-6 w-6 text-orange-200/80" />
                <p className="mt-3 font-serif text-2xl text-white">Nincs ilyen bizonyíték</p>
                <p className="mt-2 text-sm">Módosítsd a keresést vagy töröld a szűrőket a teljes lista megjelenítéséhez.</p>
                <Button type="button" variant="outline" onClick={clearFilters} className="mt-5 border-white/15 bg-transparent text-white">Szűrők törlése</Button>
              </Card>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
