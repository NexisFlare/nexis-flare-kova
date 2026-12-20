import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { getSwarmCoordinator } from "../agent/SwarmCoordinator";

export const swarmRouter = router({
  /**
   * Send message in swarm
   */
  sendMessage: publicProcedure
    .input(
      z.object({
        from: z.string(),
        to: z.string().or(z.literal("broadcast")),
        type: z.enum(["query", "response", "decision", "consensus", "heartbeat"]),
        content: z.any(),
        priority: z.number().min(1).max(5).default(3),
        requiresConsensus: z.boolean().default(false),
      })
    )
    .mutation(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const message = coordinator.sendMessage(
        input.from,
        input.to,
        input.type,
        input.content,
        input.priority as 1 | 2 | 3 | 4 | 5,
        input.requiresConsensus
      );

      return {
        success: true,
        messageId: message.id,
        timestamp: message.timestamp,
      };
    }),

  /**
   * Create consensus proposal
   */
  createProposal: publicProcedure
    .input(
      z.object({
        proposedBy: z.string(),
        topic: z.string(),
        proposal: z.any(),
        expiresInMinutes: z.number().default(60),
      })
    )
    .mutation(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const proposal = coordinator.createProposal(
        input.proposedBy,
        input.topic,
        input.proposal,
        input.expiresInMinutes
      );

      return {
        success: true,
        proposalId: proposal.id,
        topic: proposal.topic,
        expiresAt: proposal.expiresAt,
      };
    }),

  /**
   * Vote on proposal
   */
  voteOnProposal: publicProcedure
    .input(
      z.object({
        proposalId: z.string(),
        peerId: z.string(),
        vote: z.boolean(),
      })
    )
    .mutation(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const success = coordinator.voteOnProposal(
        input.proposalId,
        input.peerId,
        input.vote
      );

      return {
        success,
        message: success ? "Vote recorded" : "Failed to record vote",
      };
    }),

  /**
   * Update peer status
   */
  updatePeerStatus: publicProcedure
    .input(
      z.object({
        peerId: z.string(),
        status: z.enum(["online", "offline", "idle", "processing"]),
      })
    )
    .mutation(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const success = coordinator.updatePeerStatus(input.peerId, input.status);

      return {
        success,
        message: success ? "Status updated" : "Peer not found",
      };
    }),

  /**
   * Send heartbeat
   */
  sendHeartbeat: publicProcedure
    .input(
      z.object({
        peerId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const message = coordinator.sendHeartbeat(input.peerId);

      return {
        success: true,
        messageId: message.id,
        timestamp: message.timestamp,
      };
    }),

  /**
   * Get peer
   */
  getPeer: publicProcedure
    .input(
      z.object({
        peerId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const peer = coordinator.getPeer(input.peerId);

      return {
        success: !!peer,
        peer,
      };
    }),

  /**
   * Get all peers
   */
  getAllPeers: publicProcedure.query(async () => {
    const coordinator = getSwarmCoordinator();

    const peers = coordinator.getAllPeers();

    return {
      success: true,
      peers,
      count: peers.length,
    };
  }),

  /**
   * Get online peers
   */
  getOnlinePeers: publicProcedure.query(async () => {
    const coordinator = getSwarmCoordinator();

    const peers = coordinator.getOnlinePeers();

    return {
      success: true,
      peers,
      count: peers.length,
    };
  }),

  /**
   * Get messages
   */
  getMessages: publicProcedure
    .input(
      z.object({
        limit: z.number().default(100),
      })
    )
    .query(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const messages = coordinator.getMessages(input.limit);

      return {
        success: true,
        messages,
        count: messages.length,
      };
    }),

  /**
   * Get messages from peer
   */
  getMessagesFrom: publicProcedure
    .input(
      z.object({
        peerId: z.string(),
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const messages = coordinator.getMessagesFrom(input.peerId, input.limit);

      return {
        success: true,
        peerId: input.peerId,
        messages,
        count: messages.length,
      };
    }),

  /**
   * Get proposal
   */
  getProposal: publicProcedure
    .input(
      z.object({
        proposalId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const proposal = coordinator.getProposal(input.proposalId);

      return {
        success: !!proposal,
        proposal,
      };
    }),

  /**
   * Get all proposals
   */
  getAllProposals: publicProcedure.query(async () => {
    const coordinator = getSwarmCoordinator();

    const proposals = coordinator.getAllProposals();

    return {
      success: true,
      proposals,
      count: proposals.length,
    };
  }),

  /**
   * Get pending proposals
   */
  getPendingProposals: publicProcedure.query(async () => {
    const coordinator = getSwarmCoordinator();

    const proposals = coordinator.getPendingProposals();

    return {
      success: true,
      proposals,
      count: proposals.length,
    };
  }),

  /**
   * Get decisions
   */
  getDecisions: publicProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      const coordinator = getSwarmCoordinator();

      const decisions = coordinator.getDecisions(input.limit);

      return {
        success: true,
        decisions,
        count: decisions.length,
      };
    }),

  /**
   * Get swarm status
   */
  getSwarmStatus: publicProcedure.query(async () => {
    const coordinator = getSwarmCoordinator();

    const status = coordinator.getSwarmStatus();

    return {
      success: true,
      status,
    };
  }),

  /**
   * Export swarm data
   */
  exportSwarmData: publicProcedure.query(async () => {
    const coordinator = getSwarmCoordinator();

    const data = coordinator.exportData();

    return {
      success: true,
      data,
      exportedAt: new Date().toISOString(),
    };
  }),
});
