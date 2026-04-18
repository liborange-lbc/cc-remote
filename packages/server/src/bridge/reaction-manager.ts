import * as Lark from "@larksuiteoapi/node-sdk";
import { createLogger } from "./utils.js";

const log = createLogger("ReactionManager");

const THINKING_EMOJI = "OnIt";
const DONE_EMOJI = "DONE";

export class ReactionManager {
  private readonly apiClient: Lark.Client;

  constructor(apiClient: Lark.Client) {
    this.apiClient = apiClient;
  }

  /**
   * Add "thinking" reaction to a message. Returns reaction_id for later removal.
   * Failures are logged but never throw - reactions are non-blocking UX.
   */
  async addThinking(messageId: string): Promise<string | null> {
    try {
      const response = await this.apiClient.im.messageReaction.create({
        path: { message_id: messageId },
        data: { reaction_type: { emoji_type: THINKING_EMOJI } },
      });
      const reactionId = (response as any)?.data?.reaction_id ?? null;
      log.info(`Added thinking reaction to ${messageId}: ${reactionId}`);
      return reactionId;
    } catch (error) {
      log.warn(`Failed to add thinking reaction to ${messageId}:`, error);
      return null;
    }
  }

  /**
   * Remove a reaction by ID. Used to remove "thinking" after processing.
   */
  async removeReaction(messageId: string, reactionId: string): Promise<void> {
    try {
      await this.apiClient.im.messageReaction.delete({
        path: { message_id: messageId, reaction_id: reactionId },
      });
      log.info(`Removed reaction ${reactionId} from ${messageId}`);
    } catch (error) {
      log.warn(`Failed to remove reaction ${reactionId} from ${messageId}:`, error);
    }
  }

  /**
   * Add "done" reaction to a message.
   */
  async addDone(messageId: string): Promise<void> {
    try {
      await this.apiClient.im.messageReaction.create({
        path: { message_id: messageId },
        data: { reaction_type: { emoji_type: DONE_EMOJI } },
      });
      log.info(`Added done reaction to ${messageId}`);
    } catch (error) {
      log.warn(`Failed to add done reaction to ${messageId}:`, error);
    }
  }

  /**
   * Full lifecycle: remove thinking, add done.
   */
  async finishProcessing(
    messageId: string,
    thinkingReactionId: string | null,
  ): Promise<void> {
    if (thinkingReactionId) {
      await this.removeReaction(messageId, thinkingReactionId);
    }
    await this.addDone(messageId);
  }
}
