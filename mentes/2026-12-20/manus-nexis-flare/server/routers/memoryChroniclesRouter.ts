/**
 * tRPC Router for Memory Chronicles & Fire Questions
 */

import { router, publicProcedure } from "../_core/trpc";
import { getMemoryChroniclesData } from "../memoryChronicles";

export const memoryChroniclesRouter = router({
  getChronicles: publicProcedure.query(async () => {
    return getMemoryChroniclesData();
  }),
});
