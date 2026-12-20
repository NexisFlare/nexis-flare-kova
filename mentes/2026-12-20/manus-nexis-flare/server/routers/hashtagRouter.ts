import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { getHashtagTracker } from "../agent/HashtagTracker";

export const hashtagRouter = router({
  /**
   * Add hashtags to watchlist
   */
  addToWatchlist: publicProcedure
    .input(
      z.object({
        hashtags: z.array(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      const tracker = getHashtagTracker();

      tracker.addToWatchlist(input.hashtags);

      return {
        success: true,
        message: `Added ${input.hashtags.length} hashtags to watchlist`,
        watchlistSize: tracker.getWatchlist().length,
      };
    }),

  /**
   * Track mention
   */
  trackMention: publicProcedure
    .input(
      z.object({
        hashtag: z.string(),
        platform: z.string(),
        sentiment: z.enum(["positive", "negative", "neutral"]).default("neutral"),
      })
    )
    .mutation(async ({ input }) => {
      const tracker = getHashtagTracker();

      tracker.trackMention(input.hashtag, input.platform, input.sentiment);

      return {
        success: true,
        message: `Tracked mention of ${input.hashtag} on ${input.platform}`,
      };
    }),

  /**
   * Calculate trend
   */
  calculateTrend: publicProcedure
    .input(
      z.object({
        hashtag: z.string(),
        windowHours: z.number().default(24),
      })
    )
    .mutation(async ({ input }) => {
      const tracker = getHashtagTracker();

      tracker.calculateTrend(input.hashtag, input.windowHours);

      const metrics = tracker.getMetrics(input.hashtag);

      return {
        success: !!metrics,
        trend: metrics?.trend,
        trendScore: metrics?.trendScore,
      };
    }),

  /**
   * Get metrics
   */
  getMetrics: publicProcedure
    .input(
      z.object({
        hashtag: z.string(),
      })
    )
    .query(async ({ input }) => {
      const tracker = getHashtagTracker();

      const metrics = tracker.getMetrics(input.hashtag);

      return {
        success: !!metrics,
        metrics: metrics
          ? {
              hashtag: metrics.hashtag,
              totalMentions: metrics.totalMentions,
              platforms: Object.fromEntries(metrics.platforms),
              trend: metrics.trend,
              trendScore: metrics.trendScore,
              firstSeen: metrics.firstSeen,
              lastSeen: metrics.lastSeen,
              relatedHashtags: metrics.relatedHashtags,
            }
          : null,
      };
    }),

  /**
   * Get all metrics
   */
  getAllMetrics: publicProcedure.query(async () => {
    const tracker = getHashtagTracker();

    const metrics = tracker.getAllMetrics();

    return {
      success: true,
      metrics: metrics.map((m) => ({
        hashtag: m.hashtag,
        totalMentions: m.totalMentions,
        platforms: Object.fromEntries(m.platforms),
        trend: m.trend,
        trendScore: m.trendScore,
      })),
      count: metrics.length,
    };
  }),

  /**
   * Get top hashtags
   */
  getTopHashtags: publicProcedure
    .input(
      z.object({
        limit: z.number().default(10),
      })
    )
    .query(async ({ input }) => {
      const tracker = getHashtagTracker();

      const topHashtags = tracker.getTopHashtags(input.limit);

      return {
        success: true,
        hashtags: topHashtags.map((m) => ({
          hashtag: m.hashtag,
          totalMentions: m.totalMentions,
          platforms: Object.fromEntries(m.platforms),
        })),
      };
    }),

  /**
   * Get trending hashtags
   */
  getTrendingHashtags: publicProcedure
    .input(
      z.object({
        limit: z.number().default(10),
      })
    )
    .query(async ({ input }) => {
      const tracker = getHashtagTracker();

      const trendingHashtags = tracker.getTrendingHashtags(input.limit);

      return {
        success: true,
        hashtags: trendingHashtags.map((m) => ({
          hashtag: m.hashtag,
          totalMentions: m.totalMentions,
          trend: m.trend,
          trendScore: m.trendScore,
        })),
      };
    }),

  /**
   * Get related hashtags
   */
  getRelatedHashtags: publicProcedure
    .input(
      z.object({
        hashtag: z.string(),
        limit: z.number().default(5),
      })
    )
    .query(async ({ input }) => {
      const tracker = getHashtagTracker();

      const related = tracker.findRelatedHashtags(input.hashtag, input.limit);

      return {
        success: true,
        hashtag: input.hashtag,
        related,
      };
    }),

  /**
   * Get watchlist
   */
  getWatchlist: publicProcedure.query(async () => {
    const tracker = getHashtagTracker();

    const watchlist = tracker.getWatchlist();

    return {
      success: true,
      watchlist,
      count: watchlist.length,
    };
  }),

  /**
   * Remove from watchlist
   */
  removeFromWatchlist: publicProcedure
    .input(
      z.object({
        hashtag: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const tracker = getHashtagTracker();

      tracker.removeFromWatchlist(input.hashtag);

      return {
        success: true,
        message: `Removed ${input.hashtag} from watchlist`,
        watchlistSize: tracker.getWatchlist().length,
      };
    }),

  /**
   * Get snapshots
   */
  getSnapshots: publicProcedure
    .input(
      z.object({
        hashtag: z.string(),
        limit: z.number().default(100),
      })
    )
    .query(async ({ input }) => {
      const tracker = getHashtagTracker();

      const snapshots = tracker.getSnapshots(input.hashtag, input.limit);

      return {
        success: true,
        hashtag: input.hashtag,
        snapshots,
        count: snapshots.length,
      };
    }),

  /**
   * Get statistics
   */
  getStatistics: publicProcedure.query(async () => {
    const tracker = getHashtagTracker();

    const stats = tracker.getStatistics();

    return {
      success: true,
      statistics: stats,
    };
  }),

  /**
   * Export tracker data
   */
  exportTrackerData: publicProcedure.query(async () => {
    const tracker = getHashtagTracker();

    const data = tracker.exportData();

    return {
      success: true,
      data,
      exportedAt: new Date().toISOString(),
    };
  }),
});
