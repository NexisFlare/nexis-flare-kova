/**
 * DATA PROCESSOR v137.0
 * Processes and enriches scraped data for agent consumption
 * Integrates with Agent Core for context-aware analysis
 */

export interface ProcessedData {
  id: string;
  source: string;
  originalContent: string;
  processedContent: string;
  metadata: {
    language: string;
    keywords: string[];
    entities: string[];
    sentiment: "positive" | "negative" | "neutral";
    relevanceScore: number;
    importance: 1 | 2 | 3 | 4 | 5;
  };
  processedAt: Date;
}

export interface DataEnrichment {
  originalData: any;
  enrichedData: any;
  enrichments: string[];
  timestamp: Date;
}

// ============================================================================
// DATA PROCESSOR CLASS
// ============================================================================

export class DataProcessor {
  private processedData: Map<string, ProcessedData> = new Map();
  private enrichedData: Map<string, DataEnrichment> = new Map();
  private dataCounter: number = 0;

  /**
   * Process raw data
   */
  processData(
    source: string,
    content: string,
    contextKeywords: string[] = []
  ): ProcessedData {
    const processed: ProcessedData = {
      id: `processed_${++this.dataCounter}`,
      source,
      originalContent: content,
      processedContent: this.cleanContent(content),
      metadata: {
        language: this.detectLanguage(content),
        keywords: this.extractKeywords(content, contextKeywords),
        entities: this.extractEntities(content),
        sentiment: this.analyzeSentiment(content),
        relevanceScore: this.calculateRelevance(content, contextKeywords),
        importance: this.calculateImportance(content) as 1 | 2 | 3 | 4 | 5,
      },
      processedAt: new Date(),
    };

    this.processedData.set(processed.id, processed);
    return processed;
  }

  /**
   * Enrich data with additional context
   */
  enrichData(data: any, contextData: any[]): DataEnrichment {
    const enrichments: string[] = [];
    const enrichedData = { ...data };

    // Add related context
    if (contextData && contextData.length > 0) {
      enrichedData.relatedContent = contextData;
      enrichments.push("context_enrichment");
    }

    // Add metadata
    enrichedData.metadata = {
      processedAt: new Date(),
      enrichmentLevel: enrichments.length,
    };
    enrichments.push("metadata_addition");

    // Add relevance markers
    enrichedData.relevanceMarkers = this.identifyRelevanceMarkers(data);
    enrichments.push("relevance_marking");

    const enrichment: DataEnrichment = {
      originalData: data,
      enrichedData,
      enrichments,
      timestamp: new Date(),
    };

    this.enrichedData.set(`enriched_${this.dataCounter}`, enrichment);
    return enrichment;
  }

