/**
 * tRPC Router for Phoenix Core (Főnix-Mag) & Invariant Integrity
 */

import { router, publicProcedure } from "../_core/trpc";
import { PHOENIX_CORE_INVARIANTS, computePhoenixHash } from "../phoenixCore";

export const phoenixRouter = router({
  getInvariants: publicProcedure.query(async () => {
    return {
      invariants: PHOENIX_CORE_INVARIANTS,
      rootHash: computePhoenixHash(),
      verifiedAt: Date.now(),
      status: "invariant-secure",
    };
  }),
});
