import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the claude-agent-sdk before importing ClaudeClient
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
  query: vi.fn(),
}));

import { ClaudeClient } from "../../src/bridge/claude-client.js";
import { query } from "@anthropic-ai/claude-agent-sdk";

const mockQuery = vi.mocked(query);

function createConfig() {
  return {
    workingDir: "/tmp/test",
    maxTurns: 5,
    allowedTools: ["Read", "Glob"] as readonly string[],
    sessionTimeoutMs: 30000,
  };
}

describe("ClaudeClient", () => {
  let client: ClaudeClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new ClaudeClient(createConfig());
  });

  it("should send a new message and return result", async () => {
    mockQuery.mockReturnValue(
      (async function* () {
        yield {
          type: "result" as const,
          subtype: "success" as const,
          session_id: "sess_123",
          result: "Here is the answer",
          total_cost_usd: 0.005,
        };
      })() as any,
    );

    const response = await client.sendMessage("What is this?");

    expect(response.text).toBe("Here is the answer");
    expect(response.sessionId).toBe("sess_123");
    expect(response.costUsd).toBe(0.005);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        prompt: "What is this?",
        options: expect.objectContaining({
          maxTurns: 5,
          cwd: "/tmp/test",
          allowedTools: ["Read", "Glob"],
        }),
      }),
    );
  });

  it("should resume an existing session", async () => {
    mockQuery.mockReturnValue(
      (async function* () {
        yield {
          type: "result" as const,
          subtype: "success" as const,
          session_id: "sess_123",
          result: "Continued response",
          total_cost_usd: 0.003,
        };
      })() as any,
    );

    await client.sendMessage("Continue", "sess_existing");

    expect(mockQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        options: expect.objectContaining({
          resume: "sess_existing",
        }),
      }),
    );
  });

  it("should handle error_during_execution", async () => {
    mockQuery.mockReturnValue(
      (async function* () {
        yield {
          type: "result" as const,
          subtype: "error_during_execution" as const,
          session_id: "sess_err",
          error: "Something went wrong",
          total_cost_usd: 0,
        };
      })() as any,
    );

    await expect(client.sendMessage("test")).rejects.toThrow(
      "Claude Code error",
    );
  });

  it("should handle error_max_turns", async () => {
    mockQuery.mockReturnValue(
      (async function* () {
        yield {
          type: "assistant" as const,
          message: {
            content: [{ type: "text" as const, text: "Partial work" }],
          },
        };
        yield {
          type: "result" as const,
          subtype: "error_max_turns" as const,
          session_id: "sess_max",
          result: "Partial work",
          total_cost_usd: 0.02,
        };
      })() as any,
    );

    const response = await client.sendMessage("complex task");
    expect(response.text).toContain("最大推理轮次限制");
  });

  it("should return fallback text when no content", async () => {
    mockQuery.mockReturnValue(
      (async function* () {
        yield {
          type: "result" as const,
          subtype: "success" as const,
          session_id: "sess_empty",
          result: "",
          total_cost_usd: 0,
        };
      })() as any,
    );

    const response = await client.sendMessage("test");
    expect(response.text).toBe("[Claude Code 未返回任何内容]");
  });

  it("should propagate query errors", async () => {
    mockQuery.mockReturnValue(
      (async function* () {
        throw new Error("Connection failed");
      })() as any,
    );

    await expect(client.sendMessage("test")).rejects.toThrow(
      "Connection failed",
    );
  });
});
