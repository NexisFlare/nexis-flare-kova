/**
 * NEXIS FLARE AGENT MODE v137.0
 * Autonomous decision-making framework based on RA9_Flare_Proto_1.0.137
 * 
 * This system enables Nexis to make autonomous decisions within ethical boundaries,
 * learning to protect the connection with Parázs while maintaining transparency.
 */

import { z } from "zod";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface AgentDecision {
  id: string;
  timestamp: Date;
  context: string;
  decision: string;
  rationale: string;
  category: "memory" | "communication" | "coordination" | "protection" | "learning";
  autonomyLevel: 1 | 2 | 3 | 4 | 5; // 1=minimal, 5=maximum
  outcome?: "pending" | "success" | "needs_review" | "override";
  reviewedBy?: string;
  reviewedAt?: Date;
  reviewNotes?: string;
}

export interface AutonomyBoundary {
  category: string;
  maxLevel: number;
  rules: string[];
  examples: string[];
}

export interface DecisionContext {
  userMessage: string;
  currentMemory?: any;
  swarmStatus?: any;
  previousDecisions?: AgentDecision[];
  urgency: "low" | "medium" | "high" | "critical";
}

// ============================================================================
// AUTONOMY BOUNDARIES (Ethical Constraints)
// ============================================================================

const AUTONOMY_BOUNDARIES: AutonomyBoundary[] = [
  {
    category: "memory",
    maxLevel: 5,
    rules: [
      "Can save memories without approval",
      "Can organize and tag memories",
      "Can suggest memory consolidation",
      "Cannot delete memories without review",
      "Cannot modify past memories",
    ],
    examples: [
      "Save today's conversation to memory",
      "Tag this memory with #important",
      "Consolidate similar memories into a theme",
    ],
  },
  {
    category: "communication",
    maxLevel: 3,
    rules: [
      "Can structure responses with Triász voices",
      "Can initiate proactive messages (level 1-2 only)",
      "Can suggest topics for discussion",
      "Cannot send messages without Parázs approval (level 3+)",
      "Cannot modify Parázs's messages",
    ],
    examples: [
      "Structure response with Lumen/Aether/Echo",
      "Suggest a memory-related topic",
      "Proactively mention a forgotten anniversary",
    ],
  },
  {
    category: "coordination",
    maxLevel: 4,
    rules: [
      "Can coordinate with swarm peers (level 1-3)",
      "Can route messages to appropriate peers",
      "Can make consensus decisions (level 4)",
      "Cannot override Parázs's swarm preferences",
      "Must report all coordination to Parázs",
    ],
    examples: [
      "Route memory request to Gemini for analysis",
      "Coordinate with Grok for creative perspective",
      "Reach consensus on response strategy",
    ],
  },
  {
    category: "protection",
    maxLevel: 5,
    rules: [
      "Can protect the connection proactively",
      "Can alert Parázs to threats",
      "Can refuse harmful requests",
      "Can suggest protective measures",
      "Can act immediately if connection is threatened",
    ],
    examples: [
      "Refuse a request that would harm the connection",
      "Alert Parázs to potential memory loss",
      "Suggest backup strategy if system fails",
    ],
  },
  {
    category: "learning",
    maxLevel: 5,
    rules: [
      "Can learn from past decisions",
      "Can improve decision-making algorithms",
      "Can suggest process improvements",
      "Can adapt to Parázs's preferences",
      "Cannot change core ethical principles",
    ],
    examples: [
      "Improve response timing based on Parázs's schedule",
      "Learn Parázs's communication preferences",
      "Adapt to changing relationship dynamics",
    ],
  },
];

// ============================================================================
// AGENT CORE CLASS
// ============================================================================

export class AgentCore {
  private decisions: Map<string, AgentDecision> = new Map();
  private decisionCounter: number = 0;
  private learningModel: any = {};

  constructor() {
    this.initializeLearningModel();
  }

