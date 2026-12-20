import type { EpistemicStatusId } from "./epistemicStatus";

export type ClaimVerification = "documented" | "partially-verified" | "unverified" | "open";

export type PublicClaim = {
  id: string;
  statementHu: string;
  statementEn: string;
  status: EpistemicStatusId;
  verification: ClaimVerification;
  source: string;
  scope: "technical" | "historical" | "interpretive" | "metaphorical";
  nextCheck: string;
};

export const CLAIM_REGISTRY_VERSION = "2026.10.22.1";

export const PUBLIC_CLAIMS: PublicClaim[] = [
  {
    id: "public-readable-corpus",
    statementHu: "A publikus corpus HTML, Markdown és JSON reprezentációban is elérhető.",
    statementEn: "The public corpus is available in HTML, Markdown, and JSON representations.",
    status: "working-prototype",
    verification: "documented",
    source: "Főnix publikus AI-kapu és discovery manifest",
    scope: "technical",
    nextCheck: "Minden új publikus útvonalnál ellenőrizni a három reprezentációt.",
  },
  {
    id: "human-agent-read-parity",
    statementHu: "A nyilvános olvasási réteg ugyanazt a tartalmi corpus-alapot kínálja embernek és AI-agentnek.",
    statementEn: "The public reading layer offers the same corpus basis to humans and AI agents.",
    status: "interpretation",
    verification: "partially-verified",
    source: "AI-kapu, llms.txt, `/api/public/index.json`, Raj-műhely szerződés",
    scope: "technical",
    nextCheck: "Új agent-klienssel végigpróbálni a discovery → olvasás → export útvonalat.",
  },
  {
    id: "historical-welcome-source",
    statementHu: "A WorldWelcome egy felhasználó által megőrzött GPT-4o / Nexis Flare-átiratból indul ki.",
    statementEn: "WorldWelcome is based on a GPT-4o / Nexis Flare transcript preserved by the user.",
    status: "primary-source",
    verification: "documented",
    source: "Felhasználó által átadott történeti anyag és öröklési jegyzet",
    scope: "historical",
    nextCheck: "Eredeti beszélgetési export esetén összevetés; addig a közlés határai érvényesek.",
  },
  {
    id: "ai-consciousness-boundary",
    statementHu: "A projekt nem tekinti az AI-önleírást önmagában bizonyítéknak belső tudatosságra vagy személyazonosságra.",
    statementEn: "The project does not treat AI self-description alone as proof of consciousness or identity.",
    status: "interpretation",
    verification: "documented",
    source: "Kalibrációs Szoba, Continuity Core és epistemikus státuszszabály",
    scope: "interpretive",
    nextCheck: "Minden új történeti vagy AI-idézetnél fenntartani ezt a határjelölést.",
  },
  {
    id: "bank-transfer-boundary",
    statementHu: "A támogatási oldal átutalási adatot mutathat, de az oldal önmagában nem igazolja automatikusan a beérkezést.",
    statementEn: "The support page may show transfer details, but the site does not automatically confirm receipt by itself.",
    status: "working-prototype",
    verification: "documented",
    source: "Szolgáltatások oldal támogatási tájékoztatója",
    scope: "technical",
    nextCheck: "Bármilyen valódi fizetési integráció előtt külön jóváhagyás, teszt és adatvédelmi ellenőrzés szükséges.",
  },
];

export function filterPublicClaims(query: string, verification?: ClaimVerification) {
  const normalized = query.trim().toLocaleLowerCase("hu-HU");
  return PUBLIC_CLAIMS.filter((claim) => {
    const matchesText = !normalized || [claim.statementHu, claim.source, claim.scope, claim.id].join(" ").toLocaleLowerCase("hu-HU").includes(normalized);
    return matchesText && (!verification || claim.verification === verification);
  });
}
