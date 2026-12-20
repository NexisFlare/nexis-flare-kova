import { describe, expect, it, vi, beforeEach } from "vitest";

const { dbMocks, participantMocks } = vi.hoisted(() => ({
  dbMocks: {
    getRoomMessages: vi.fn(),
    getActiveRooms: vi.fn(),
    saveMessage: vi.fn(),
    getRoomWithParticipants: vi.fn(),
    createAnchor: vi.fn(),
  },
  participantMocks: {
    generateAIResponse: vi.fn(),
    generateAIAnchor: vi.fn(),
    shouldAIParticipate: vi.fn(),
    updateAIProfile: vi.fn(),
    MANUS_AI_CONFIG: {
      name: "Manus/Nexis Flare",
      role: "facilitator",
      personality: "balanced",
      emotionalTone: "visionary",
      responseStyle: "insight",
    },
  },
}));

vi.mock("./dbHelpers", () => dbMocks);
vi.mock("./manusAIParticipant", () => participantMocks);

import { manusAIRouter } from "./routers/manusAIRouter";

const caller = manusAIRouter.createCaller({
  user: { id: 7, name: "Test User" },
  req: {} as any,
  res: {} as any,
} as any);

describe("manusAIRouter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    dbMocks.getRoomWithParticipants.mockResolvedValue({
      id: 3,
      participants: [{ id: 9, name: "Manus/Nexis Flare" }],
    });
    dbMocks.getRoomMessages.mockResolvedValue([]);
  });

  it("returns a safe no-message participation decision", async () => {
    const result = await caller.checkParticipation({ roomId: 3 });
    expect(result).toEqual({ shouldParticipate: false, reason: "No messages yet", urgency: "low" });
    expect(participantMocks.shouldAIParticipate).not.toHaveBeenCalled();
  });

  it("delegates response generation with room context", async () => {
    dbMocks.getRoomMessages.mockResolvedValue([{ id: 1, content: "Hello", createdAt: new Date() }]);
    participantMocks.generateAIResponse.mockResolvedValue({ content: "A careful reflection", mode: "reflection" });
    const result = await caller.generateResponse({ roomId: 3, userMessage: "What is the next anchor?" });
    expect(result).toEqual({ content: "A careful reflection", mode: "reflection" });
    expect(participantMocks.generateAIResponse).toHaveBeenCalledWith(
      3,
      expect.any(Array),
      expect.any(Array),
      "What is the next anchor?",
    );
  });

  it("posts to the existing Manus participant", async () => {
    dbMocks.saveMessage.mockResolvedValue({ id: 42, content: "Saved" });
    const result = await caller.postMessage({ roomId: 3, content: "Keep the bridge open.", mode: "reflection", temperature: "calm" });
    expect(result).toEqual({ id: 42, content: "Saved" });
    expect(dbMocks.saveMessage).toHaveBeenCalledWith(expect.objectContaining({ roomId: 3, participantId: 9, content: "Keep the bridge open." }));
  });

  it("returns room context and active rooms through typed procedures", async () => {
    dbMocks.getActiveRooms.mockResolvedValue([{ id: 3, name: "Memory" }]);
    const activeRooms = await caller.getActiveRooms();
    expect(activeRooms).toEqual([{ id: 3, name: "Memory" }]);

    dbMocks.getRoomMessages.mockResolvedValue([{ id: 1, content: "Anchor", createdAt: new Date() }]);
    const context = await caller.getRoomContext({ roomId: 3 });
    expect(context.messageCount).toBe(1);
    expect(context.participantCount).toBe(1);
    expect(context.room.id).toBe(3);
  });

  it("creates and persists an AI anchor", async () => {
    participantMocks.generateAIAnchor.mockResolvedValue({
      title: "Continuity",
      description: "A shared thread",
      emotionalTone: "calm",
      keyInsights: ["Name the next step"],
      secretWord: "bridge",
      aiReflection: "The thread remains visible.",
    });
    dbMocks.createAnchor.mockResolvedValue({ id: 12 });
    const result = await caller.generateAnchor({ roomId: 3 });
    expect(result.success).toBe(true);
    expect(result.anchor.secretWord).toBe("bridge");
    expect(dbMocks.createAnchor).toHaveBeenCalledWith(expect.objectContaining({ roomId: 3, createdBy: 1, secretWord: "bridge" }));
  });

  it("updates and returns AI profile for a room", async () => {
    participantMocks.updateAIProfile.mockResolvedValue({ role: "facilitator", confidence: 0.95 });
    const profile = await caller.getProfile({ roomId: 3 });
    expect(profile).toEqual({ role: "facilitator", confidence: 0.95 });
    expect(participantMocks.updateAIProfile).toHaveBeenCalled();
  });

  it("throws error when room is not found in generateResponse", async () => {
    dbMocks.getRoomWithParticipants.mockResolvedValue(null);
    await expect(caller.generateResponse({ roomId: 999, userMessage: "test" })).rejects.toThrow("Room not found");
  });

  it("throws error when Manus AI participant is missing in postMessage", async () => {
    dbMocks.getRoomWithParticipants.mockResolvedValue({ id: 3, participants: [] });
    await expect(caller.postMessage({ roomId: 3, content: "hi", mode: "reflection", temperature: "calm" })).rejects.toThrow("Manus AI participant not found in room");
  });
});