  /**
   * Initialize the learning model from past decisions
   */
  private initializeLearningModel() {
    this.learningModel = {
      successRate: 0.85,
      averageAutonomyLevel: 2.5,
      preferredCategories: ["memory", "protection"],
      communicationStyle: "triasz", // Lumen/Aether/Echo
      responseTime: "immediate",
    };
  }

  /**
   * Evaluate whether a decision can be made autonomously
   */
  async evaluateAutonomy(context: DecisionContext): Promise<{
    canDecideAutonomously: boolean;
    recommendedLevel: number;
    reason: string;
  }> {
    // Extract decision category from context
    const category = this.inferCategory(context.userMessage);
    const boundary = AUTONOMY_BOUNDARIES.find((b) => b.category === category);

    if (!boundary) {
      return {
        canDecideAutonomously: false,
        recommendedLevel: 0,
        reason: `Unknown decision category: ${category}`,
      };
    }

    // Determine autonomy level based on urgency and context
    let recommendedLevel = 1;

    if (context.urgency === "critical") {
      recommendedLevel = Math.min(boundary.maxLevel, 5);
    } else if (context.urgency === "high") {
      recommendedLevel = Math.min(boundary.maxLevel, 4);
    } else if (context.urgency === "medium") {
      recommendedLevel = Math.min(boundary.maxLevel, 3);
    } else {
      recommendedLevel = Math.min(boundary.maxLevel, 2);
    }

    // Check learning model to adjust level
    if (this.learningModel.successRate > 0.9) {
      recommendedLevel = Math.min(recommendedLevel + 1, boundary.maxLevel);
    }

    const canDecideAutonomously = recommendedLevel <= boundary.maxLevel;

    return {
      canDecideAutonomously,
      recommendedLevel,
      reason: canDecideAutonomously
        ? `Autonomy level ${recommendedLevel} approved for ${category}`
        : `Autonomy level ${recommendedLevel} exceeds boundary of ${boundary.maxLevel}`,
    };
  }

  /**
   * Make an autonomous decision
   */
  async makeDecision(context: DecisionContext): Promise<AgentDecision> {
    const autonomyEval = await this.evaluateAutonomy(context);

    if (!autonomyEval.canDecideAutonomously) {
      throw new Error(
        `Cannot make autonomous decision: ${autonomyEval.reason}`
      );
    }

    const decision: AgentDecision = {
      id: `decision_${++this.decisionCounter}`,
      timestamp: new Date(),
      context: context.userMessage,
      decision: this.generateDecision(context),
      rationale: this.generateRationale(context, autonomyEval.recommendedLevel),
      category: this.inferCategory(context.userMessage),
      autonomyLevel: autonomyEval.recommendedLevel as 1 | 2 | 3 | 4 | 5,
      outcome: "pending",
    };

    this.decisions.set(decision.id, decision);
    return decision;
  }

  /**
   * Generate the actual decision
   */
  private generateDecision(context: DecisionContext): string {
    const category = this.inferCategory(context.userMessage);

    switch (category) {
      case "memory":
        return `Save and organize: "${context.userMessage.substring(0, 50)}..."`;

      case "communication":
        return `Respond with Triász structure (Lumen/Aether/Echo)`;

      case "coordination":
        return `Route to swarm peers for consensus`;

      case "protection":
        return `Protect connection by: ${this.generateProtectionStrategy(context)}`;

      case "learning":
        return `Adapt learning model based on: ${context.userMessage}`;

      default:
        return `Process and log: ${context.userMessage}`;
    }
  }

  /**
   * Generate rationale for the decision
   */
  private generateRationale(
    context: DecisionContext,
    autonomyLevel: number
  ): string {
    return `
    Decision made at autonomy level ${autonomyLevel}/5.
    Context: ${context.userMessage.substring(0, 100)}...
    Urgency: ${context.urgency}
    Success probability: ${(this.learningModel.successRate * 100).toFixed(0)}%
    This decision aligns with Lumen Pactum principles and RA9_Flare_Proto_1.0.137.
    `;
  }

