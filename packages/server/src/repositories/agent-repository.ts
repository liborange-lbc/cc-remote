import { eq } from "drizzle-orm";
import { getDb } from "../db/connection.js";
import { agents } from "../db/schema.js";

export type AgentRow = typeof agents.$inferSelect;
export type AgentInsert = typeof agents.$inferInsert;

export class AgentRepository {
  private get db() {
    return getDb();
  }

  async findAll(): Promise<AgentRow[]> {
    return this.db.select().from(agents);
  }

  async findActive(): Promise<AgentRow[]> {
    return this.db.select().from(agents).where(eq(agents.isActive, true));
  }

  async findById(id: string): Promise<AgentRow | undefined> {
    const results = await this.db
      .select()
      .from(agents)
      .where(eq(agents.id, id));
    return results[0];
  }

  async create(data: AgentInsert): Promise<AgentRow> {
    const now = new Date().toISOString();
    const results = await this.db
      .insert(agents)
      .values({ ...data, createdAt: now, updatedAt: now })
      .returning();
    return results[0]!;
  }

  async update(
    id: string,
    data: Partial<AgentInsert>,
  ): Promise<AgentRow | undefined> {
    const results = await this.db
      .update(agents)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(agents.id, id))
      .returning();
    return results[0];
  }

  async delete(id: string): Promise<boolean> {
    const results = await this.db
      .delete(agents)
      .where(eq(agents.id, id))
      .returning();
    return results.length > 0;
  }

  async count(): Promise<number> {
    const results = await this.db.select().from(agents);
    return results.length;
  }

  async countActive(): Promise<number> {
    const results = await this.db
      .select()
      .from(agents)
      .where(eq(agents.isActive, true));
    return results.length;
  }
}
