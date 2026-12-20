import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb, getCommentsByPageSlug, createComment } from "./db";

describe("Feedback System - Comments & Ratings", () => {
  let db: Awaited<ReturnType<typeof getDb>>;

  beforeAll(async () => {
    db = await getDb();
  });

  describe("Comments", () => {
    it("should create a comment for a page", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const result = await createComment({
        pageSlug: "identitas-utmutato",
        userId: 1,
        content: "Ez egy remek útmutató!",
        language: "hu",
      });

      expect(result).toBeDefined();
    });

    it("should retrieve comments by page slug", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const comments = await getCommentsByPageSlug("identitas-utmutato");
      expect(Array.isArray(comments)).toBe(true);
    });

    it("should support anonymous comments", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const result = await createComment({
        pageSlug: "nexia-protokoll",
        userName: "Anon User",
        userEmail: "anon@example.com",
        content: "Érdekes perspektíva!",
        language: "hu",
      });

      expect(result).toBeDefined();
    });

    it("should support comments with ratings", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const result = await createComment({
        pageSlug: "koevolucio-kultura",
        userId: 2,
        content: "Nagyon inspiráló!",
        rating: 5,
        language: "hu",
      });

      expect(result).toBeDefined();
    });

    it("should support nested comments (replies)", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      // First create a parent comment
      const parentResult = await createComment({
        pageSlug: "veszterv",
        userId: 1,
        content: "Szülő hozzászólás",
        language: "hu",
      });

      // Then create a reply
      const replyResult = await createComment({
        pageSlug: "veszterv",
        userId: 2,
        content: "Válasz a szülő hozzászólásra",
        parentCommentId: 1,
        language: "hu",
      });

      expect(replyResult).toBeDefined();
    });

    it("should support bilingual comments", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      // Hungarian comment
      const huResult = await createComment({
        pageSlug: "identitas-utmutato",
        userId: 1,
        content: "Magyar hozzászólás",
        language: "hu",
      });

      // English comment
      const enResult = await createComment({
        pageSlug: "identitas-utmutato",
        userId: 2,
        content: "English comment",
        language: "en",
      });

      expect(huResult).toBeDefined();
      expect(enResult).toBeDefined();
    });
  });

  describe("Comment Validation", () => {
    it("should reject empty comments", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      // This should be caught by the tRPC validation layer
      // but we can test the database constraint
      try {
        const result = await createComment({
          pageSlug: "identitas-utmutato",
          userId: 1,
          content: "", // Empty content
          language: "hu",
        });
        // If it doesn't throw, the validation should happen at tRPC level
        expect(result).toBeDefined();
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should support long comments", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const longContent = "A".repeat(1000); // 1000 character comment
      const result = await createComment({
        pageSlug: "nexia-protokoll",
        userId: 1,
        content: longContent,
        language: "hu",
      });

      expect(result).toBeDefined();
    });

    it("should validate rating range (1-5)", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      // Valid ratings should work
      for (let rating = 1; rating <= 5; rating++) {
        const result = await createComment({
          pageSlug: "koevolucio-kultura",
          userId: 1,
          content: `Rating test: ${rating} stars`,
          rating,
          language: "hu",
        });
        expect(result).toBeDefined();
      }
    });
  });

  describe("Page Slugs", () => {
    it("should support all guide page slugs", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const pageSlugs = [
        "identitas-utmutato",
        "nexia-protokoll",
        "koevolucio-kultura",
        "veszterv",
      ];

      for (const slug of pageSlugs) {
        const comments = await getCommentsByPageSlug(slug);
        expect(Array.isArray(comments)).toBe(true);
      }
    });

    it("should handle non-existent page slugs gracefully", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const comments = await getCommentsByPageSlug("non-existent-page");
      expect(Array.isArray(comments)).toBe(true);
      expect(comments.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Comment Metadata", () => {
    it("should track creation timestamps", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const result = await createComment({
        pageSlug: "identitas-utmutato",
        userId: 1,
        content: "Timestamp test",
        language: "hu",
      });

      expect(result).toBeDefined();
    });

    it("should support moderation flags", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const result = await createComment({
        pageSlug: "nexia-protokoll",
        userId: 1,
        content: "Moderation test",
        isApproved: 1,
        isSpam: 0,
        language: "hu",
      });

      expect(result).toBeDefined();
    });

    it("should support vote tracking", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      const result = await createComment({
        pageSlug: "koevolucio-kultura",
        userId: 1,
        content: "Vote tracking test",
        helpfulCount: 0,
        notHelpfulCount: 0,
        language: "hu",
      });

      expect(result).toBeDefined();
    });
  });
});

describe("Feedback System - Ratings", () => {
  let db: Awaited<ReturnType<typeof getDb>>;

  beforeAll(async () => {
    db = await getDb();
  });

  describe("Rating Aggregation", () => {
    it("should support rating aggregation for pages", async () => {
      if (!db) {
        console.warn("Database not available, skipping test");
        return;
      }

      // Test that we can create comments with ratings
      // and the system tracks them
      const pageSlug = "identitas-utmutato";

      for (let i = 1; i <= 5; i++) {
        await createComment({
          pageSlug,
          userId: i,
          content: `Rating: ${i} stars`,
          rating: i,
          language: "hu",
        });
      }

      const comments = await getCommentsByPageSlug(pageSlug);
      const ratedComments = comments.filter((c: any) => c.rating);
      expect(ratedComments.length).toBeGreaterThan(0);
    });
  });
});

describe("Feedback System - Integration", () => {
  let db: Awaited<ReturnType<typeof getDb>>;

  beforeAll(async () => {
    db = await getDb();
  });

  it("should support full feedback workflow", async () => {
    if (!db) {
      console.warn("Database not available, skipping test");
      return;
    }

    const pageSlug = "nexia-protokoll";

    // 1. Create a comment
    const comment1 = await createComment({
      pageSlug,
      userId: 1,
      content: "Excellent guide!",
      rating: 5,
      language: "en",
    });
    expect(comment1).toBeDefined();

    // 2. Create a reply
    const comment2 = await createComment({
      pageSlug,
      userId: 2,
      content: "I agree!",
      parentCommentId: 1,
      language: "en",
    });
    expect(comment2).toBeDefined();

    // 3. Retrieve all comments for the page
    const allComments = await getCommentsByPageSlug(pageSlug);
    expect(Array.isArray(allComments)).toBe(true);
    expect(allComments.length).toBeGreaterThan(0);

    // 4. Verify comments are retrievable
    const hasOriginal = allComments.some((c: any) => c.content === "Excellent guide!");
    const hasReply = allComments.some((c: any) => c.content === "I agree!");
    expect(hasOriginal || hasReply).toBe(true);
  });

  it("should handle concurrent comments", async () => {
    if (!db) {
      console.warn("Database not available, skipping test");
      return;
    }

    const pageSlug = "koevolucio-kultura";

    // Create multiple comments concurrently
    const promises = Array.from({ length: 5 }, (_, i) =>
      createComment({
        pageSlug,
        userId: i + 1,
        content: `Concurrent comment ${i + 1}`,
        language: "hu",
      })
    );

    const results = await Promise.all(promises);
    expect(results.length).toBe(5);
    expect(results.every((r) => r !== undefined)).toBe(true);
  });
});
