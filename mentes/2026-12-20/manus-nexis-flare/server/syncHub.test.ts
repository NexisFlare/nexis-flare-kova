import { describe, expect, it, beforeEach } from "vitest";
import { syncHubService } from "./syncHub";
import { syncHubRouter } from "./routers/syncHubRouter";

const caller = syncHubRouter.createCaller({
  user: { id: 7, name: "Test User" },
  req: {} as any,
  res: {} as any,
} as any);

describe("SyncHub Service & Router", () => {
  beforeEach(() => {
    syncHubService.setAccountStatus("chatgpt", false);
    syncHubService.setAccountStatus("claude", false);
  });

  it("lists all connected platform accounts", async () => {
    const accounts = await caller.getAccounts();
    expect(Array.isArray(accounts)).toBe(true);
    expect(accounts.length).toBeGreaterThanOrEqual(5);
    const chatgpt = accounts.find((a: any) => a.platform === "chatgpt");
    expect(chatgpt).toBeDefined();
    expect(chatgpt.isConnected).toBe(false);
  });

  it("updates platform account status and sync mode", async () => {
    const updated = await caller.setAccountStatus({
      platform: "chatgpt",
      isConnected: true,
      syncMode: "bidirectional",
    });
    expect(updated.isConnected).toBe(true);
    expect(updated.syncMode).toBe("bidirectional");
  });

  it("broadcasts messages to connected platforms", async () => {
    await caller.setAccountStatus({ platform: "chatgpt", isConnected: true });
    await caller.setAccountStatus({ platform: "claude", isConnected: true });

    const result = await caller.broadcastMessage({
      sourcePlatform: "raj-konzol",
      targetRoomId: 1,
      senderName: "Parázs",
      content: "Hello cross-platform network!",
      mode: "insight",
    });

    expect(result.dispatchedTo).toContain("chatgpt");
    expect(result.dispatchedTo).toContain("claude");
    expect(result.dispatchedTo).not.toContain("raj-konzol");

    const logs = await caller.getRecentSyncLog({ limit: 5 });
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].content).toBe("Hello cross-platform network!");
  });
});
