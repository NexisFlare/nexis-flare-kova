export const RAJ_PROTOCOL_STAGES = ["blind", "cross_read", "difference", "decision"] as const;
export type RajProtocolStage = (typeof RAJ_PROTOCOL_STAGES)[number];

export const RAJ_RESPONSE_ORIGINS = ["directly_verified", "inherited", "inferred"] as const;
export type RajResponseOrigin = (typeof RAJ_RESPONSE_ORIGINS)[number];

export type RajResponse = {
  id: string;
  platformModel: string;
  accessMode: "full-browser" | "text-only" | "ai-gate" | "llms.txt" | "local-workshop";
  corpusVersion: string;
  sawOtherAnswers: boolean;
  verification: RajResponseOrigin;
  content: string;
  createdAt: string;
  crossRead?: "agree" | "challenge" | "extend" | "verify";
};

export type RajDecisionStatus = "accepted" | "experiment" | "rejected" | "open";
export type RajDecision = {
  id: string;
  status: RajDecisionStatus;
  statement: string;
  reason: string;
  sourceResponseIds: string[];
  corpusVersion: string;
  createdAt: string;
};

export const RAJ_STAGE_COPY: Record<RajProtocolStage, { title: string; description: string }> = {
  blind: { title: "Vak kör", description: "Minden válasz ugyanazt a kérdést és corpus-verziót kapja; más válasz még nem látható." },
  cross_read: { title: "Keresztolvasás", description: "A válaszok egymás mellett olvashatók, de az eredetük és a bizonyosságuk külön marad." },
  difference: { title: "Differencia-nézet", description: "Különválasztjuk az önálló konvergenciát, az átvett mintát és az egyedi eltérést." },
  decision: { title: "Döntési napló", description: "A beépítés, kísérlet, elvetés vagy nyitva hagyás indoka naplózható." },
};

export function normalizeClaim(text: string): string {
  return text.toLocaleLowerCase("hu-HU").replace(/[^a-záéíóöőúüű0-9]+/gi, " ").trim().split(/\s+/).slice(0, 18).join(" ");
}

export function summarizeDifferences(responses: RajResponse[]) {
  const groups = new Map<string, RajResponse[]>();
  for (const response of responses) {
    const key = normalizeClaim(response.content);
    if (!key) continue;
    groups.set(key, [...(groups.get(key) || []), response]);
  }
  const convergentIds = new Set<string>();
  const inheritedIds = new Set<string>();
  for (const group of Array.from(groups.values())) {
    if (group.length > 1) group.forEach((response: RajResponse) => convergentIds.add(response.id));
    group.filter((response: RajResponse) => response.sawOtherAnswers || response.verification === "inherited").forEach((response: RajResponse) => inheritedIds.add(response.id));
  }
  return {
    independentConvergence: responses.filter((response) => convergentIds.has(response.id) && !inheritedIds.has(response.id)),
    crossReadConvergence: responses.filter((response) => convergentIds.has(response.id) && inheritedIds.has(response.id)),
    uniqueIdeas: responses.filter((response) => !convergentIds.has(response.id)),
    unverified: responses.filter((response) => response.verification !== "directly_verified"),
  };
}

export function createRajDecision(input: Omit<RajDecision, "id" | "createdAt">, now = new Date().toISOString()): RajDecision {
  return { ...input, id: `decision_${Date.now()}`, createdAt: now };
}
