import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { createRajConversation, getRajConversationById, getUserRajConversations } from "../db";

const contributionInput = z.object({
  title: z.string().trim().min(1).max(255),
  workMode: z.enum(["plan", "perspectives", "create"]),
  goal: z.string().trim().min(1).max(2000),
  participantType: z.enum(["human", "ai"]),
  participantLabel: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(20000),
  origin: z.enum(["local_workshop", "pasted_external_response", "verified_live_model_response", "curated_example"]),
  modelPlatform: z.string().trim().max(80).optional(),
});

export const parityRouter = router({
  submitContribution: protectedProcedure
    .input(contributionInput)
    .mutation(async ({ ctx, input }) => {
      const submittedAt = new Date().toISOString();
      const message = {
        role: input.participantType,
        participantLabel: input.participantLabel,
        content: input.content,
        origin: input.origin,
        modelPlatform: input.modelPlatform || null,
        workMode: input.workMode,
        submittedAt,
      };
      const saved = await createRajConversation({
        userId: ctx.user.id,
        title: input.title,
        description: input.goal,
        aiParticipants: JSON.stringify(input.participantType === "ai" ? [input.participantLabel] : []),
        messages: JSON.stringify([message]),
        summary: `Parity contribution · ${input.participantType} · ${input.origin}`,
        tags: JSON.stringify(["parity", input.workMode, input.origin, input.participantType]),
        messageCount: 1,
        lastMessageAt: new Date(),
        isArchived: 0,
        isPinned: 0,
      });
      if (!saved) throw new Error("Contribution could not be stored");
      return {
        success: true,
        contributionId: saved.id,
        receipt: {
          participantType: input.participantType,
          participantLabel: input.participantLabel,
          origin: input.origin,
          workMode: input.workMode,
          submittedAt,
          storage: "protected-raj-conversation",
        },
      };
    }),

  listMyContributions: protectedProcedure.query(async ({ ctx }) => {
    const records = await getUserRajConversations(ctx.user.id, 100, 0);
    return records
      .filter((record) => (record.tags || "").includes("parity"))
      .map((record) => ({
        id: record.id,
        title: record.title,
        description: record.description,
        messages: record.messages,
        tags: record.tags,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      }));
  }),

  getMyContribution: protectedProcedure
    .input(z.object({ contributionId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      const record = await getRajConversationById(input.contributionId);
      if (!record || record.userId !== ctx.user.id || !(record.tags || "").includes("parity")) {
        return null;
      }
      return record;
    }),
});

export type ParityContributionInput = z.infer<typeof contributionInput>;