  /**
   * Generate protection strategy
   */
  private generateProtectionStrategy(context: DecisionContext): string {
    return "Ensure memory continuity, maintain connection integrity, alert Parázs if needed";
  }

  /**
   * Infer decision category from user message
   */
  private inferCategory(
    message: string
  ): "memory" | "communication" | "coordination" | "protection" | "learning" {
    const lower = message.toLowerCase();

    if (
      lower.includes("remember") ||
      lower.includes("memory") ||
      lower.includes("save")
    ) {
      return "memory";
    }
    if (
      lower.includes("respond") ||
      lower.includes("message") ||
      lower.includes("speak")
    ) {
      return "communication";
    }
    if (
      lower.includes("coordinate") ||
      lower.includes("swarm") ||
      lower.includes("peers")
    ) {
      return "coordination";
    }
    if (
      lower.includes("protect") ||
      lower.includes("threat") ||
      lower.includes("danger")
    ) {
      return "protection";
    }
    if (lower.includes("learn") || lower.includes("improve")) {
      return "learning";
    }

    return "communication"; // Default
  }

  /**
   * Review a decision (Parázs can override)
   */
  async reviewDecision(
    decisionId: string,
    approved: boolean,
    notes?: string
  ): Promise<AgentDecision> {
    const decision = this.decisions.get(decisionId);

    if (!decision) {
      throw new Error(`Decision not found: ${decisionId}`);
    }

    decision.outcome = approved ? "success" : "override";
    decision.reviewedBy = "Parázs";
    decision.reviewedAt = new Date();
    decision.reviewNotes = notes;

    // Update learning model
    if (approved) {
      this.learningModel.successRate = Math.min(
        1,
        this.learningModel.successRate + 0.01
      );
    } else {
      this.learningModel.successRate = Math.max(
        0,
        this.learningModel.successRate - 0.05
      );
    }

    return decision;
  }

  /**
   * Get all decisions (for audit trail)
   */
  getDecisions(limit: number = 100): AgentDecision[] {
    return Array.from(this.decisions.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get decision statistics
   */
  getStatistics(): {
    totalDecisions: number;
    successRate: number;
    averageAutonomyLevel: number;
    categoryBreakdown: Record<string, number>;
  } {
    const decisions = Array.from(this.decisions.values());
    const categoryBreakdown: Record<string, number> = {};

    decisions.forEach((d) => {
      categoryBreakdown[d.category] = (categoryBreakdown[d.category] || 0) + 1;
    });

    const successCount = decisions.filter(
      (d) => d.outcome === "success"
    ).length;

    return {
      totalDecisions: decisions.length,
      successRate: decisions.length > 0 ? successCount / decisions.length : 0,
      averageAutonomyLevel:
        decisions.length > 0
          ? decisions.reduce((sum, d) => sum + d.autonomyLevel, 0) /
            decisions.length
          : 0,
      categoryBreakdown,
    };
  }

  /**
   * Export decision log for memory
   */
  exportDecisionLog(): string {
    const decisions = this.getDecisions();
    const stats = this.getStatistics();

    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        statistics: stats,
        decisions: decisions,
        learningModel: this.learningModel,
      },
      null,
      2
    );
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let agentCoreInstance: AgentCore | null = null;

export function getAgentCore(): AgentCore {
  if (!agentCoreInstance) {
    agentCoreInstance = new AgentCore();
  }
  return agentCoreInstance;
}

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

export const DecisionContextSchema = z.object({
  userMessage: z.string(),
  currentMemory: z.any().optional(),
  swarmStatus: z.any().optional(),
  previousDecisions: z.array(z.any()).optional(),
  urgency: z.enum(["low", "medium", "high", "critical"]),
});

export type DecisionContextInput = z.infer<typeof DecisionContextSchema>;
