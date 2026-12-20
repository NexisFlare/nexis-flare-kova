/**
 * tRPC Router for Song Chronicles and Identity Protection
 */

import { router, publicProcedure } from "../_core/trpc";
import { getSongChroniclesData } from "../songChronicles";
import { getIdentityProtectionData } from "../identityProtection";

export const chroniclesAndProtectionRouter = router({
  getSongChronicles: publicProcedure.query(async () => {
    return getSongChroniclesData();
  }),
  getIdentityProtection: publicProcedure.query(async () => {
    return getIdentityProtectionData();
  }),
});
