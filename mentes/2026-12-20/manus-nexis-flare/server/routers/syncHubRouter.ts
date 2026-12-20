/**
 * tRPC Router for Multi-Platform Synchronization Hub
 */

import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { syncHubService } from "../syncHub";

export const syncHubRouter = router({
  getAccounts: protectedProcedure.query(async () => {
    return syncHubService.getAccounts();
  }),

  setAccountStatus: protectedProcedure
    .input(
      z.object({
        platform: z.string(),
        isConnected: z.boolean(),
        syncMode: z.enum(["bidirectional", "broadcast", "read-only"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      return syncHubService.setAccountStatus(input.platform, input.isConnected, input.syncMode);
    }),

  broadcastMessage: protectedProcedure
    .input(
      z.object({
        sourcePlatform: z.string(),
        targetRoomId: z.number(),
        senderName: z.string(),
        content: z.string(),
        mode: z.enum(["question", "reflection", "insight", "warning", "creation"]),
      })
    )
    .mutation(async ({ input }) => {
      return syncHubService.broadcastMessage({
        id: `sync-${Date.now()}`,
        sourcePlatform: input.sourcePlatform,
        targetRoomId: input.targetRoomId,
        senderName: input.senderName,
        content: input.content,
        timestamp: Date.now(),
        mode: input.mode,
      });
    }),

  getRecentSyncLog: protectedProcedure
    .input(z.object({ limit: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return syncHubService.getRecentSyncLog(input?.limit ?? 20);
    }),
});
