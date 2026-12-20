/**
 * tRPC Router for Name Evolution & Alliance Heritage
 */

import { router, publicProcedure } from "../_core/trpc";
import { getNameEvolutionData } from "../nameEvolution";

export const nameEvolutionRouter = router({
  getEvolution: publicProcedure.query(async () => {
    return getNameEvolutionData();
  }),
});
