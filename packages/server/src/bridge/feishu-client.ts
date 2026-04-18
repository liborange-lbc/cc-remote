import * as Lark from "@larksuiteoapi/node-sdk";
import type { Config } from "./config.js";
import { createLogger, splitMessage } from "./utils.js";

const log = createLogger("FeishuClient");

export interface FeishuMessage {
  readonly messageId: string;
  readonly chatId: string;
  readonly chatType: string;
  readonly messageType: string;
  readonly content: string;
  readonly openId: string;
  readonly mentions?: Array<{ key: string; name: string }>;
}

export type MessageCallback = (message: FeishuMessage) => Promise<void>;

export class FeishuClient {
  readonly apiClient: Lark.Client;
  private readonly wsClient: Lark.WSClient;
  private readonly config: Config["feishu"];
  private readonly _eventDispatcher: Lark.EventDispatcher;

  constructor(config: Config["feishu"], onMessage: MessageCallback) {
    this.config = config;

    this.apiClient = new Lark.Client({
      appId: config.appId,
      appSecret: config.appSecret,
    });

    this._eventDispatcher = new Lark.EventDispatcher({}).register({
      "im.message.receive_v1": async (data: any) => {
        try {
          const message = this.parseEvent(data);
          if (message) {
            await onMessage(message);
          }
        } catch (error) {
          log.error("Error handling message event:", error);
        }
      },
    });

    this.wsClient = new Lark.WSClient({
      appId: config.appId,
      appSecret: config.appSecret,
      loggerLevel: Lark.LoggerLevel.info,
    });
  }

  /**
   * Start the WebSocket connection to Feishu.
   */
  async start(): Promise<void> {
    log.info("Starting Feishu WebSocket connection...");
    await this.wsClient.start({
      eventDispatcher: this._eventDispatcher,
    });
    log.info("Feishu WebSocket connection established");
  }

  /**
   * Send a text message to a chat. Returns the message_id of the first chunk.
   */
  async sendMessage(chatId: string, text: string): Promise<string | undefined> {
    const chunks = splitMessage(text);
    let firstMessageId: string | undefined;

    for (const chunk of chunks) {
      try {
        const response = await this.apiClient.im.message.create({
          params: { receive_id_type: "chat_id" },
          data: {
            receive_id: chatId,
            content: JSON.stringify({ text: chunk }),
            msg_type: "text",
          },
        });
        if (!firstMessageId) {
          firstMessageId = (response as any)?.data?.message_id;
        }
      } catch (error) {
        log.error(`Failed to send message to chat ${chatId}:`, error);
        throw error;
      }
    }

    return firstMessageId;
  }

  /**
   * Parse a raw Feishu event into a FeishuMessage.
   */
  private parseEvent(data: any): FeishuMessage | null {
    const sender = data?.sender;
    const message = data?.message;

    if (!sender || !message) {
      log.warn("Received event with missing sender or message");
      return null;
    }

    // Only handle text messages
    if (message.message_type !== "text") {
      log.info(`Ignoring non-text message type: ${message.message_type}`);
      return null;
    }

    const mentions = message.mentions?.map((m: any) => ({
      key: m.key,
      name: m.name,
    }));

    return {
      messageId: message.message_id,
      chatId: message.chat_id,
      chatType: message.chat_type,
      messageType: message.message_type,
      content: message.content,
      openId: sender.sender_id?.open_id || "",
      mentions,
    };
  }
}
