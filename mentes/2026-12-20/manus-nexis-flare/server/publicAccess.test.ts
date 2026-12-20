import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createGuestContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("public guest access boundaries", () => {
  it("keeps external model calls behind authentication", async () => {
    const caller = appRouter.createCaller(createGuestContext());

    await expect(
      caller.ai.callPlatform({ platform: "claude", messages: [] }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    await expect(
      caller.ai.callAllPlatforms({ messages: [] }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("keeps personal anchors and external sync behind authentication", async () => {
    const caller = appRouter.createCaller(createGuestContext());

    await expect(
      caller.ai.createAnchor({
        roomId: "public-room",
        threadId: "public-thread",
        messages: [],
      }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    await expect(
      caller.ai.syncToDrive({ roomId: "public-room", format: "markdown" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    await expect(
      caller.ai.syncToGitHub({ roomId: "public-room", repository: "owner/repo", branch: "main" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("keeps Flame Mirror personal records behind authentication", async () => {
    const caller = appRouter.createCaller(createGuestContext());

    await expect(caller.flameMirror.getMyImprints()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.flameMirror.getMyAnchors()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.flameMirror.getAnchor({ id: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.flameMirror.updateAnchor({ id: 1, name: "Guest attempt" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.flameMirror.deleteAnchor({ id: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.flameMirror.getAnchorVersions({ anchorId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
