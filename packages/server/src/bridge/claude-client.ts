import { query } from "@anthropic-ai/claude-agent-sdk";
import { createLogger } from "./utils.js";

const log = createLogger("ClaudeClient");

export interface ClaudeClientConfig {
  readonly workingDir: string;
  readonly maxTurns: number;
  readonly allowedTools: readonly string[];
  readonly sessionTimeoutMs: number;
  readonly model?: string;
  readonly soul?: string;
  readonly systemPromptAppend?: string;
}

export interface ClaudeResponse {
  readonly text: string;
  readonly sessionId: string;
  readonly costUsd: number;
}

export class ClaudeClient {
  private readonly config: ClaudeClientConfig;

  constructor(config: ClaudeClientConfig) {
    this.config = config;
  }

  /**
   * Build the system prompt, optionally injecting soul and appended instructions.
   */
  private buildSystemPrompt(): { type: "preset"; preset: "claude_code" } | { type: "custom"; value: string } {
    const parts: string[] = [];

    if (this.config.soul) {
      parts.push(`# SOUL\n${this.config.soul}`);
    }
    if (this.config.systemPromptAppend) {
      parts.push(this.config.systemPromptAppend);
    }

    if (parts.length === 0) {
      return { type: "preset" as const, preset: "claude_code" as const };
    }

    return {
      type: "custom" as const,
      value: parts.join("\n\n"),
    };
  }

  /**
   * Send a prompt to Claude Code and get a response.
   * If resumeSessionId is provided, continues an existing session.
   */
  async sendMessage(
    prompt: string,
    resumeSessionId?: string,
  ): Promise<ClaudeResponse> {
    log.info(
      `Sending message to Claude Code${resumeSessionId ? ` (resuming ${resumeSessionId})` : " (new session)"}`,
    );

    let resultText = "";
    let sessionId = "";
    let costUsd = 0;

    try {
      for await (const message of query({
        prompt,
        options: {
          allowedTools: [...this.config.allowedTools],
          maxTurns: this.config.maxTurns,
          cwd: this.config.workingDir,
          ...(resumeSessionId ? { resume: resumeSessionId } : {}),
          ...(this.config.model ? { model: this.config.model } : {}),
          systemPrompt: this.buildSystemPrompt(),
        },
      })) {
        if (message.type === "assistant") {
          for (const block of message.message.content) {
            if (block.type === "text") {
              resultText += block.text;
            }
          }
        }

        if (message.type === "result") {
          sessionId = message.session_id;
          if (message.subtype === "success") {
            resultText = message.result;
            costUsd = message.total_cost_usd;
          } else if (message.subtype === "error_during_execution") {
            throw new Error(
              `Claude Code error: ${String((message as any).error ?? "unknown")}`,
            );
          } else if (message.subtype === "error_max_turns") {
            resultText += "\n\n[已达到最大推理轮次限制]";
          }
        }
      }
    } catch (error) {
      log.error("Claude Code query failed:", error);
      throw error;
    }

    log.info(
      `Claude response received (session: ${sessionId}, cost: $${costUsd.toFixed(4)})`,
    );

    return {
      text: resultText || "[Claude Code 未返回任何内容]",
      sessionId,
      costUsd,
    };
  }
}
