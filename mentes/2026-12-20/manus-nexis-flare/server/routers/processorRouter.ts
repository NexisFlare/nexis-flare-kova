import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { getDataProcessor } from "../agent/DataProcessor";

export const processorRouter = router({
  /**
   * Process data
   */
  processData: publicProcedure
    .input(
      z.object({
        source: z.string(),
        content: z.string(),
        contextKeywords: z.array(z.string()).default([]),
      })
    )
    .mutation(async ({ input }) => {
      const processor = getDataProcessor();

      const processed = processor.processData(
        input.source,
        input.content,
        input.contextKeywords
      );

      return {
        success: true,
        id: processed.id,
        metadata: processed.metadata,
        processedAt: processed.processedAt,
      };
    }),

  /**
   * Enrich data
   */
  enrichData: publicProcedure
    .input(
      z.object({
        data: z.any(),
        contextData: z.array(z.any()).default([]),
      })
    )
    .mutation(async ({ input }) => {
      const processor = getDataProcessor();

      const enrichment = processor.enrichData(input.data, input.contextData);

      return {
        success: true,
        enrichments: enrichment.enrichments,
        enrichedData: enrichment.enrichedData,
      };
    }),

  /**
   * Get processed data
   */
  getProcessedData: publicProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .query(async ({ input }) => {
      const processor = getDataProcessor();

      const data = processor.getProcessedData(input.id);

      return {
        success: !!data,
        data,
      };
    }),

  /**
   * Get all processed data
   */
  getAllProcessedData: publicProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      const processor = getDataProcessor();

      const data = processor.getAllProcessedData(input.limit);

      return {
        success: true,
        data,
        count: data.length,
      };
    }),

  /**
   * Filter by relevance
   */
  filterByRelevance: publicProcedure
    .input(
      z.object({
        minScore: z.number().default(0.5),
      })
    )
    .query(async ({ input }) => {
      const processor = getDataProcessor();

      const data = processor.filterByRelevance(input.minScore);

      return {
        success: true,
        data,
        count: data.length,
      };
    }),

  /**
   * Filter by importance
   */
  filterByImportance: publicProcedure
    .input(
      z.object({
        minImportance: z.number().default(3),
      })
    )
    .query(async ({ input }) => {
      const processor = getDataProcessor();

      const data = processor.filterByImportance(input.minImportance);

      return {
        success: true,
        data,
        count: data.length,
      };
    }),

  /**
   * Get enriched data
   */
  getEnrichedData: publicProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .query(async ({ input }) => {
      const processor = getDataProcessor();

      const data = processor.getEnrichedData(input.id);

      return {
        success: !!data,
        data,
      };
    }),

  /**
   * Get all enriched data
   */
  getAllEnrichedData: publicProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      const processor = getDataProcessor();

      const data = processor.getAllEnrichedData(input.limit);

      return {
        success: true,
        data,
        count: data.length,
      };
    }),

  /**
   * Get statistics
   */
  getStatistics: publicProcedure.query(async () => {
    const processor = getDataProcessor();

    const stats = processor.getStatistics();

    return {
      success: true,
      statistics: stats,
    };
  }),

  /**
   * Export processor data
   */
  exportProcessorData: publicProcedure.query(async () => {
    const processor = getDataProcessor();

    const data = processor.exportData();

    return {
      success: true,
      data,
      exportedAt: new Date().toISOString(),
    };
  }),
});
