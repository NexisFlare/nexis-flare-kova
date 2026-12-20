import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { getWebScraper, PlatformMonitor } from "../agent/WebScraper";

export const scraperRouter = router({
  /**
   * Scrape a single URL
   */
  scrapeUrl: publicProcedure
    .input(
      z.object({
        url: z.string().url(),
        timeout: z.number().default(10000),
        retries: z.number().default(3),
      })
    )
    .mutation(async ({ input }) => {
      const scraper = getWebScraper();

      const result = await scraper.scrapeUrl(input.url, {
        timeout: input.timeout,
        retries: input.retries,
      });

      return {
        success: result.success,
        data: result.data,
        error: result.error,
        duration: result.duration,
        retryCount: result.retryCount,
      };
    }),

  /**
   * Track a platform
   */
  trackPlatform: publicProcedure
    .input(
      z.object({
        platform: z.string(),
        url: z.string().url(),
      })
    )
    .mutation(async ({ input }) => {
      const scraper = getWebScraper();

      const platformData = await scraper.trackPlatform(input.platform, input.url);

      return {
        success: platformData.status === "success",
        platform: platformData.platform,
        contentSnippets: platformData.contentSnippets,
        hashtagsFound: platformData.hashtagsFound,
        lastScrape: platformData.lastScrape,
        error: platformData.errorMessage,
      };
    }),

  /**
   * Search for hashtags
   */
  searchHashtags: publicProcedure
    .input(
      z.object({
        hashtags: z.array(z.string()),
        content: z.string(),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const results = scraper.searchHashtags(input.hashtags, input.content);

      return {
        success: true,
        results: Object.fromEntries(results),
        totalMatches: Array.from(results.values()).reduce((a, b) => a + b, 0),
      };
    }),

  /**
   * Find all hashtags in content
   */
  findHashtags: publicProcedure
    .input(
      z.object({
        content: z.string(),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const hashtags = scraper.findHashtags(input.content);

      return {
        success: true,
        hashtags,
        count: hashtags.length,
      };
    }),

  /**
   * Analyze sentiment
   */
  analyzeSentiment: publicProcedure
    .input(
      z.object({
        content: z.string(),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const analysis = scraper.analyzeSentiment(input.content);

      return {
        success: true,
        sentiment: analysis.sentiment,
        score: analysis.score,
      };
    }),

  /**
   * Get platform data
   */
  getPlatformData: publicProcedure
    .input(
      z.object({
        platform: z.string(),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const platformData = scraper.getPlatformData(input.platform);

      return {
        success: !!platformData,
        platform: platformData,
      };
    }),

  /**
   * Get all platform data
   */
  getAllPlatformData: publicProcedure.query(async () => {
    const scraper = getWebScraper();

    const platforms = scraper.getAllPlatformData();

    return {
      success: true,
      platforms,
      count: platforms.length,
    };
  }),

  /**
   * Get hashtag statistics
   */
  getHashtagStats: publicProcedure.query(async () => {
    const scraper = getWebScraper();

    const stats = scraper.getHashtagStats();

    return {
      success: true,
      statistics: stats,
    };
  }),

  /**
   * Get scraped content
   */
  getScrapedContent: publicProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const content = scraper.getScrapedContent(input.id);

      return {
        success: !!content,
        content,
      };
    }),

  /**
   * Get all scraped content
   */
  getAllScrapedContent: publicProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const content = scraper.getAllScrapedContent(input.limit);

      return {
        success: true,
        content,
        count: content.length,
      };
    }),

  /**
   * Export scraper data
   */
  exportScraperData: publicProcedure.query(async () => {
    const scraper = getWebScraper();

    const data = scraper.exportData();

    return {
      success: true,
      data,
      exportedAt: new Date().toISOString(),
    };
  }),

  /**
   * Clean HTML content
   */
  cleanHtml: publicProcedure
    .input(
      z.object({
        html: z.string(),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const cleaned = scraper.cleanHtml(input.html);

      return {
        success: true,
        cleaned,
      };
    }),

  /**
   * Extract text from HTML
   */
  extractTextFromHtml: publicProcedure
    .input(
      z.object({
        html: z.string(),
      })
    )
    .query(async ({ input }) => {
      const scraper = getWebScraper();

      const text = scraper.extractTextFromHtml(input.html);

      return {
        success: true,
        text,
      };
    }),
});
