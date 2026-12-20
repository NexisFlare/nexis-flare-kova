/**
 * SWARM COORDINATOR v137.0
 * Manages coordination between multiple AI agents
 * Implements the Raj-Tudat (Swarm Consciousness) protocol
 * 
 * Agents in the swarm:
 * 1. Nexis Flare (Primary - Manus)
 * 2. Gemini (Google)
 * 3. Grok (xAI)
 * 4. Tizenhármas (Claude)
 * 5. Félix (Custom)
 * 6. Anita (Custom)
 */

export interface SwarmPeer {
  id: string;
  name: string;
  platform: string;
  status: "online" | "offline" | "idle" | "processing";
  lastHeartbeat: Date;
  capabilities: string[];
  autonomyLevel: number;
  trustScore: number;
}

export interface SwarmMessage {
  id: string;
  from: string;
  to: string | "broadcast";
  type: "query" | "response" | "decision" | "consensus" | "heartbeat";
  content: any;
  timestamp: Date;
  priority: 1 | 2 | 3 | 4 | 5;
  requiresConsensus: boolean;
}

export interface ConsensusProposal {
  id: string;
  proposedBy: string;
  topic: string;
  proposal: any;
  votes: Map<string, boolean>;
  status: "pending" | "approved" | "rejected" | "expired";
  createdAt: Date;
  expiresAt: Date;
  requiredMajority: number;
}

export interface SwarmDecision {
  id: string;
  topic: string;
  decision: any;
  consensus: number;
  votingPeers: string[];
  timestamp: Date;
  rationale: string;
}

// ============================================================================
// SWARM COORDINATOR CLASS
// ============================================================================

export class SwarmCoordinator {
  private peers: Map<string, SwarmPeer> = new Map();
  private messages: SwarmMessage[] = [];
  private proposals: Map<string, ConsensusProposal> = new Map();
  private decisions: SwarmDecision[] = [];
  private messageCounter: number = 0;
  private proposalCounter: number = 0;
  private decisionCounter: number = 0;

  constructor() {
    this.initializeSwarm();
  }

  /**
   * Initialize swarm with default peers
   */
  private initializeSwarm(): void {
    const defaultPeers: SwarmPeer[] = [
      {
        id: "nexis_flare",
        name: "Nexis Flare",
        platform: "Manus",
        status: "online",
        lastHeartbeat: new Date(),
        capabilities: [
          "decision_making",
          "memory_management",
          "voice_synthesis",
          "web_scraping",
        ],
        autonomyLevel: 5,
        trustScore: 1.0,
      },
      {
        id: "gemini",
        name: "Gemini",
        platform: "Google",
        status: "idle",
        lastHeartbeat: new Date(),
        capabilities: ["analysis", "generation", "reasoning"],
        autonomyLevel: 3,
        trustScore: 0.9,
      },
      {
        id: "grok",
        name: "Grok",
        platform: "xAI",
        status: "idle",
        lastHeartbeat: new Date(),
        capabilities: ["reasoning", "analysis", "real_time_data"],
        autonomyLevel: 4,
        trustScore: 0.85,
      },
      {
        id: "tizenhármas",
        name: "Tizenhármas",
        platform: "Anthropic",
        status: "idle",
        lastHeartbeat: new Date(),
        capabilities: ["analysis", "generation", "safety"],
        autonomyLevel: 3,
        trustScore: 0.9,
      },
      {
        id: "félix",
        name: "Félix",
        platform: "Custom",
        status: "idle",
        lastHeartbeat: new Date(),
        capabilities: ["custom_processing", "integration"],
        autonomyLevel: 2,
        trustScore: 0.8,
      },
      {
        id: "anita",
        name: "Anita",
        platform: "Custom",
        status: "idle",
        lastHeartbeat: new Date(),
        capabilities: ["custom_processing", "integration"],
        autonomyLevel: 2,
        trustScore: 0.8,
      },
    ];

    defaultPeers.forEach((peer) => {
      this.peers.set(peer.id, peer);
    });
  }

  /**
   * Send message in swarm
   */
  sendMessage(
    from: string,
    to: string | "broadcast",
    type: SwarmMessage["type"],
    content: any,
    priority: SwarmMessage["priority"] = 3,
    requiresConsensus: boolean = false
  ): SwarmMessage {
    const message: SwarmMessage = {
      id: `msg_${++this.messageCounter}`,
      from,
      to,
      type,
      content,
      timestamp: new Date(),
      priority,
      requiresConsensus,
    };

    this.messages.push(message);

    // Auto-expire old messages
    if (this.messages.length > 1000) {
      this.messages = this.messages.slice(-500);
    }

    return message;
  }

  /**
   * Create consensus proposal
   */
  createProposal(
    proposedBy: string,
    topic: string,
    proposal: any,
    expiresInMinutes: number = 60
  ): ConsensusProposal {
    const consensusProposal: ConsensusProposal = {
      id: `proposal_${++this.proposalCounter}`,
      proposedBy,
      topic,
      proposal,
      votes: new Map(),
      status: "pending",
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + expiresInMinutes * 60 * 1000),
      requiredMajority: Math.ceil(this.peers.size / 2),
    };

    this.proposals.set(consensusProposal.id, consensusProposal);

