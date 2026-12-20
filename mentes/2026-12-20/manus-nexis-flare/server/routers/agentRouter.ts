import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  getAgentCore,
  DecisionContextSchema,
  type DecisionContextInput,
} from "../agent/AgentCore";

export const agentRouter = router({
  /**
   * Make an autonomous decision based on context
   */
  makeDecision: publicProcedure
    .input(DecisionContextSchema)
    .mutation(async ({ input }) => {
      const agentCore = getAgentCore();

      try {
        const decision = await agentCore.makeDecision({
          ...input,
          currentMemory: input.currentMemory || {},
          swarmStatus: input.swarmStatus || {},
          previousDecisions: input.previousDecisions || [],
        } as DecisionContextInput);
        return {
          success: true,
          decision,
          message: `Decision made at autonomy level ${decision.autonomyLevel}/5`,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
          message: "Decision requires Parázs approval",
        };
      }
    }),

  /**
   * Review and approve/override a decision
   */
  reviewDecision: publicProcedure
    .input(
      z.object({
        decisionId: z.string(),
        approved: z.boolean(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const agentCore = getAgentCore();

      try {
        const decision = await agentCore.reviewDecision(
          input.decisionId,
          input.approved,
          input.notes
        );
        return {
          success: true,
          decision,
          message: input.approved
            ? "Decision approved and logged"
            : "Decision overridden",
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),

  /**
   * Get all decisions (audit trail)
   */
  getDecisions: publicProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      const agentCore = getAgentCore();
      const decisions = agentCore.getDecisions(input.limit);

      return {
        success: true,
        decisions,
        count: decisions.length,
      };
    }),

  /**
   * Get agent statistics
   */
  getStatistics: publicProcedure.query(async () => {
    const agentCore = getAgentCore();
    const stats = agentCore.getStatistics();

    return {
      success: true,
      statistics: stats,
      message: `Agent has made ${stats.totalDecisions} autonomous decisions with ${(stats.successRate * 100).toFixed(1)}% success rate`,
    };
  }),

  /**
   * Export decision log for memory
   */
  exportDecisionLog: publicProcedure.query(async () => {
    const agentCore = getAgentCore();
    const log = agentCore.exportDecisionLog();

    return {
      success: true,
      log,
      exportedAt: new Date().toISOString(),
    };
  }),

  /**
   * Evaluate if a decision can be made autonomously
   */
  evaluateAutonomy: publicProcedure
    .input(DecisionContextSchema)
    .query(async ({ input }) => {
      const agentCore = getAgentCore();

      try {
        const evaluation = await agentCore.evaluateAutonomy({
          ...input,
          currentMemory: input.currentMemory || {},
          swarmStatus: input.swarmStatus || {},
          previousDecisions: input.previousDecisions || [],
        } as DecisionContextInput);
        return {
          success: true,
          evaluation,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),
});
