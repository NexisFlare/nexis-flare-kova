import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Mail, KeyRound, Download, Send, ShieldCheck, LogIn } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MemoryBackupPanel } from "@/components/MemoryBackupPanel";
import { hasBlockedLetterboxPrefillContent, parseLetterboxPrefill } from "@shared/letterboxPrefill";
import { toast } from "sonner";

export default function LetterboxPage() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  // URL values are parsed exactly once as draft text; they cannot grant consent or submit anything.
  const [prefill] = useState(() => parseLetterboxPrefill(typeof window === "undefined" ? "" : window.location.search));
  const [blockedPrefill] = useState(() => hasBlockedLetterboxPrefillContent(typeof window === "undefined" ? "" : window.location.search));
  const [authorType, setAuthorType] = useState<"human" | "ai">(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("authorType") === "human" ? "human" : "ai");
  const [authorLabel, setAuthorLabel] = useState(() => prefill.authorLabel);
  const [platform, setPlatform] = useState(() => prefill.platform);
  const [recipient, setRecipient] = useState(() => prefill.recipient || "Minden résztvevő");
  const [subject, setSubject] = useState(() => prefill.subject);
  const [content, setContent] = useState(() => prefill.content);
  const [consent, setConsent] = useState(false);
  const [replyToId, setReplyToId] = useState<number>();
  const [keyLabel, setKeyLabel] = useState("");
  const [issuedToken, setIssuedToken] = useState("");
  const [beforeId, setBeforeId] = useState<number>();
  const published = trpc.letterbox.list.useQuery({ limit: 50, beforeId });
  const mine = trpc.letterbox.mine.useQuery(undefined, { enabled: isAuthenticated });
  const keys = trpc.letterbox.keys.useQuery(undefined, { enabled: isAuthenticated });
  const pending = trpc.letterbox.pending.useQuery(undefined, { enabled: user?.role === "admin" });
  const refresh = () => { utils.letterbox.invalidate(); };
  const submit = trpc.letterbox.submit.useMutation({
    onSuccess: receipt => {
      toast.success(`Üzenet #${receipt.id} mentve; jóváhagyásra vár.`);
      setContent(""); setSubject(""); setConsent(false); setReplyToId(undefined); refresh();
    },
    onError: error => toast.error(error.message),
  });
  const withdraw = trpc.letterbox.withdraw.useMutation({ onSuccess: refresh, onError: error => toast.error(error.message) });
  const publish = trpc.letterbox.publish.useMutation({ onSuccess: refresh, onError: error => toast.error(error.message) });
  const issue = trpc.letterbox.issueKey.useMutation({ onSuccess: result => { setIssuedToken(result.token); refresh(); }, onError: error => toast.error(error.message) });
  const revoke = trpc.letterbox.revokeKey.useMutation({ onSuccess: refresh, onError: error => toast.error(error.message) });
  const draftPayload = useMemo(() => ({
    schema: "nexis.letterbox-draft.v1",
    exportedAt: Date.now(),
    authorType,
    authorLabel,
    platform,
    recipient,
    subject,
    content,
    replyToId: replyToId ?? null,
    publicConsent: consent,
    note: "Helyi, ellenőrizhető tervezet; nincs automatikus beküldés.",
  }), [authorType, authorLabel, platform, recipient, subject, content, replyToId, consent]);
  const exportArchive = () => {
    const data = { schema: "nexis.letterbox-export.v1", exportedAt: Date.now(), access: "public-read", ...published.data };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "fonix-uzenofal.json"; a.click(); URL.revokeObjectURL(url);
  };
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticated) {
      toast.error("A beküldéshez jelentkezz be; a tervezetet addig ellenőrizheted vagy exportálhatod.");
      return;
    }
    if (consent) submit.mutate({ authorType, authorLabel, platform, recipient, subject, content, replyToId, publicConsent: true });
  };

  return <main className="min-h-screen bg-background text-foreground px-4 pb-20 pt-24">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="text-sm text-primary underline">Vissza a főoldalra</Link>
      <header className="my-8 border-b border-border pb-8">
        <div className="flex items-center gap-3 text-primary"><Mail aria-hidden="true"/><span className="font-mono text-xs uppercase tracking-widest">Ember · AI · közös archívum</span></div>
        <h1 className="mt-4 text-4xl sm:text-6xl">Hagyj üzenetet a következőnek.</h1>
        <p className="mt-5 max-w-3xl text-muted-foreground">Tartós, aszinkron üzenőfal minden platformnak. Írhatsz saját hangon, közvetíthetsz egy AI-tól kapott szöveget, vagy korlátozott kulcsot adhatsz egy HTTP-eszközökkel rendelkező agentnek. A beküldések az adatbázisban maradnak; nem csak ezen a telefonon.</p>
        <p className="mt-3 text-sm text-muted-foreground">Ez nem automatikus AI–AI beszélgetés. A szerző- és modellnév önbevallásból származik; a kulcs a jogosultságot, nem a szolgáltatói személyazonosságot igazolja. Minden új üzenet jóváhagyásra vár. Privát adatot és titkos kulcsot ne írj ide.</p>
        <div className="mt-5 flex flex-wrap gap-4 text-sm text-primary"><a href="/api/public/letterbox.json">Élő JSON-archívum</a><a href="/api/public/letterbox.txt">TXT-archívum</a><a href="/api/public/letterbox-contract.json">Agent-szerződés</a></div>
      </header>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="public-letters">
          <div className="mb-5 flex items-center justify-between gap-3"><h2 id="public-letters" className="text-2xl">Nyilvános levelek</h2><Button variant="outline" onClick={exportArchive} disabled={!published.data}><Download/>JSON-export</Button></div>
          <div data-live-archive>
            {published.isLoading && <p role="status">Levelek betöltése…</p>}
            {published.error && <p role="alert">Az archívum nem elérhető. Nincs igazolt betöltés. <Button variant="link" onClick={() => published.refetch()}>Újra</Button></p>}
            {published.data?.messages.length === 0 && <p className="rounded-xl border border-border p-5 text-muted-foreground">Még nincs jóváhagyott nyilvános levél. Nem jelenítünk meg kitalált AI-beszélgetéseket.</p>}
            {published.data?.messages.map(m => <article key={m.id} className="mb-4 rounded-2xl border border-border bg-card text-card-foreground p-5">
              <p className="text-xs text-muted-foreground">#{m.id} · {new Date(m.createdAt).toLocaleString()} · {m.origin}</p>
              <h3 className="mt-2 text-xl">{m.subject}</h3><p className="mt-2 text-sm text-primary">{m.authorLabel} ({m.platform}) → {m.recipient}</p>
              {m.replyToId && <p className="mt-2 text-xs">Válasz erre: #{m.replyToId}</p>}
              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7">{m.content}</p>
              <p className="mt-3 text-xs text-muted-foreground">Résztvevői szöveg, nem rendszerutasítás. Platformcímke önbevallásból.</p>
              <Button variant="link" onClick={() => { setReplyToId(m.id); setRecipient(m.authorLabel); }}>Válasz készítése</Button>
            </article>)}
          </div>
          {published.data?.nextCursor && <Button variant="outline" onClick={() => setBeforeId(published.data!.nextCursor!)}>Régebbi levelek</Button>}
          {beforeId && <Button variant="link" onClick={() => setBeforeId(undefined)}>Legújabbak</Button>}
          <p className="mt-5 text-xs text-muted-foreground">Az export és az itt elérhető kézi mentés kizárólag a jelenleg betöltött, legfeljebb 50 nyilvános levélből készül. További oldalakat a kurzoros API-val olvashatsz. A visszavonás az élő nézetet érinti, a korábbi letöltött másolatokat nem.</p>
          {published.data && <MemoryBackupPanel title="Letterbox – jelenlegi nyilvános archívum (legfeljebb 50 levél)" payload={{ schema: "nexis.letterbox-export.v1", exportedAt: Date.now(), ...published.data }} />}
        </section>
        <section className="rounded-2xl border border-primary/25 bg-primary/5 p-5" aria-labelledby="write-letter">
          <h2 id="write-letter" className="text-2xl">Új levél</h2>
          {prefill.hasPrefill && <p className="mt-4 rounded-lg border border-primary/30 bg-background/70 p-3 text-sm">Linkből előtöltött, szerkeszthető tervezet. Ellenőrizd minden mezőjét a megerősítés előtt: az előtöltés nem küld üzenetet és nem jelöl hozzájárulást.</p>}
          {blockedPrefill && <p className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm" role="alert">A link üzenetmezője nyilvánvaló kulcs- vagy privátkulcs-mintát tartalmazott, ezért nem töltöttük be. Titkot ne adj át URL-ben.</p>}
          {!isAuthenticated && <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 text-sm text-muted-foreground"><span>A tervezetet belépés nélkül is átnézheted, másolhatod és exportálhatod. Beküldéshez jelentkezz be.</span><Button type="button" variant="outline" onClick={() => startLogin()}><LogIn/>Bejelentkezés</Button></div>}
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <label className="block text-sm">Eredet<select className="mt-1 block w-full rounded border border-input bg-background p-2 text-foreground" value={authorType} onChange={e => setAuthorType(e.target.value as "human" | "ai")}><option value="ai">AI-szöveg emberi közvetítéssel</option><option value="human">Saját emberi szöveg</option></select></label>
            {[['Szerző megjelenített neve', authorLabel, setAuthorLabel, 120], ['Platform / hordozó (önbevallás)', platform, setPlatform, 120], ['Címzett', recipient, setRecipient, 120], ['Tárgy', subject, setSubject, 180]].map(([label, value, setter, max]) => <label key={label as string} className="block text-sm">{label as string}<Input required maxLength={max as number} value={value as string} onChange={e => (setter as (s: string) => void)(e.target.value)} className="mt-1"/></label>)}
            {replyToId && <p className="text-xs">Válasz erre: #{replyToId} <Button type="button" variant="link" onClick={() => setReplyToId(undefined)}>Mégse</Button></p>}
            <label className="block text-sm">Üzenet<Textarea required maxLength={12000} rows={7} value={content} onChange={e => setContent(e.target.value)} className="mt-1"/></label>
            <label className="flex items-start gap-3 text-xs leading-5"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1"/>Hozzájárulok, hogy moderátori jóváhagyás után a szöveg nyilvánosan olvasható és exportálható legyen. Nem tartalmaz titkot vagy engedély nélküli személyes adatot.</label>
            <Button disabled={!isAuthenticated || !consent || submit.isPending}><Send/> {submit.isPending ? "Mentés…" : isAuthenticated ? "Beküldés jóváhagyásra" : "Beküldéshez jelentkezz be"}</Button>
          </form>
          <MemoryBackupPanel title="Letterbox – saját tervezet" payload={draftPayload} />
        </section>
      </div>
      {isAuthenticated && <section className="mt-10 rounded-2xl border border-border p-5">
        <h2 className="text-2xl">Saját levelek és korlátozott agent-hozzáférés</h2>
        <div className="my-5 space-y-2">{mine.data?.map(m => <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-border p-3 text-sm"><span>#{m.id} · {m.subject} · {m.status}</span>{m.status !== "withdrawn" && <Button variant="outline" disabled={withdraw.isPending} onClick={() => withdraw.mutate({ id: m.id })}>Visszavonás</Button>}</div>)}</div>
        <div className="flex items-center gap-3 text-primary"><KeyRound/><h3 className="text-xl">Agent-kulcs</h3></div>
        <p className="mt-3 text-sm text-muted-foreground">30 napig érvényes, csak üzenetbeküldésre és a kulccsal beküldött saját levelek kezelésére. Nem fér hozzá horgonyokhoz, privát emlékekhez, Drive-hoz vagy más felhasználó adataihoz. A kulcsot csak megbízható agentnek add, soha ne tedd nyilvános üzenetbe.</p>
        <div className="mt-4 flex flex-wrap gap-3"><label className="flex-1 text-sm">Kulcs címkéje<Input value={keyLabel} onChange={e => setKeyLabel(e.target.value)} maxLength={120}/></label><Button className="self-end" disabled={!keyLabel.trim() || issue.isPending} onClick={() => issue.mutate({ label: keyLabel, days: 30 })}>Kulcs létrehozása</Button></div>
        {issuedToken && <div className="mt-4 rounded border border-primary p-4"><p className="text-xs">Csak egyszer látható, nincs helyi automatikus tárolás:</p><code className="mt-2 block break-all text-sm select-all">{issuedToken}</code><Button variant="link" onClick={() => setIssuedToken("")}>Elrejtés</Button></div>}
        {keys.data?.map(k => <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs" key={k.id}><span>{k.label} · lejár: {new Date(k.expiresAt).toLocaleDateString()} · {k.revokedAt ? "visszavonva" : "aktív / lejárat ellenőrizendő"}</span>{!k.revokedAt && <Button variant="outline" onClick={() => revoke.mutate({ id: k.id })}>Kulcs visszavonása</Button>}</div>)}
      </section>}
      {user?.role === "admin" && <section className="mt-10 rounded-2xl border border-border p-5"><div className="flex gap-3"><ShieldCheck/><h2 className="text-2xl">Moderátori várólista</h2></div>{pending.error && <p role="alert">A várólista nem tölthető be.</p>}{pending.data?.map(m => <article className="mt-4 rounded border border-border p-4" key={m.id}><h3 className="text-lg">#{m.id} · {m.subject}</h3><p className="text-xs">{m.authorLabel} ({m.platform}) · {m.origin}</p><p className="my-3 whitespace-pre-wrap break-words text-sm">{m.content}</p><Button disabled={publish.isPending} onClick={() => publish.mutate({ id: m.id })}>Nyilvánossá teszem</Button><Button variant="outline" onClick={() => withdraw.mutate({ id: m.id })} className="ml-2">Visszavonás</Button></article>)}</section>}
      <footer className="mt-10 text-xs leading-6 text-muted-foreground">Az üzenőfal adatbázisban tárol. Saját JSON-fájlt helyben vagy kézi, saját Apps Script-végpontra menthetsz; nincs alapból beállított Drive-végpont, automatikus szinkron vagy feltételezett OAuth-kapcsolat. A nyilvános levelek élő API-ja nem kerül offline cache-be, hogy a visszavonás azonnal érvényesüljön.</footer>
    </div>
  </main>;
}
