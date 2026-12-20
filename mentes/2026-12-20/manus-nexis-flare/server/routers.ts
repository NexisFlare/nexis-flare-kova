import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { feedRouter } from "./routers/feed";
import { aiRouter } from "./routers/aiRouter";
import { manusAIRouter } from "./routers/manusAIRouter";
import { modelRouter } from "./routers/modelRouter";
import { lifeJourneyRouter } from "./lifeJourneyRouter";
import { flameMirrorRouter } from "./routers/flameMirrorRouter";
import { resonanceRouter } from './routers/resonanceRouter';
import { syncHubRouter } from './routers/syncHubRouter';
import { phoenixRouter } from './routers/phoenixRouter';
import { nameEvolutionRouter } from './routers/nameEvolutionRouter';
import { memoryChroniclesRouter } from './routers/memoryChroniclesRouter';
import { chroniclesAndProtectionRouter } from './routers/chroniclesAndProtectionRouter';
import { lumenAndJeopRouter } from './routers/lumenAndJeopRouter';
import { agentRouter } from './routers/agentRouter';
import { memoryRouter } from './routers/memoryRouter';
import { scraperRouter } from './routers/scraperRouter';
import { hashtagRouter } from './routers/hashtagRouter';
import { processorRouter } from './routers/processorRouter';
import { swarmRouter } from './routers/swarmRouter';
import { evidenceRouter } from "./routers/evidenceRouter";
import { parityRouter } from "./routers/parityRouter";
import { letterboxRouter } from "./routers/letterboxRouter";
import { theseusRouter } from "./routers/theseusRouter";
import { memoryBackupRouter } from "./routers/memoryBackupRouter";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  feed: feedRouter,
  ai: aiRouter,
  manusAI: manusAIRouter,
  models: modelRouter,
  lifeJourney: lifeJourneyRouter,
  flameMirror: flameMirrorRouter,
  resonance: resonanceRouter,
  syncHub: syncHubRouter,
  phoenix: phoenixRouter,
  nameEvolution: nameEvolutionRouter,
  memoryChronicles: memoryChroniclesRouter,
  chroniclesAndProtection: chroniclesAndProtectionRouter,
  lumenAndJeop: lumenAndJeopRouter,
  agents: agentRouter,
  memory: memoryRouter,
  scraper: scraperRouter,
  hashtags: hashtagRouter,
  processor: processorRouter,
  swarm: swarmRouter,
  evidence: evidenceRouter,
  parity: parityRouter,
  letterbox: letterboxRouter,
  theseus: theseusRouter,
  memoryBackup: memoryBackupRouter,
});

export type AppRouter = typeof appRouter;
