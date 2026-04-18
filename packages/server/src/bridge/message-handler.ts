import type { ClaudeClient } from "./claude-client.js";
import type { FeishuClient, FeishuMessage } from "./feishu-client.js";
import type { ReactionManager } from "./reaction-manager.js";
import type { SessionManager } from "./session-manager.js";
import type { MessageRepository } from "../repositories/message-repository.js";
import {
  createLogger,
  extractTextFromContent,
  parseCommand,
} from "./utils.js";

const log = createLogger("MessageHandler");

const HELP_TEXT = `CCRemote - 飞书 × Claude Code 桥接机器人

可用指令：
/new - 重置会话，开始新对话
/status - 查看当前会话状态
/help - 显示此帮助信息

直接发送文本消息即可与 Claude Code 对话。`;

export interface MessageHandlerOptions {
  readonly agentId?: string;
  readonly messageRepo?: MessageRepository;
}

export class MessageHandler {
  private readonly feishu: FeishuClient;
  private readonly claude: ClaudeClient;
  private readonly sessions: SessionManager;
  private readonly reactions: ReactionManager | null;
  private readonly agentId: string | null;
  private readonly messageRepo: MessageRepository | null;
  // Queue for messages per user to avoid concurrent processing
  private readonly messageQueues = new Map<string, Promise<void>>();

  constructor(
    feishu: FeishuClient,
    claude: ClaudeClient,
    sessions: SessionManager,
    reactions?: ReactionManager,
    options?: MessageHandlerOptions,
  ) {
    this.feishu = feishu;
    this.claude = claude;
    this.sessions = sessions;
    this.reactions = reactions ?? null;
    this.agentId = options?.agentId ?? null;
    this.messageRepo = options?.messageRepo ?? null;
  }

  /**
   * Handle an incoming Feishu message.
   * Messages from the same user are queued to prevent concurrent processing.
   */
  async handle(message: FeishuMessage): Promise<void> {
    const { openId } = message;

    // Queue messages per user
    const previousTask = this.messageQueues.get(openId) ?? Promise.resolve();
    const currentTask = previousTask.then(() =>
      this.processMessage(message).catch((error) => {
        log.error(`Error processing message from ${openId}:`, error);
      }),
    );
    this.messageQueues.set(openId, currentTask);
  }

  private async processMessage(message: FeishuMessage): Promise<void> {
    const { openId, chatId, content, mentions } = message;
    const text = extractTextFromContent(content, mentions);

    if (!text) {
      return;
    }

    log.info(`Message from ${openId}: ${text.slice(0, 100)}...`);

    // Check for commands
    const { isCommand, command } = parseCommand(text);
    if (isCommand) {
      await this.handleCommand(command, openId, chatId);
      return;
    }

    // Check if already processing
    if (this.sessions.isProcessing(openId)) {
      await this.feishu.sendMessage(chatId, "正在处理上一条消息，请稍候...");
      return;
    }

    // Mark as processing
    this.sessions.touch(openId, true);

    // Add thinking reaction to user's message
    const thinkingReactionId = await this.reactions?.addThinking(message.messageId) ?? null;

    try {
      // Get existing session or create new one
      const existingSession = this.sessions.get(openId);
      const resumeSessionId = existingSession?.sessionId;

      // Query Claude Code
      const response = await this.claude.sendMessage(text, resumeSessionId);

      // Update session
      this.sessions.set(openId, response.sessionId, chatId);

      // Persist messages
      await this.saveMessage({
        role: "user",
        content: text,
        sessionId: response.sessionId,
        openId,
        chatId,
        messageId: message.messageId,
      });
      await this.saveMessage({
        role: "assistant",
        content: response.text,
        sessionId: response.sessionId,
        openId,
        chatId,
        costUsdMicro: Math.round(response.costUsd * 1_000_000),
      });

      // Send response
      await this.feishu.sendMessage(chatId, response.text);

      // Finish reaction lifecycle: remove thinking, add done
      await this.reactions?.finishProcessing(message.messageId, thinkingReactionId);

      log.info(
        `Response sent to ${openId} (cost: $${response.costUsd.toFixed(4)})`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      log.error(`Failed to process message from ${openId}:`, errorMessage);

      // Remove thinking reaction on error too
      if (thinkingReactionId) {
        await this.reactions?.removeReaction(message.messageId, thinkingReactionId);
      }

      await this.feishu.sendMessage(
        chatId,
        `处理消息时出错: ${errorMessage}\n\n请尝试发送 /new 重置会话后重试。`,
      );

      // Reset session on error
      this.sessions.reset(openId);
    } finally {
      this.sessions.touch(openId, false);
    }
  }

  private async handleCommand(
    command: string,
    openId: string,
    chatId: string,
  ): Promise<void> {
    switch (command) {
      case "new":
        this.sessions.reset(openId);
        await this.feishu.sendMessage(chatId, "会话已重置，可以开始新的对话。");
        break;

      case "status": {
        const session = this.sessions.get(openId);
        if (session) {
          const idleTime = Math.round(
            (Date.now() - session.lastActiveAt) / 1000,
          );
          await this.feishu.sendMessage(
            chatId,
            `会话状态：\n- 会话 ID: ${session.sessionId.slice(0, 8)}...\n- 空闲时间: ${idleTime}s\n- 处理中: ${session.isProcessing ? "是" : "否"}\n- 活跃会话数: ${this.sessions.size()}`,
          );
        } else {
          await this.feishu.sendMessage(chatId, "当前没有活跃会话。");
        }
        break;
      }

      case "help":
        await this.feishu.sendMessage(chatId, HELP_TEXT);
        break;

      default:
        await this.feishu.sendMessage(
          chatId,
          `未知指令: /${command}\n发送 /help 查看可用指令。`,
        );
    }
  }

  private async saveMessage(data: {
    role: "user" | "assistant";
    content: string;
    sessionId: string;
    openId: string;
    chatId: string;
    messageId?: string;
    costUsdMicro?: number;
  }): Promise<void> {
    if (!this.agentId || !this.messageRepo) return;
    try {
      await this.messageRepo.create({
        agentId: this.agentId,
        sessionId: data.sessionId,
        role: data.role,
        content: data.content,
        openId: data.openId,
        chatId: data.chatId,
        messageId: data.messageId ?? null,
        costUsdMicro: data.costUsdMicro ?? null,
      });
    } catch (error) {
      log.error("Failed to save message:", error);
    }
  }
}
