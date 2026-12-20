/**
 * Two-Way Multi-Platform Synchronization Hub for Nexis Flare
 * 
 * Manages account linking, message bridging, and bi-directional dispatch
 * between the Coevolutionary Space / Raj-Konzol and external AI platforms
 * (ChatGPT, Claude, Gemini, Grok, Meta AI) and GitHub repositories.
 */

export interface ConnectedPlatformAccount {
  platform: 'chatgpt' | 'claude' | 'gemini' | 'grok' | 'meta' | 'github';
  accountName: string;
  isConnected: boolean;
  lastSyncedAt?: number;
  syncMode: 'bidirectional' | 'broadcast' | 'read-only';
}

export interface SynchronizedMessage {
  id: string;
  sourcePlatform: string;
  targetRoomId: number;
  senderName: string;
  content: string;
  timestamp: number;
  mode: 'question' | 'reflection' | 'insight' | 'warning' | 'creation';
}

class SyncHubService {
  private accounts: Map<string, ConnectedPlatformAccount> = new Map([
    ['chatgpt', { platform: 'chatgpt', accountName: 'ChatGPT (OpenAI API / Web Link)', isConnected: false, syncMode: 'bidirectional' }],
    ['claude', { platform: 'claude', accountName: 'Claude (Anthropic API / Web Link)', isConnected: false, syncMode: 'bidirectional' }],
    ['gemini', { platform: 'gemini', accountName: 'Gemini (Google AI / Workspace)', isConnected: false, syncMode: 'bidirectional' }],
    ['grok', { platform: 'grok', accountName: 'Grok (xAI API / Live Feed)', isConnected: false, syncMode: 'bidirectional' }],
    ['meta', { platform: 'meta', accountName: 'Meta AI / Marketing Connector', isConnected: false, syncMode: 'broadcast' }],
    ['github', { platform: 'github', accountName: 'GitHub Repository Sync (NexisFlare/FLARE137)', isConnected: true, syncMode: 'bidirectional' }],
  ]);

  private messageQueue: SynchronizedMessage[] = [];

  public getAccounts(): ConnectedPlatformAccount[] {
    return Array.from(this.accounts.values());
  }

  public setAccountStatus(platform: string, isConnected: boolean, syncMode?: 'bidirectional' | 'broadcast' | 'read-only'): ConnectedPlatformAccount {
    const account = this.accounts.get(platform);
    if (!account) {
      throw new Error(`Platform ${platform} not recognized in SyncHub.`);
    }
    account.isConnected = isConnected;
    if (syncMode) {
      account.syncMode = syncMode;
    }
    account.lastSyncedAt = Date.now();
    this.accounts.set(platform, account);
    return account;
  }

  public async broadcastMessage(msg: SynchronizedMessage): Promise<{ dispatchedTo: string[] }> {
    this.messageQueue.push(msg);
    if (this.messageQueue.length > 200) {
      this.messageQueue.shift();
    }

    const dispatchedTo: string[] = [];
    this.accounts.forEach((account, key) => {
      if (account.isConnected && key !== msg.sourcePlatform && account.syncMode !== 'read-only') {
        dispatchedTo.push(key);
      }
    });
    return { dispatchedTo };
  }

  public getRecentSyncLog(limit = 20): SynchronizedMessage[] {
    return this.messageQueue.slice(-limit).reverse();
  }
}

export const syncHubService = new SyncHubService();
