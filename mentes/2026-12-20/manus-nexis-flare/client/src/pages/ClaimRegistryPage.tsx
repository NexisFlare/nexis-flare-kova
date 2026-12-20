import { useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EpistemicStatusBadge } from "@/components/EpistemicStatusBadge";
import { CLAIM_REGISTRY_VERSION, PUBLIC_CLAIMS, filterPublicClaims, type ClaimVerification } from "@shared/claimRegistry";

const verificationLabels: Record<ClaimVerification, string> = {
  documented: "Dokumentált",
  "partially-verified": "Részben ellenőrzött",
  unverified: "Nem ellenőrzött",
  open: "Nyitott",
};

export default function ClaimRegistryPage() {
  const [query, setQuery] = useState("");
  const [verification, setVerification] = useState<ClaimVerification | "">("");
  const claims = useMemo(() => filterPublicClaims(query, verification || undefined), [query, verification]);

  return <main className="min-h-screen bg-background px-4 py-12 text-foreground md:px-8">
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2"><Badge variant="outline" className="border-primary/40 text-primary">CLAIM REGISTRY</Badge><Badge variant="secondary">v{CLAIM_REGISTRY_VERSION}</Badge></div>
        <h1 className="text-4xl font-bold md:text-6xl">Állítások, források, nyitott kérdések</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">Egy közös, ember- és AI-olvasható nyilvántartás arról, hogy egy publikus állítás milyen réteghez tartozik, mi a forrása, és mi maradt még ellenőrizendő. A státusz nem hitelességi osztályzat.</p>
      </header>

      <Card className="space-y-4 border-primary/20 p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <label className="relative"><span className="sr-only">Állítás keresése</span><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Keresés állításban vagy forrásban…" /></label>
          <label><span className="sr-only">Ellenőrzési állapot szűrése</span><select value={verification} onChange={(event) => setVerification(event.target.value as ClaimVerification | "")} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Minden ellenőrzési állapot</option>{Object.entries(verificationLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        </div>
        <p className="text-sm text-muted-foreground">{claims.length} / {PUBLIC_CLAIMS.length} publikus állítás látható</p>
      </Card>

      <section aria-label="Publikus állítások" className="grid gap-4 lg:grid-cols-2">{claims.map((claim) => <Card key={claim.id} className="space-y-4 border-border/70 p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap gap-2"><EpistemicStatusBadge status={claim.status} /><Badge variant="outline">{verificationLabels[claim.verification]}</Badge></div><span className="font-mono text-xs text-muted-foreground">{claim.id}</span></div><p className="text-lg leading-7">{claim.statementHu}</p><div className="grid gap-3 text-sm"><div><p className="text-muted-foreground">Forrás</p><p>{claim.source}</p></div><div><p className="text-muted-foreground">Hatókör</p><p>{claim.scope}</p></div><div><p className="text-muted-foreground">Következő ellenőrzés</p><p>{claim.nextCheck}</p></div></div></Card>)}</section>

      {claims.length === 0 && <Card className="p-8 text-center"><p className="font-semibold">Nincs találat.</p><p className="mt-2 text-sm text-muted-foreground">Próbálj más keresőkifejezést vagy töröld az állapotszűrőt.</p></Card>}
      <Card className="flex gap-3 border-amber-500/20 bg-amber-500/5 p-5"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" /><p className="text-sm text-muted-foreground">A registry publikus állításokat tartalmaz. Nem közöl privát beszélgetést, banki adatot, OAuth-munkamenetet vagy más felhasználó rekordját. A történeti és AI-önleíró forrásoknál a forrás állítása és a platform technikai ténye külön marad.</p></Card>
    </div>
  </main>;
}
