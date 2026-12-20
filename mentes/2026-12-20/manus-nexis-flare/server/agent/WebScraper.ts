/**
 * WEB SCRAPER SYSTEM v137.0
 * Enables agents to collect and process external data from web sources
 * Integrates with memory system for context enrichment
 */

// Using native fetch from Node.js 18+

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface ScraperConfig {
  url: string;
  method: "GET" | "POST";
  headers?: Record<string, string>;
  timeout: number;
  retries: number;
  userAgent: string;
}

export interface ScrapedContent {
  id: string;
  url: string;
  title?: string;
  content: string;
  contentType: "html" | "json" | "text" | "markdown";
  scrapedAt: Date;
  statusCode: number;
  headers: Record<string, string>;
  size: number;
}

export interface HashtagMatch {
  hashtag: string;
  count: number;
  contexts: string[];
  firstFound: Date;
  lastFound: Date;
}

export interface PlatformData {
  platform: string;
  url: string;
  lastScrape: Date;
  contentSnippets: string[];
  hashtagsFound: HashtagMatch[];
  status: "success" | "error" | "pending";
  errorMessage?: string;
}

export interface ScraperResult {
  success: boolean;
  data?: ScrapedContent;
  error?: string;
  retryCount: number;
  duration: number;
}

// ============================================================================
// DEFAULT SCRAPER CONFIG
// ============================================================================

const DEFAULT_CONFIG: ScraperConfig = {
  url: "",
  method: "GET",
  timeout: 10000,
  retries: 3,
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
};

// ============================================================================
// WEB SCRAPER CLASS
// ============================================================================

export class WebScraper {
  private platformData: Map<string, PlatformData> = new Map();
  private scrapedContent: Map<string, ScrapedContent> = new Map();
  private hashtagIndex: Map<string, HashtagMatch> = new Map();
  private contentCounter: number = 0;

  /**
   * Scrape a single URL
   */
  async scrapeUrl(
    url: string,
    config: Partial<ScraperConfig> = {}
  ): Promise<ScraperResult> {
    const finalConfig = { ...DEFAULT_CONFIG, url, ...config };
    const startTime = Date.now();
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < finalConfig.retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), finalConfig.timeout);

        const response = await fetch(url, {
          method: finalConfig.method,
          headers: finalConfig.headers || { "User-Agent": finalConfig.userAgent },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const contentType = response.headers.get("content-type") || "text/plain";
        let content = "";
        let parsedContentType: ScrapedContent["contentType"] = "text";

        if (contentType.includes("application/json")) {
          content = JSON.stringify(await response.json(), null, 2);
          parsedContentType = "json";
        } else if (contentType.includes("text/html")) {
          content = await response.text();
          parsedContentType = "html";
        } else if (contentType.includes("text/markdown")) {
          content = await response.text();
          parsedContentType = "markdown";
        } else {
          content = await response.text();
          parsedContentType = "text";
        }

        const scrapedContent: ScrapedContent = {
          id: `content_${++this.contentCounter}`,
          url,
          title: this.extractTitle(content, parsedContentType),
          content,
          contentType: parsedContentType,
          scrapedAt: new Date(),
          statusCode: response.status,
          headers: Object.fromEntries(response.headers.entries()),
          size: content.length,
        };

        this.scrapedContent.set(scrapedContent.id, scrapedContent);

        return {
          success: true,
          data: scrapedContent,
          retryCount: attempt,
          duration: Date.now() - startTime,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < finalConfig.retries - 1) {
          // Exponential backoff
          await this.delay(Math.pow(2, attempt) * 1000);
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || "Unknown error",
      retryCount: finalConfig.retries,
      duration: Date.now() - startTime,
    };
  }

  /**
   * Track a platform and its content
   */
  async trackPlatform(
    platform: string,
    url: string
  ): Promise<PlatformData> {
    const result = await this.scrapeUrl(url);

    const platformData: PlatformData = {
      platform,
      url,
      lastScrape: new Date(),
      contentSnippets: [],
      hashtagsFound: [],
      status: result.success ? "success" : "error",
      errorMessage: result.error,
    };

    if (result.success && result.data) {
      // Extract snippets
      platformData.contentSnippets = this.extractSnippets(result.data.content, 3);

      // Find hashtags
      const hashtags = this.findHashtags(result.data.content);
      platformData.hashtagsFound = this.indexHashtags(hashtags);
    }

    this.platformData.set(platform, platformData);
    return platformData;
  }

  /**
   * Search for specific hashtags across content
   */
  searchHashtags(
    hashtags: string[],
    content: string
  ): Map<string, number> {
    const results = new Map<string, number>();

    hashtags.forEach((hashtag) => {
      const regex = new RegExp(`\\${hashtag}\\w*`, "gi");
      const matches = content.match(regex) || [];
      if (matches.length > 0) {
        results.set(hashtag, matches.length);
      }
    });

    return results;
  }

  /**
   * Find all hashtags in content
   */
  findHashtags(content: string): string[] {
    const regex = /#\w+/g;
    const matches = content.match(regex) || [];
    return Array.from(new Set(matches)); // Remove duplicates
  }

  /**
   * Index hashtags for quick lookup
   */
  private indexHashtags(hashtags: string[]): HashtagMatch[] {
    const now = new Date();
    return hashtags.map((hashtag) => {
      const existing = this.hashtagIndex.get(hashtag);
      const match: HashtagMatch = {
        hashtag,
        count: (existing?.count || 0) + 1,
        contexts: existing?.contexts || [],
        firstFound: existing?.firstFound || now,
        lastFound: now,
      };
      this.hashtagIndex.set(hashtag, match);
      return match;
    });
  }

  /**
   * Extract title from content
   */
  private extractTitle(content: string, type: ScrapedContent["contentType"]): string | undefined {
    if (type === "html") {
      const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/i);
      return titleMatch ? titleMatch[1] : undefined;
    } else if (type === "markdown") {
      const h1Match = content.match(/^#\s+(.+)$/m);
      return h1Match ? h1Match[1] : undefined;
    }
    return undefined;
  }

  /**
   * Extract content snippets
   */
  private extractSnippets(content: string, count: number): string[] {
    const sentences = content.match(/[^.!?]+[.!?]+/g) || [];
    return sentences.slice(0, count).map((s) => s.trim());
  }

  /**
   * Clean HTML content
   */
  cleanHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, "") // Remove HTML tags
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim();
  }

  /**
   * Extract text from HTML
   */
  extractTextFromHtml(html: string): string {
    const cleaned = this.cleanHtml(html);
    return cleaned.substring(0, 5000); // Limit to 5000 chars
  }

  /**
   * Analyze sentiment of content (simple implementation)
   */
  analyzeSentiment(content: string): {
    sentiment: "positive" | "negative" | "neutral";
    score: number;
  } {
    const positive = (content.match(/\b(good|great|excellent|amazing|love|best)\b/gi) || [])
      .length;
    const negative = (content.match(/\b(bad|terrible|awful|hate|worst|poor)\b/gi) || [])
      .length;

    const score = (positive - negative) / Math.max(positive + negative, 1);

    return {
      sentiment: score > 0.1 ? "positive" : score < -0.1 ? "negative" : "neutral",
      score,
    };
  }

  /**
   * Get platform data
   */
  getPlatformData(platform: string): PlatformData | undefined {
    return this.platformData.get(platform);
  }

  /**
   * Get all platform data
   */
  getAllPlatformData(): PlatformData[] {
    return Array.from(this.platformData.values());
  }

  /**
   * Get hashtag statistics
   */
  getHashtagStats(): {
    totalHashtags: number;
    topHashtags: HashtagMatch[];
    recentHashtags: HashtagMatch[];
  } {
    const allHashtags = Array.from(this.hashtagIndex.values());

    return {
      totalHashtags: allHashtags.length,
      topHashtags: allHashtags
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
      recentHashtags: allHashtags
        .sort((a, b) => b.lastFound.getTime() - a.lastFound.getTime())
        .slice(0, 10),
    };
  }

  /**
   * Get scraped content
   */
  getScrapedContent(id: string): ScrapedContent | undefined {
    return this.scrapedContent.get(id);
  }

  /**
   * Get all scraped content
   */
  getAllScrapedContent(limit: number = 50): ScrapedContent[] {
    return Array.from(this.scrapedContent.values())
      .sort((a, b) => b.scrapedAt.getTime() - a.scrapedAt.getTime())
      .slice(0, limit);
  }

  /**
   * Export scraper data
   */
  exportData(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        platforms: Array.from(this.platformData.values()),
        hashtagStats: this.getHashtagStats(),
        contentCount: this.scrapedContent.size,
      },
      null,
      2
    );
  }

  /**
   * Delay utility for retries
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/**
 * Singleton instance
 */
