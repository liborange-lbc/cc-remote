import { eq, desc, sql, and } from "drizzle-orm";
import { getDb } from "../db/connection.js";
import { messages } from "../db/schema.js";

export type MessageRow = typeof messages.$inferSelect;
export type MessageInsert = typeof messages.$inferInsert;

export interface SessionSummary {
  readonly sessionId: string;
  readonly messageCount: number;
  readonly firstMessageAt: string;
  readonly lastMessageAt: string;
}

export class MessageRepository {
  private get db() {
    return getDb();
  }

  async findByAgent(
    agentId: string,
    options: { limit?: number; offset?: number } = {},
  ): Promise<MessageRow[]> {
    const { limit = 50, offset = 0 } = options;
    return this.db
      .select()
      .from(messages)
      .where(eq(messages.agentId, agentId))
      .orderBy(desc(messages.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async findSessionsByAgent(
    agentId: string,
    options: { limit?: number; offset?: number } = {},
  ): Promise<SessionSummary[]> {
    const { limit = 50, offset = 0 } = options;
    const rows = await this.db
      .select({
        sessionId: messages.sessionId,
        messageCount: sql<number>`count(*)`.as("message_count"),
        firstMessageAt: sql<string>`min(${messages.createdAt})`.as("first_message_at"),
        lastMessageAt: sql<string>`max(${messages.createdAt})`.as("last_message_at"),
      })
      .from(messages)
      .where(eq(messages.agentId, agentId))
      .groupBy(messages.sessionId)
      .orderBy(sql`max(${messages.createdAt}) DESC`)
      .limit(limit)
      .offset(offset);
    return rows;
  }

  async findBySession(
    agentId: string,
    sessionId: string,
  ): Promise<MessageRow[]> {
    return this.db
      .select()
      .from(messages)
      .where(
        and(eq(messages.agentId, agentId), eq(messages.sessionId, sessionId)),
      )
      .orderBy(messages.createdAt);
  }

  async create(data: MessageInsert): Promise<MessageRow> {
    const results = await this.db
      .insert(messages)
      .values(data)
      .returning();
    return results[0]!;
  }

  async countByAgent(agentId: string): Promise<number> {
    const rows = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(messages)
      .where(eq(messages.agentId, agentId));
    return rows[0]?.count ?? 0;
  }

  async countSessionsByAgent(agentId: string): Promise<number> {
    const rows = await this.db
      .select({ count: sql<number>`count(distinct ${messages.sessionId})` })
      .from(messages)
      .where(eq(messages.agentId, agentId));
    return rows[0]?.count ?? 0;
  }
}
