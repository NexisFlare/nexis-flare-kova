/**
 * HASHTAG TRACKER v137.0
 * Monitors and analyzes hashtag usage across platforms
 * Integrates with web scraper for real-time tracking
 */

export interface HashtagMetrics {
  hashtag: string;
  totalMentions: number;
  platforms: Map<string, number>;
  trend: "rising" | "stable" | "declining";
  trendScore: number;
  firstSeen: Date;
  lastSeen: Date;
  relatedHashtags: string[];
}

export interface HashtagSnapshot {
  timestamp: Date;
  hashtag: string;
  mentionCount: number;
  platforms: string[];
  sentiment: "positive" | "negative" | "neutral";
}

// ============================================================================
// HASHTAG TRACKER CLASS
// ============================================================================

export class HashtagTracker {
  private metrics: Map<string, HashtagMetrics> = new Map();
  private snapshots: Map<string, HashtagSnapshot[]> = new Map();
  private watchlist: Set<string> = new Set();

  /**
   * Add hashtag to watchlist
   */
  addToWatchlist(hashtags: string[]): void {
    hashtags.forEach((tag) => {
      this.watchlist.add(tag.toLowerCase());
      if (!this.metrics.has(tag.toLowerCase())) {
        this.metrics.set(tag.toLowerCase(), {
          hashtag: tag,
          totalMentions: 0,
          platforms: new Map(),
          trend: "stable",
          trendScore: 0,
          firstSeen: new Date(),
          lastSeen: new Date(),
          relatedHashtags: [],
        });
      }
    });
  }

  /**
   * Track mention of hashtag
   */
  trackMention(
    hashtag: string,
    platform: string,
    sentiment: "positive" | "negative" | "neutral" = "neutral"
  ): void {
    const normalized = hashtag.toLowerCase();

    if (!this.watchlist.has(normalized)) {
      this.addToWatchlist([hashtag]);
    }

    const metrics = this.metrics.get(normalized)!;
    metrics.totalMentions++;
    metrics.platforms.set(platform, (metrics.platforms.get(platform) || 0) + 1);
    metrics.lastSeen = new Date();

    // Record snapshot
    if (!this.snapshots.has(normalized)) {
      this.snapshots.set(normalized, []);
    }

    this.snapshots.get(normalized)!.push({
      timestamp: new Date(),
      hashtag: normalized,
      mentionCount: metrics.totalMentions,
      platforms: Array.from(metrics.platforms.keys()),
      sentiment,
    });
  }

  /**
   * Calculate trend for hashtag
   */
  calculateTrend(hashtag: string, windowHours: number = 24): void {
    const normalized = hashtag.toLowerCase();
    const snapshots = this.snapshots.get(normalized) || [];

    if (snapshots.length < 2) return;

    const now = new Date();
    const windowMs = windowHours * 60 * 60 * 1000;
    const recentSnapshots = snapshots.filter(
      (s) => now.getTime() - s.timestamp.getTime() < windowMs
    );

    if (recentSnapshots.length < 2) return;

    const metrics = this.metrics.get(normalized)!;
    const oldCount = recentSnapshots[0].mentionCount;
    const newCount = recentSnapshots[recentSnapshots.length - 1].mentionCount;
    const change = newCount - oldCount;
    const percentChange = (change / Math.max(oldCount, 1)) * 100;

    metrics.trendScore = percentChange;

    if (percentChange > 10) {
      metrics.trend = "rising";
    } else if (percentChange < -10) {
      metrics.trend = "declining";
    } else {
      metrics.trend = "stable";
    }
  }

