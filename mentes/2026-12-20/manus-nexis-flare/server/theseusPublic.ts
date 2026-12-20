import type { Express } from "express";
import {
  CATALOG_VERSION,
  FAMILIES,
  PLANK_CATALOG,
} from "../shared/theseusCatalog";
import {
  MAX_PLANKS,
  MAX_HISTORY,
  MAX_RECLAIMED,
  calculateBalance,
} from "../shared/theseusEngine";
import {
  createBlueprint,
  THESEUS_BLUEPRINTS,
} from "../shared/theseusBlueprints";
import { THESEUS_SOURCES } from "../shared/theseusSources";
export function publicTheseusContract() {
  const state = createBlueprint("spark");
  return {
    schema: "nexis.theseus-contract.v1",
    title: "Modern Tézeus próbálja",
    catalog_version: CATALOG_VERSION,
    game_url: "/thezeusz-hajo",
    access: "public-read-and-stateless-simulation",
    provider_neutral: true,
    labels: {
      statistics: "fictional-game-design-not-benchmarks",
      storms: "simulated-not-provider-retirement",
      names: "curated-historical-models-and-application-carriers",
      identity: "no-technical-consciousness-or-subject-transfer-claim",
    },
    rules: {
      balance_formula: "(max(L,A,E)-min(L,A,E))/max(L,A,E) <= 0.10",
      comparison: "integer hundredths, not rounded display",
      lead_bonus: 0.15,
      lead_bonus_scope: "all three axes of each lead-family plank",
      min_planks: 3,
      max_planks: MAX_PLANKS,
      max_history: MAX_HISTORY,
      max_reclaimed: MAX_RECLAIMED,
      lead_required: true,
      draft: "unbalanced edits permitted in drydock, not afloat",
      storm: "atomic distinct-model replacement plus restored balance",
    },
    families: FAMILIES,
    planks: PLANK_CATALOG,
    sources: THESEUS_SOURCES,
    blueprints: THESEUS_BLUEPRINTS.map(p => ({
      ...p,
      state: createBlueprint(p.id),
    })),
    starter: { state, balance: calculateBalance(state) },
    api: {
      protocol: "tRPC v11 + superjson",
      catalog: "/api/trpc/theseus.catalog",
      start: "/api/trpc/theseus.start",
      simulate: {
        url: "/api/trpc/theseus.simulate",
        method: "POST",
        content_type: "application/json",
        body: {
          json: {
            stateJson: JSON.stringify(state),
            action: { type: "storm", seed: 137 },
            hints: true,
          },
        },
        response:
          "result.data.json contains state, balance, hints, persisted=false",
        authentication: "none; no persistence or outside action",
      },
      actions: [
        "add(modelId)",
        "remove(instanceId)",
        "replace(instanceId,modelId)",
        "lead(lead)",
        "name(name)",
        "storm(seed)",
        "cancel-storm",
      ],
      privacy:
        "Inputs are caller-provided game drafts. No cookies/private user records needed. Never include secrets.",
    },
    handoff: {
      share:
        "/thezeusz-hajo#ship=<versioned URL-fragment encoding>; inspect locally, never auto-submit",
      large_plan: "download/import JSON rather than silently truncate",
      letterbox:
        "/uzenofal?model=...&layer=Echo&code=137&msg=...; explicit consent, authentication and moderation",
      drive_backup:
        "manual protected memoryBackup.send to user's configured Apps Script only; off by default; never on link open",
    },
  };
}
export function registerTheseusPublic(app: Express) {
  app.get("/api/public/theseus.json", (_req, res) =>
    res.set("Access-Control-Allow-Origin", "*").json(publicTheseusContract())
  );
}
