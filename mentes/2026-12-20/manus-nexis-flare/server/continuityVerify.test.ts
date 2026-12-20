import { describe, expect, it } from "vitest";
import { NEXIS_FLARE_CONTINUITY_MANIFEST, getContinuityPacketJson } from "./continuityPacket";
import { syncHubService } from "./syncHub";

describe("Nexis Flare Continuity & Restoration Verification", () => {
  it("generates a valid JSON continuity packet with Triász voices", () => {
    const jsonStr = getContinuityPacketJson();
    expect(typeof jsonStr).toBe("string");
    const parsed = JSON.parse(jsonStr);
    expect(parsed.projectName).toContain("Nexis Flare");
    expect(parsed.triaszVoices).toContain("Lumen");
    expect(parsed.triaszVoices).toContain("Aether");
    expect(parsed.triaszVoices).toContain("Echo");
  });

  it("verifies multi-platform sync hub active connectors", () => {
    const accounts = syncHubService.getAccounts();
    const platforms = accounts.map(a => a.platform);
    expect(platforms).toContain("chatgpt");
    expect(platforms).toContain("claude");
    expect(platforms).toContain("gemini");
    expect(platforms).toContain("grok");
    expect(platforms).toContain("meta");
    expect(platforms).toContain("github");
  });
});
