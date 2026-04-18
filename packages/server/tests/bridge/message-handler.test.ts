import { describe, it, expect, vi, beforeEach } from "vitest";
import { MessageHandler } from "../../src/bridge/message-handler.js";
import type { ClaudeClient, ClaudeResponse } from "../../src/bridge/claude-client.js";
import type { FeishuClient, FeishuMessage } from "../../src/bridge/feishu-client.js";
import type { MessageRepository } from "../../src/repositories/message-repository.js";
import { SessionManager } from "../../src/bridge/session-manager.js";

function createMockFeishu(): FeishuClient & { sendMessage: ReturnType<typeof vi.fn> } {
  return {
    sendMessage: vi.fn().mockResolvedValue(undefined),
    start: vi.fn().mockResolvedValue(undefined),
  } as any;
}

function createMockClaude(): ClaudeClient & { sendMessage: ReturnType<typeof vi.fn> } {
  return {
    sendMessage: vi.fn().mockResolvedValue({
      text: "Hello from Claude!",
      sessionId: "test-session-id",
      costUsd: 0.01,
    } satisfies ClaudeResponse),
  } as any;
}

function createMockMessageRepo(): MessageRepository & { create: ReturnType<typeof vi.fn> } {
  return {
    create: vi.fn().mockResolvedValue({ id: "msg-id-001" }),
    findByAgent: vi.fn().mockResolvedValue([]),
    findSessionsByAgent: vi.fn().mockResolvedValue([]),
    findBySession: vi.fn().mockResolvedValue([]),
    countByAgent: vi.fn().mockResolvedValue(0),
    countSessionsByAgent: vi.fn().mockResolvedValue(0),
  } as any;
}

function createMessage(overrides: Partial<FeishuMessage> = {}): FeishuMessage {
  return {
    messageId: "msg_001",
    chatId: "chat_001",
    chatType: "p2p",
    messageType: "text",
    content: JSON.stringify({ text: "hello" }),
    openId: "user_001",
    ...overrides,
  };
}

