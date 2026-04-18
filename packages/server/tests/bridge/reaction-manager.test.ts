import { describe, it, expect, vi, beforeEach } from "vitest";
import { ReactionManager } from "../../src/bridge/reaction-manager.js";

function createMockApiClient() {
  return {
    im: {
      messageReaction: {
        create: vi.fn().mockResolvedValue({
          data: { reaction_id: "reaction_123" },
        }),
        delete: vi.fn().mockResolvedValue({}),
      },
    },
  } as any;
}

describe("ReactionManager", () => {
  let apiClient: ReturnType<typeof createMockApiClient>;
  let manager: ReactionManager;

  beforeEach(() => {
    apiClient = createMockApiClient();
    manager = new ReactionManager(apiClient);
  });

  describe("addThinking", () => {
    it("should add OnIt reaction and return reaction_id", async () => {
      const result = await manager.addThinking("msg_001");

      expect(result).toBe("reaction_123");
      expect(apiClient.im.messageReaction.create).toHaveBeenCalledWith({
        path: { message_id: "msg_001" },
        data: { reaction_type: { emoji_type: "OnIt" } },
      });
    });

    it("should return null on failure without throwing", async () => {
      apiClient.im.messageReaction.create.mockRejectedValue(
        new Error("API error"),
      );

      const result = await manager.addThinking("msg_001");
      expect(result).toBeNull();
    });
  });

  describe("removeReaction", () => {
    it("should delete reaction by id", async () => {
      await manager.removeReaction("msg_001", "reaction_123");

      expect(apiClient.im.messageReaction.delete).toHaveBeenCalledWith({
        path: { message_id: "msg_001", reaction_id: "reaction_123" },
      });
    });

    it("should not throw on failure", async () => {
      apiClient.im.messageReaction.delete.mockRejectedValue(
        new Error("API error"),
      );

      await expect(
        manager.removeReaction("msg_001", "reaction_123"),
      ).resolves.toBeUndefined();
    });
  });

  describe("addDone", () => {
    it("should add DONE reaction", async () => {
      await manager.addDone("msg_001");

      expect(apiClient.im.messageReaction.create).toHaveBeenCalledWith({
        path: { message_id: "msg_001" },
        data: { reaction_type: { emoji_type: "DONE" } },
      });
    });

    it("should not throw on failure", async () => {
      apiClient.im.messageReaction.create.mockRejectedValue(
        new Error("API error"),
      );

      await expect(manager.addDone("msg_001")).resolves.toBeUndefined();
    });
  });

  describe("finishProcessing", () => {
    it("should remove thinking and add done", async () => {
      await manager.finishProcessing("msg_001", "reaction_123");

      expect(apiClient.im.messageReaction.delete).toHaveBeenCalledWith({
        path: { message_id: "msg_001", reaction_id: "reaction_123" },
      });
      expect(apiClient.im.messageReaction.create).toHaveBeenCalledWith({
        path: { message_id: "msg_001" },
        data: { reaction_type: { emoji_type: "DONE" } },
      });
    });

    it("should skip removal if no thinking reaction id", async () => {
      await manager.finishProcessing("msg_001", null);

      expect(apiClient.im.messageReaction.delete).not.toHaveBeenCalled();
      expect(apiClient.im.messageReaction.create).toHaveBeenCalled();
    });
  });
});
