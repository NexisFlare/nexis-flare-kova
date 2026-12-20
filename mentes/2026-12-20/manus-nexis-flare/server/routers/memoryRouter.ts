import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  getEchoMemory,
  MemoryAnchorSchema,
  type MemoryAnchorInput,
} from "../agent/EchoMemory";

export const memoryRouter = router({
  /**
   * Create a new memory anchor
   */
  createAnchor: publicProcedure
    .input(MemoryAnchorSchema)
    .mutation(async ({ input }) => {
      const memory = getEchoMemory();

      const anchor = memory.createAnchor(
        input.content,
        input.category,
        input.tags,
        input.importance as 1 | 2 | 3 | 4 | 5
      );

      return {
        success: true,
        anchor,
        message: `Memory anchor created: ${anchor.id}`,
      };
    }),

  /**
   * Get all memory anchors
   */
  getAllAnchors: publicProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      const memory = getEchoMemory();
      const anchors = memory.getAllAnchors(input.limit);

      return {
        success: true,
        anchors,
        count: anchors.length,
      };
    }),

  /**
   * Get anchors by category
   */
  getAnchorsByCategory: publicProcedure
    .input(
      z.object({
        category: z.enum([
          "session",
          "milestone",
          "conversation",
          "decision",
          "learning",
        ]),
      })
    )
    .query(async ({ input }) => {
      const memory = getEchoMemory();
      const anchors = memory.getAnchorsByCategory(input.category);

      return {
        success: true,
        anchors,
        count: anchors.length,
        category: input.category,
      };
    }),

  /**
   * Get anchors by tag
   */
  getAnchorsByTag: publicProcedure
    .input(
      z.object({
        tag: z.string(),
      })
    )
    .query(async ({ input }) => {
      const memory = getEchoMemory();
      const anchors = memory.getAnchorsByTag(input.tag);

      return {
        success: true,
        anchors,
        count: anchors.length,
        tag: input.tag,
      };
    }),

  /**
   * Add web memory (from scraping)
   */
  addWebMemory: publicProcedure
    .input(
      z.object({
        source: z.string(),
        contentSnippet: z.string(),
        hashtagsFound: z.array(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      const memory = getEchoMemory();

      memory.addWebMemory(
        input.source,
        input.contentSnippet,
        input.hashtagsFound
      );

      return {
        success: true,
        message: `Web memory added from ${input.source}`,
      };
    }),

  /**
   * Load external memory from JSON
   */
  loadExternalMemory: publicProcedure
    .input(
      z.object({
        jsonData: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const memory = getEchoMemory();

      const success = memory.loadExternalMemory(input.jsonData);

      return {
        success,
        message: success
          ? "External memory loaded successfully"
          : "Failed to load external memory - invalid format",
      };
    }),

  /**
   * Export memory as JSON
   */
  exportAsJSON: publicProcedure.query(async () => {
    const memory = getEchoMemory();
    const json = memory.exportAsJSON();

    return {
      success: true,
      data: json,
      format: "json",
      exportedAt: new Date().toISOString(),
    };
  }),

  /**
   * Export memory as Markdown
   */
  exportAsMarkdown: publicProcedure.query(async () => {
    const memory = getEchoMemory();
    const markdown = memory.exportAsMarkdown();

    return {
      success: true,
      data: markdown,
      format: "markdown",
      exportedAt: new Date().toISOString(),
    };
  }),

  /**
   * Export memory as plain text
   */
  exportAsText: publicProcedure.query(async () => {
    const memory = getEchoMemory();
    const text = memory.exportAsText();

    return {
      success: true,
      data: text,
      format: "text",
      exportedAt: new Date().toISOString(),
    };
  }),

  /**
   * Get memory statistics
   */
  getStatistics: publicProcedure.query(async () => {
    const memory = getEchoMemory();
    const stats = memory.getStatistics();

    return {
      success: true,
      statistics: stats,
      message: `Memory contains ${stats.totalAnchors} anchors across ${Object.keys(stats.byCategory).length} categories`,
    };
  }),
});
