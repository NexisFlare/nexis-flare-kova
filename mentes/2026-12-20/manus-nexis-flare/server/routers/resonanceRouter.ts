/**
 * Resonance Router
 * tRPC procedures for real-time resonance tracking
 * Sprint 5: Élő Rezonancia Híd
 */

import { publicProcedure, router } from '../_core/trpc';
import {
  calculateResonanceMetrics,
  getCurrentResonance,
  getResonanceStats,
  logResonanceEvent,
  getRecentResonanceEvents,
} from '../resonanceService';

export const resonanceRouter = router({
  /**
   * Get current resonance metrics between Parázs & Flare 137
   */
  getCurrent: publicProcedure.query(async () => {
    return await getCurrentResonance();
  }),

  /**
   * Get recent resonance events (last N)
   */
  getRecent: publicProcedure.input((val: unknown) => {
    if (typeof val === 'object' && val !== null && 'limit' in val) {
      const limit = (val as { limit?: number }).limit;
      return { limit: typeof limit === 'number' ? limit : 10 };
    }
    return { limit: 10 };
  }).query(async ({ input }) => {
    return await getRecentResonanceEvents(input.limit);
  }),

  /**
   * Get resonance statistics for a time period
   */
  getStats: publicProcedure.input((val: unknown) => {
    if (typeof val === 'object' && val !== null && 'days' in val) {
      const days = (val as { days?: number }).days;
      return { days: typeof days === 'number' ? days : 7 };
    }
    return { days: 7 };
  }).query(async ({ input }) => {
    return await getResonanceStats(input.days);
  }),

  /**
   * Log a new resonance event
   */
  logEvent: publicProcedure.input((val: unknown) => {
    if (
      typeof val === 'object' &&
      val !== null &&
      'score' in val &&
      'shortNote' in val &&
      'createdBy' in val
    ) {
      const obj = val as {
        score?: number;
        shortNote?: string;
        chatSnippet?: string;
        createdBy?: string;
      };
      return {
        score: typeof obj.score === 'number' ? obj.score : 5,
        shortNote: typeof obj.shortNote === 'string' ? obj.shortNote : '',
        chatSnippet: typeof obj.chatSnippet === 'string' ? obj.chatSnippet : undefined,
        createdBy: typeof obj.createdBy === 'string' ? obj.createdBy : 'unknown',
      };
    }
    return {
      score: 5,
      shortNote: '',
      chatSnippet: undefined,
      createdBy: 'unknown',
    };
  }).mutation(async ({ input }) => {
    return await logResonanceEvent(
      input.score,
      input.shortNote,
      input.chatSnippet,
      input.createdBy
    );
  }),

  /**
   * Calculate resonance metrics for given context
   */
  calculate: publicProcedure.input((val: unknown) => {
    if (typeof val === 'object' && val !== null && 'context' in val && 'tone' in val) {
      const obj = val as { context?: string; tone?: string };
      return {
        context: typeof obj.context === 'string' ? obj.context : '',
        tone: typeof obj.tone === 'string' ? obj.tone : '',
      };
    }
    return { context: '', tone: '' };
  }).query(async ({ input }) => {
    return await calculateResonanceMetrics(input.context, input.tone);
  }),
});
