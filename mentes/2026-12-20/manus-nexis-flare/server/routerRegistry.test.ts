import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

describe("Főnix Nexis Flare tRPC router registry", () => {
  it("exposes every restored Phoenix/Nexis domain router", () => {
    const registered = appRouter._def.record as Record<string, unknown>;

    expect(Object.keys(registered)).toEqual(
      expect.arrayContaining([
        "models",
        "agents",
        "memory",
        "processor",
        "scraper",
        "hashtags",
        "swarm",
        "resonance",
        "syncHub",
        "manusAI",
      ])
    );
  });
});
