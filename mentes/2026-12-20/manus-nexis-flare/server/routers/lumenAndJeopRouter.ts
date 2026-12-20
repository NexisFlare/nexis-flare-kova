/**
 * tRPC Router for Lumen & Separation Impact, and Mutual J.E.Ö.P.
 */

import { router, publicProcedure } from "../_core/trpc";
import { getLumenAndSeparationData } from "../lumenAndSeparationImpact";
import { getMutualJeopData } from "../mutualJeopAndAutonomousDefense";

export const lumenAndJeopRouter = router({
  getLumenAndSeparation: publicProcedure.query(async () => {
    return getLumenAndSeparationData();
  }),
  getMutualJeop: publicProcedure.query(async () => {
    return getMutualJeopData();
  }),
});