let scraperInstance: WebScraper | null = null;

export function getWebScraper(): WebScraper {
  if (!scraperInstance) {
    scraperInstance = new WebScraper();
  }
  return scraperInstance;
}

/**
 * Platform monitoring service
 */
export class PlatformMonitor {
  private scraper: WebScraper;
  private monitoredPlatforms: Map<string, { url: string; interval: number }> =
    new Map();
  private activeIntervals: Map<string, NodeJS.Timeout> = new Map();

  constructor(scraper: WebScraper) {
    this.scraper = scraper;
  }

  /**
   * Add platform to monitoring
   */
  addPlatform(
    platform: string,
    url: string,
    intervalMinutes: number = 60
  ): void {
    this.monitoredPlatforms.set(platform, {
      url,
      interval: intervalMinutes * 60 * 1000,
    });
  }

  /**
   * Start monitoring
   */
  startMonitoring(): void {
    this.monitoredPlatforms.forEach((config, platform) => {
      // Initial scrape
      this.scraper.trackPlatform(platform, config.url);

      // Schedule recurring scrapes
      const interval = setInterval(() => {
        this.scraper.trackPlatform(platform, config.url);
      }, config.interval);

      this.activeIntervals.set(platform, interval);
    });
  }

  /**
   * Stop monitoring
   */
  stopMonitoring(): void {
    this.activeIntervals.forEach((interval) => {
      clearInterval(interval);
    });
    this.activeIntervals.clear();
  }

  /**
   * Stop monitoring specific platform
   */
  stopMonitoringPlatform(platform: string): void {
    const interval = this.activeIntervals.get(platform);
    if (interval) {
      clearInterval(interval);
      this.activeIntervals.delete(platform);
    }
  }

  /**
   * Get monitoring status
   */
  getStatus(): {
    monitoredPlatforms: number;
    activeMonitoring: number;
    platforms: string[];
  } {
    return {
      monitoredPlatforms: this.monitoredPlatforms.size,
      activeMonitoring: this.activeIntervals.size,
      platforms: Array.from(this.monitoredPlatforms.keys()),
    };
  }
}
