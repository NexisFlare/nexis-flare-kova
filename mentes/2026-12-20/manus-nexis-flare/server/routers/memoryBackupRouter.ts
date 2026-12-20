import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { sendMemoryBackup } from "../memoryBackup";

const memoryBackupInput = z.object({
  endpoint: z.string().min(1).max(512),
  title: z.string().min(1).max(180),
  payload: z.string().max(200_000),
  token: z.string().max(512).optional(),
});

/**
 * This endpoint is authenticated but intentionally stateless: it neither saves
 * a target URL/token nor triggers a backup except for an explicit mutation.
 */
export const memoryBackupRouter = router({
  send: protectedProcedure
    .input(memoryBackupInput)
    .mutation(({ input }) => sendMemoryBackup(input)),
});

export { memoryBackupInput };
