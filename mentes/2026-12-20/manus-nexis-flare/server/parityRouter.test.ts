import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function guestContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("human-agent parity contribution boundary", () => {
  it("requires the same authenticated session for a human or agent contribution", async () => {
    const caller = appRouter.createCaller(guestContext());
    const base = {
      title: "Parity trial",
      workMode: "plan" as const,
      goal: "Build the same next-step plan",
      participantLabel: "Parázs",
      content: "A shared contribution",
      origin: "local_workshop" as const,
    };

    await expect(caller.parity.submitContribution({ ...base, participantType: "human" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.parity.submitContribution({ ...base, participantType: "ai", participantLabel: "Claude" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("does not expose another participant's stored contribution to a guest", async () => {
    const caller = appRouter.createCaller(guestContext());
    await expect(caller.parity.getMyContribution({ contributionId: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.parity.listMyContributions()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
