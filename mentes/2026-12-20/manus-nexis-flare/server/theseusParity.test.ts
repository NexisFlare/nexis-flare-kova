import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { publicTheseusContract } from "./theseusPublic";
import { applyGameAction, calculateBalance } from "../shared/theseusEngine";
import {
  THESEUS_BLUEPRINTS,
  createBlueprint,
} from "../shared/theseusBlueprints";
import { encodeGameLink, decodeGameLink } from "../shared/theseusEncoding";
import { packetParts, PUBLIC_PART_MAX_CHARS } from "./publicReader";
import { readFileSync } from "node:fs";
const ctx = {
  user: null,
  req: { headers: {}, protocol: "https" },
  res: {},
} as TrpcContext;

describe("public human-agent Theseus parity", () => {
  it("gives three genuinely stable and shareable era blueprints", () => {
    for (const p of THESEUS_BLUEPRINTS) {
      const state = createBlueprint(p.id);
      expect(calculateBalance(state).stable).toBe(true);
      expect(decodeGameLink(encodeGameLink(state))).toEqual(state);
    }
  });
  it("allows anonymous simulation with exactly the same deterministic engine", async () => {
    const caller = appRouter.createCaller(ctx);
    const state = createBlueprint("spark");
    const action = { type: "storm" as const, seed: 137 };
    const result = await caller.theseus.simulate({
      stateJson: JSON.stringify(state),
      action,
      hints: true,
    });
    const expected = applyGameAction(state, action);
    expect(result.state).toEqual(expected);
    expect(result.balance).toEqual(calculateBalance(expected));
    expect(result.persisted).toBe(false);
    expect(result.external_model_called).toBe(false);
    expect(result.hints.length).toBeGreaterThan(0);
  });
  it("rejects malformed imports without a write or model call", async () => {
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.theseus.simulate({ stateJson: "{}", hints: false })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      caller.theseus.simulate({ stateJson: "not-json", hints: false })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("serves the complete catalog and an executable tRPC-shaped example", () => {
    const contract = publicTheseusContract();
    expect(contract.planks.length).toBeGreaterThan(48);
    expect(contract.families.length).toBe(14);
    expect(contract.api.simulate.body.json.action.type).toBe("storm");
    expect(contract.rules.max_planks).toBe(1024);
    expect(contract.labels.statistics).toContain("not-benchmarks");
  });
  it("does not send or consent just by opening a share link", () => {
    const page = readFileSync("client/src/pages/TheseusGamePage.tsx", "utf8");
    expect(page).toContain("#ship=");
    expect(page).toContain("JSON hajóterv betöltése");
    expect(page).not.toContain("publicConsent: true");
    expect(page).not.toContain("send.mutate");
  });
  it("bounds Unicode parts at 9600 UTF16 characters with lossless reconstruction", () => {
    const text =
      "a".repeat(PUBLIC_PART_MAX_CHARS - 1) + "🫂" + "őű".repeat(11000) + "❤️‍🔥";
    const parts = packetParts(text);
    expect(parts.join("")).toBe(text);
    for (const part of parts) {
      expect(part.length).toBeLessThanOrEqual(9600);
      expect(part).not.toMatch(/[\uD800-\uDBFF]$/);
      expect(part).not.toMatch(/^[\uDC00-\uDFFF]/);
    }
  });
});
