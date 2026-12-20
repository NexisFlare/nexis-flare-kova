import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "../_core/trpc";
import {
  FAMILIES,
  PLANK_CATALOG,
  type FamilyId,
} from "../../shared/theseusCatalog";
import {
  applyGameAction,
  calculateBalance,
  createGame,
  suggestMoves,
  validateGameState,
  type GameAction,
} from "../../shared/theseusEngine";
import {
  createBlueprint,
  THESEUS_BLUEPRINTS,
} from "../../shared/theseusBlueprints";

const lead = z.enum(FAMILIES.map(f => f.id) as [FamilyId, ...FamilyId[]]);
export const theseusActionInput = z.discriminatedUnion("type", [
  z.object({ type: z.literal("add"), modelId: z.string().max(128) }).strict(),
  z
    .object({ type: z.literal("remove"), instanceId: z.string().max(128) })
    .strict(),
  z
    .object({
      type: z.literal("replace"),
      instanceId: z.string().max(128),
      modelId: z.string().max(128),
    })
    .strict(),
  z.object({ type: z.literal("lead"), lead }).strict(),
  z.object({ type: z.literal("name"), name: z.string().max(160) }).strict(),
  z
    .object({ type: z.literal("storm"), seed: z.number().int().safe() })
    .strict(),
  z.object({ type: z.literal("cancel-storm") }).strict(),
]);
function safe<T>(fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: e instanceof Error ? e.message : "Hibás hajóterv.",
    });
  }
}
// No user records, model invocations, persistence, publication or external writes.
export const theseusRouter = router({
  catalog: publicProcedure.query(() => ({
    families: FAMILIES,
    planks: PLANK_CATALOG,
    blueprints: THESEUS_BLUEPRINTS,
  })),
  start: publicProcedure
    .input(
      z
        .object({
          lead: lead.optional(),
          blueprint: z.string().max(30).optional(),
        })
        .strict()
        .optional()
    )
    .query(({ input }) =>
      safe(() => {
        const state = input?.blueprint
          ? createBlueprint(input.blueprint)
          : createGame(input?.lead);
        return { state, balance: calculateBalance(state) };
      })
    ),
  simulate: publicProcedure
    .input(
      z
        .object({
          stateJson: z.string().max(400_000),
          action: theseusActionInput.optional(),
          hints: z.boolean().default(false),
        })
        .strict()
    )
    .mutation(({ input }) =>
      safe(() => {
        const state = validateGameState(JSON.parse(input.stateJson));
        const next = input.action
          ? applyGameAction(state, input.action as GameAction)
          : state;
        return {
          state: next,
          balance: calculateBalance(next),
          hints: input.hints ? suggestMoves(next, 3) : [],
          persisted: false as const,
          external_model_called: false as const,
        };
      })
    ),
});