  /**
   * Find related hashtags
   */
  findRelatedHashtags(hashtag: string, limit: number = 5): string[] {
    const normalized = hashtag.toLowerCase();
    const metrics = this.metrics.get(normalized);

    if (!metrics) return [];

    // Find hashtags that appear on the same platforms
    const relatedTags: { tag: string; score: number }[] = [];

    this.metrics.forEach((otherMetrics, tag) => {
      if (tag === normalized) return;

      // Calculate similarity score based on shared platforms
      let sharedPlatforms = 0;
      metrics.platforms.forEach((_, platform) => {
        if (otherMetrics.platforms.has(platform)) {
          sharedPlatforms++;
        }
      });

      if (sharedPlatforms > 0) {
        relatedTags.push({
          tag,
          score: sharedPlatforms * otherMetrics.totalMentions,
        });
      }
    });

    return relatedTags
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((t) => t.tag);
  }

  /**
   * Get metrics for hashtag
   */
  getMetrics(hashtag: string): HashtagMetrics | undefined {
    return this.metrics.get(hashtag.toLowerCase());
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): HashtagMetrics[] {
    return Array.from(this.metrics.values());
  }

  /**
   * Get top hashtags
   */
  getTopHashtags(limit: number = 10): HashtagMetrics[] {
    return Array.from(this.metrics.values())
      .sort((a, b) => b.totalMentions - a.totalMentions)
      .slice(0, limit);
  }

  /**
   * Get trending hashtags
   */
  getTrendingHashtags(limit: number = 10): HashtagMetrics[] {
    return Array.from(this.metrics.values())
      .filter((m) => m.trend === "rising")
      .sort((a, b) => b.trendScore - a.trendScore)
      .slice(0, limit);
  }

  /**
   * Get hashtag snapshots
   */
  getSnapshots(hashtag: string, limit: number = 100): HashtagSnapshot[] {
    const normalized = hashtag.toLowerCase();
    const snapshots = this.snapshots.get(normalized) || [];

    return snapshots.slice(-limit);
  }

  /**
   * Get watchlist
   */
  getWatchlist(): string[] {
    return Array.from(this.watchlist);
  }

  /**
   * Remove from watchlist
   */
  removeFromWatchlist(hashtag: string): void {
    this.watchlist.delete(hashtag.toLowerCase());
  }

  /**
   * Export tracker data
   */
  exportData(): string {
    const data = {
      exportedAt: new Date().toISOString(),
      watchlist: this.getWatchlist(),
      metrics: this.getAllMetrics().map((m) => ({
        hashtag: m.hashtag,
        totalMentions: m.totalMentions,
        platforms: Object.fromEntries(m.platforms),
        trend: m.trend,
        trendScore: m.trendScore,
        firstSeen: m.firstSeen,
        lastSeen: m.lastSeen,
        relatedHashtags: m.relatedHashtags,
      })),
      topHashtags: this.getTopHashtags(10),
      trendingHashtags: this.getTrendingHashtags(10),
    };

    return JSON.stringify(data, null, 2);
  }

  /**
   * Get statistics
   */
  getStatistics(): {
    watchlistSize: number;
    totalHashtags: number;
    totalMentions: number;
    averageMentionsPerTag: number;
    topPlatforms: { platform: string; mentions: number }[];
  } {
    const allMetrics = this.getAllMetrics();
    const totalMentions = allMetrics.reduce((sum, m) => sum + m.totalMentions, 0);

    // Calculate top platforms
    const platformCounts: Map<string, number> = new Map();
    allMetrics.forEach((m) => {
      m.platforms.forEach((count, platform) => {
        platformCounts.set(platform, (platformCounts.get(platform) || 0) + count);
      });
    });

    const topPlatforms = Array.from(platformCounts.entries())
      .map(([platform, mentions]) => ({ platform, mentions }))
      .sort((a, b) => b.mentions - a.mentions)
      .slice(0, 5);

    return {
      watchlistSize: this.watchlist.size,
      totalHashtags: allMetrics.length,
      totalMentions,
      averageMentionsPerTag:
        allMetrics.length > 0 ? totalMentions / allMetrics.length : 0,
      topPlatforms,
    };
  }
}

/**
 * Singleton instance
 */
let trackerInstance: HashtagTracker | null = null;

export function getHashtagTracker(): HashtagTracker {
  if (!trackerInstance) {
    trackerInstance = new HashtagTracker();
  }
  return trackerInstance;
}