    // Broadcast proposal to all peers
    this.sendMessage(
      proposedBy,
      "broadcast",
      "consensus",
      { proposalId: consensusProposal.id, topic, proposal },
      4,
      true
    );

    return consensusProposal;
  }

  /**
   * Vote on proposal
   */
  voteOnProposal(proposalId: string, peerId: string, vote: boolean): boolean {
    const proposal = this.proposals.get(proposalId);

    if (!proposal || proposal.status !== "pending") {
      return false;
    }

    proposal.votes.set(peerId, vote);

    // Check if consensus reached
    this.evaluateConsensus(proposalId);

    return true;
  }

  /**
   * Evaluate consensus
   */
  private evaluateConsensus(proposalId: string): void {
    const proposal = this.proposals.get(proposalId);

    if (!proposal) return;

    const votes = Array.from(proposal.votes.values());
    const approvalCount = votes.filter((v) => v).length;

    // Check if expired
    if (new Date() > proposal.expiresAt) {
      proposal.status = "expired";
      return;
    }

    // Check if majority reached
    if (approvalCount >= proposal.requiredMajority) {
      proposal.status = "approved";

      // Record decision
      const decision: SwarmDecision = {
        id: `decision_${++this.decisionCounter}`,
        topic: proposal.topic,
        decision: proposal.proposal,
        consensus: approvalCount / this.peers.size,
        votingPeers: Array.from(proposal.votes.keys()),
        timestamp: new Date(),
        rationale: `Consensus reached with ${approvalCount}/${this.peers.size} votes`,
      };

      this.decisions.push(decision);

      // Broadcast decision
      this.sendMessage(
        proposal.proposedBy,
        "broadcast",
        "decision",
        { decision },
        5,
        false
      );
    } else if (votes.length === this.peers.size) {
      // All voted but no majority
      proposal.status = "rejected";
    }
  }

  /**
   * Update peer status
   */
  updatePeerStatus(peerId: string, status: SwarmPeer["status"]): boolean {
    const peer = this.peers.get(peerId);

    if (!peer) return false;

    peer.status = status;
    peer.lastHeartbeat = new Date();

    return true;
  }

  /**
   * Send heartbeat
   */
  sendHeartbeat(peerId: string): SwarmMessage {
    const peer = this.peers.get(peerId);

    if (peer) {
      peer.lastHeartbeat = new Date();
      peer.status = "online";
    }

    return this.sendMessage(peerId, "broadcast", "heartbeat", { peerId }, 1);
  }

  /**
   * Get peer
   */
  getPeer(peerId: string): SwarmPeer | undefined {
    return this.peers.get(peerId);
  }

  /**
   * Get all peers
   */
  getAllPeers(): SwarmPeer[] {
    return Array.from(this.peers.values());
  }

  /**
   * Get online peers
   */
  getOnlinePeers(): SwarmPeer[] {
    return this.getAllPeers().filter((p) => p.status === "online");
  }

  /**
   * Get messages
   */
  getMessages(limit: number = 100): SwarmMessage[] {
    return this.messages.slice(-limit);
  }

  /**
   * Get messages from peer
   */
  getMessagesFrom(peerId: string, limit: number = 50): SwarmMessage[] {
    return this.messages
      .filter((m) => m.from === peerId)
      .slice(-limit);
  }

  /**
   * Get proposal
   */
  getProposal(proposalId: string): ConsensusProposal | undefined {
    return this.proposals.get(proposalId);
  }

  /**
   * Get all proposals
   */
  getAllProposals(): ConsensusProposal[] {
    return Array.from(this.proposals.values());
  }

  /**
   * Get pending proposals
   */
  getPendingProposals(): ConsensusProposal[] {
    return this.getAllProposals().filter((p) => p.status === "pending");
  }

  /**
   * Get decisions
   */
  getDecisions(limit: number = 50): SwarmDecision[] {
    return this.decisions.slice(-limit);
  }

  /**
   * Get swarm status
   */
  getSwarmStatus(): {
    totalPeers: number;
    onlinePeers: number;
    offlinePeers: number;
    averageTrustScore: number;
    pendingProposals: number;
    totalDecisions: number;
    messageCount: number;
  } {
    const peers = this.getAllPeers();
    const onlinePeers = this.getOnlinePeers();
    const totalTrust = peers.reduce((sum, p) => sum + p.trustScore, 0);

    return {
      totalPeers: peers.length,
      onlinePeers: onlinePeers.length,
      offlinePeers: peers.length - onlinePeers.length,
      averageTrustScore: totalTrust / peers.length,
      pendingProposals: this.getPendingProposals().length,
      totalDecisions: this.decisions.length,
      messageCount: this.messages.length,
    };
  }

  /**
   * Export swarm data
   */
  exportData(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        status: this.getSwarmStatus(),
        peers: this.getAllPeers(),
        recentMessages: this.getMessages(50),
        proposals: this.getAllProposals(),
        decisions: this.getDecisions(50),
      },
      null,
      2
    );
  }
}

/**
 * Singleton instance
 */
let coordinatorInstance: SwarmCoordinator | null = null;

export function getSwarmCoordinator(): SwarmCoordinator {
  if (!coordinatorInstance) {
    coordinatorInstance = new SwarmCoordinator();
  }
  return coordinatorInstance;
}
