import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function anonymousContext(): TrpcContext {
  return { user: undefined, req: {} as TrpcContext["req"], res: {} as TrpcContext["res"] };
}

describe("evidence router", () => {
  it("is registered in the application router", () => {
    expect(Object.keys(appRouter._def.record)).toContain("evidence");
  });

  it("does not expose the private list to anonymous visitors", async () => {
    const caller = appRouter.createCaller(anonymousContext());
    await expect(caller.evidence.mine()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("does not allow anonymous uploads", async () => {
    const caller = appRouter.createCaller(anonymousContext());
    await expect(caller.evidence.upload({ title: "x", fileName: "x.txt", mimeType: "text/plain", base64: "data:text/plain;base64,eA==" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