describe("MessageHandler", () => {
  let feishu: ReturnType<typeof createMockFeishu>;
  let claude: ReturnType<typeof createMockClaude>;
  let sessions: SessionManager;
  let handler: MessageHandler;

  beforeEach(() => {
    feishu = createMockFeishu();
    claude = createMockClaude();
    sessions = new SessionManager(30_000);
    handler = new MessageHandler(feishu, claude, sessions);
  });

  describe("normal messages", () => {
    it("should send user message to Claude and reply", async () => {
      await handler.handle(createMessage());
      // Wait for queue to process
      await new Promise((r) => setTimeout(r, 50));

      expect(claude.sendMessage).toHaveBeenCalledWith("hello", undefined);
      expect(feishu.sendMessage).toHaveBeenCalledWith(
        "chat_001",
        "Hello from Claude!",
      );
    });

    it("should resume existing session", async () => {
      // First message creates session
      await handler.handle(createMessage());
      await new Promise((r) => setTimeout(r, 50));

      // Second message should resume
      await handler.handle(
        createMessage({
          content: JSON.stringify({ text: "follow up" }),
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(claude.sendMessage).toHaveBeenCalledTimes(2);
      expect(claude.sendMessage).toHaveBeenLastCalledWith(
        "follow up",
        "test-session-id",
      );
    });

    it("should handle Claude errors gracefully", async () => {
      claude.sendMessage.mockRejectedValueOnce(new Error("Claude failed"));

      await handler.handle(createMessage());
      await new Promise((r) => setTimeout(r, 50));

      expect(feishu.sendMessage).toHaveBeenCalledWith(
        "chat_001",
        expect.stringContaining("Claude failed"),
      );
    });

    it("should strip @mention from group messages", async () => {
      await handler.handle(
        createMessage({
          chatType: "group",
          content: JSON.stringify({ text: "@_user_1 hello bot" }),
          mentions: [{ key: "@_user_1", name: "CCBot" }],
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(claude.sendMessage).toHaveBeenCalledWith(
        "hello bot",
        undefined,
      );
    });
  });

  describe("commands", () => {
    it("should handle /new command", async () => {
      // Create a session first
      await handler.handle(createMessage());
      await new Promise((r) => setTimeout(r, 50));

      // Reset session
      await handler.handle(
        createMessage({
          content: JSON.stringify({ text: "/new" }),
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(feishu.sendMessage).toHaveBeenCalledWith(
        "chat_001",
        expect.stringContaining("会话已重置"),
      );
      expect(sessions.get("user_001")).toBeNull();
    });

    it("should handle /help command", async () => {
      await handler.handle(
        createMessage({
          content: JSON.stringify({ text: "/help" }),
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(feishu.sendMessage).toHaveBeenCalledWith(
        "chat_001",
        expect.stringContaining("CCRemote"),
      );
      expect(claude.sendMessage).not.toHaveBeenCalled();
    });

    it("should handle /status with no session", async () => {
      await handler.handle(
        createMessage({
          content: JSON.stringify({ text: "/status" }),
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(feishu.sendMessage).toHaveBeenCalledWith(
        "chat_001",
        expect.stringContaining("没有活跃会话"),
      );
    });

    it("should handle /status with active session", async () => {
      // Create session
      await handler.handle(createMessage());
      await new Promise((r) => setTimeout(r, 50));

      // Check status
      await handler.handle(
        createMessage({
          content: JSON.stringify({ text: "/status" }),
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(feishu.sendMessage).toHaveBeenLastCalledWith(
        "chat_001",
        expect.stringContaining("会话 ID"),
      );
    });

    it("should handle unknown commands", async () => {
      await handler.handle(
        createMessage({
          content: JSON.stringify({ text: "/unknown" }),
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(feishu.sendMessage).toHaveBeenCalledWith(
        "chat_001",
        expect.stringContaining("未知指令"),
      );
    });
  });

  describe("empty messages", () => {
    it("should ignore empty text", async () => {
      await handler.handle(
        createMessage({
          content: JSON.stringify({ text: "" }),
        }),
      );
      await new Promise((r) => setTimeout(r, 50));

      expect(claude.sendMessage).not.toHaveBeenCalled();
      expect(feishu.sendMessage).not.toHaveBeenCalled();
    });
  });

  describe("message persistence", () => {
    let messageRepo: ReturnType<typeof createMockMessageRepo>;
    let persistHandler: MessageHandler;

    beforeEach(() => {
      messageRepo = createMockMessageRepo();
      persistHandler = new MessageHandler(feishu, claude, sessions, undefined, {
        agentId: "agent-001",
        messageRepo,
      });
    });

    it("should save user and assistant messages", async () => {
      await persistHandler.handle(createMessage());
      await new Promise((r) => setTimeout(r, 50));

      expect(messageRepo.create).toHaveBeenCalledTimes(2);

      // First call: user message
      const userCall = messageRepo.create.mock.calls[0][0];
      expect(userCall.role).toBe("user");
      expect(userCall.content).toBe("hello");
      expect(userCall.agentId).toBe("agent-001");

      // Second call: assistant message
      const assistantCall = messageRepo.create.mock.calls[1][0];
      expect(assistantCall.role).toBe("assistant");
      expect(assistantCall.content).toBe("Hello from Claude!");
      expect(assistantCall.costUsdMicro).toBe(10000); // 0.01 * 1_000_000
    });

    it("should not save messages when no agentId/repo provided", async () => {
      // Default handler has no agentId/repo
      await handler.handle(createMessage());
      await new Promise((r) => setTimeout(r, 50));

      expect(messageRepo.create).not.toHaveBeenCalled();
    });

    it("should not crash if message save fails", async () => {
      messageRepo.create.mockRejectedValueOnce(new Error("DB error"));

      await persistHandler.handle(createMessage());
      await new Promise((r) => setTimeout(r, 50));

      // Should still send response despite save failure
      expect(feishu.sendMessage).toHaveBeenCalledWith(
        "chat_001",
        "Hello from Claude!",
      );
    });
  });
});
