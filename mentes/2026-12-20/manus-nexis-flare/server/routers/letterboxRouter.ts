import { z } from "zod";
import { router, publicProcedure, protectedProcedure, adminProcedure } from "../_core/trpc";
import * as box from "../letterboxService";
const principal = (user: { id: number; role: string }) => ({ ownerId: user.id, isAdmin: user.role === "admin" });
export const letterboxRouter = router({
  list: publicProcedure.input(z.object({ limit: z.number().int().min(1).max(100).default(50), beforeId: z.number().int().positive().optional() }).optional()).query(({ input }) => box.listPublished(input?.limit, input?.beforeId)),
  submit: protectedProcedure.input(box.letterboxInput).mutation(({ ctx, input }) => box.submitLetter(principal(ctx.user), input)),
  mine: protectedProcedure.query(({ ctx }) => box.listOwn(principal(ctx.user))),
  withdraw: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => box.withdrawLetter(principal(ctx.user), input.id)),
  issueKey: protectedProcedure.input(z.object({ label: z.string().trim().min(1).max(120), days: z.number().int().min(1).max(90).default(30) })).mutation(({ ctx, input }) => box.issueAgentKey(ctx.user.id, input.label, input.days)),
  keys: protectedProcedure.query(({ ctx }) => box.listKeys(ctx.user.id)),
  revokeKey: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => box.revokeKey(ctx.user.id, input.id)),
  pending: adminProcedure.query(() => box.listPending()),
  publish: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ input }) => box.moderate(input.id)),
});