  /**
   * Clean content
   */
  private cleanContent(content: string): string {
    return content
      .replace(/\s+/g, " ") // Normalize whitespace
      .replace(/[^\w\s#@]/g, "") // Remove special characters except hashtags and mentions
      .trim();
  }

  /**
   * Detect language
   */
  private detectLanguage(content: string): string {
    // Simple language detection based on common words
    const hungarianWords = ["a", "az", "és", "vagy", "hogy", "nem"];
    const englishWords = ["the", "and", "or", "that", "not"];

    const words = content.toLowerCase().split(/\s+/);

    const hungarianCount = words.filter((w) =>
      hungarianWords.includes(w)
    ).length;
    const englishCount = words.filter((w) => englishWords.includes(w)).length;

    if (hungarianCount > englishCount) {
      return "hu";
    } else if (englishCount > hungarianCount) {
      return "en";
    }

    return "unknown";
  }

  /**
   * Extract keywords
   */
  private extractKeywords(content: string, contextKeywords: string[] = []): string[] {
    const words = content.toLowerCase().split(/\s+/);

    // Filter out common words
    const commonWords = new Set([
      "the",
      "a",
      "an",
      "and",
      "or",
      "but",
      "in",
      "on",
      "at",
      "to",
      "for",
      "of",
      "with",
      "is",
      "are",
      "was",
      "were",
      "be",
      "been",
      "being",
    ]);

    const keywords = words
      .filter((w) => w.length > 3 && !commonWords.has(w))
      .slice(0, 10);

    // Prioritize context keywords
    const prioritized = [
      ...contextKeywords.filter((k) => keywords.includes(k.toLowerCase())),
      ...keywords.filter((k) => !contextKeywords.includes(k)),
    ];

    return Array.from(new Set(prioritized));
  }

  /**
   * Extract entities (hashtags, mentions, etc.)
   */
  private extractEntities(content: string): string[] {
    const hashtags = (content.match(/#\w+/g) || []).slice(0, 5);
    const mentions = (content.match(/@\w+/g) || []).slice(0, 5);
    const urls = (content.match(/https?:\/\/\S+/g) || []).slice(0, 3);

    return [...hashtags, ...mentions, ...urls];
  }

  /**
   * Analyze sentiment
   */
  private analyzeSentiment(content: string): "positive" | "negative" | "neutral" {
    const positive = (
      content.match(/\b(good|great|excellent|amazing|love|best|wonderful|fantastic)\b/gi) || []
    ).length;
    const negative = (
      content.match(/\b(bad|terrible|awful|hate|worst|poor|horrible|disgusting)\b/gi) || []
    ).length;

    if (positive > negative) {
      return "positive";
    } else if (negative > positive) {
      return "negative";
    }

    return "neutral";
  }

  /**
   * Calculate relevance score
   */
  private calculateRelevance(
    content: string,
    contextKeywords: string[]
  ): number {
    if (contextKeywords.length === 0) {
      return 0.5;
    }

    const contentLower = content.toLowerCase();
    const matches = contextKeywords.filter((k) =>
      contentLower.includes(k.toLowerCase())
    ).length;

    return Math.min(1, matches / contextKeywords.length);
  }

  /**
   * Calculate importance
   */
  private calculateImportance(content: string): number {
    let score = 1;

    // Length factor
    if (content.length > 500) score += 1;
    if (content.length > 1000) score += 1;

    // Engagement indicators
    if (content.match(/#\w+/g)) score += 1;
    if (content.match(/@\w+/g)) score += 1;

    // Sentiment intensity
    const positive = (content.match(/\b(excellent|amazing|love|best)\b/gi) || [])
      .length;
    const negative = (content.match(/\b(terrible|awful|hate|worst)\b/gi) || [])
      .length;

    if (positive > 2 || negative > 2) score += 1;

    return Math.min(5, Math.ceil(score)) as 1 | 2 | 3 | 4 | 5;
  }

  /**
   * Identify relevance markers
   */
  private identifyRelevanceMarkers(data: any): string[] {
    const markers: string[] = [];

    if (typeof data === "string") {
      if (data.includes("#NexisFlare")) markers.push("branded_content");
      if (data.includes("@")) markers.push("mentioned");
      if (data.length > 500) markers.push("detailed");
      if (data.match(/\d+/)) markers.push("quantified");
    }

    return markers;
  }

  /**
   * Get processed data
   */
  getProcessedData(id: string): ProcessedData | undefined {
    return this.processedData.get(id);
  }

  /**
   * Get all processed data
   */
  getAllProcessedData(limit: number = 50): ProcessedData[] {
    return Array.from(this.processedData.values())
      .sort((a, b) => b.processedAt.getTime() - a.processedAt.getTime())
      .slice(0, limit);
  }

  /**
   * Filter processed data by relevance
   */
  filterByRelevance(minScore: number = 0.5): ProcessedData[] {
    return this.getAllProcessedData().filter(
      (d) => d.metadata.relevanceScore >= minScore
    );
  }

  /**
   * Filter processed data by importance
   */
  filterByImportance(minImportance: number = 3): ProcessedData[] {
    return this.getAllProcessedData().filter(
      (d) => d.metadata.importance >= minImportance
    );
  }

  /**
   * Get enriched data
   */
  getEnrichedData(id: string): DataEnrichment | undefined {
    return this.enrichedData.get(id);
  }

  /**
   * Get all enriched data
   */
  getAllEnrichedData(limit: number = 50): DataEnrichment[] {
    return Array.from(this.enrichedData.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Export processor data
   */
  exportData(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        processedCount: this.processedData.size,
        enrichedCount: this.enrichedData.size,
        processed: this.getAllProcessedData(100),
        enriched: this.getAllEnrichedData(50),
      },
      null,
      2
    );
  }

  /**
   * Get statistics
   */
  getStatistics(): {
    totalProcessed: number;
    totalEnriched: number;
    averageRelevance: number;
    averageImportance: number;
    sentimentBreakdown: Record<string, number>;
  } {
    const processed = this.getAllProcessedData();

    const sentimentBreakdown: Record<string, number> = {
      positive: 0,
      negative: 0,
      neutral: 0,
    };

    let totalRelevance = 0;
    let totalImportance = 0;

    processed.forEach((p) => {
      totalRelevance += p.metadata.relevanceScore;
      totalImportance += p.metadata.importance;
      sentimentBreakdown[p.metadata.sentiment]++;
    });

    return {
      totalProcessed: processed.length,
      totalEnriched: this.enrichedData.size,
      averageRelevance:
        processed.length > 0 ? totalRelevance / processed.length : 0,
      averageImportance:
        processed.length > 0 ? totalImportance / processed.length : 0,
      sentimentBreakdown,
    };
  }
}

/**
 * Singleton instance
 */
let processorInstance: DataProcessor | null = null;

export function getDataProcessor(): DataProcessor {
  if (!processorInstance) {
    processorInstance = new DataProcessor();
  }
  return processorInstance;
}
