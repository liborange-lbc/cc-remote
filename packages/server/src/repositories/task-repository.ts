import { eq } from "drizzle-orm";
import { getDb } from "../db/connection.js";
import { scheduledTasks } from "../db/schema.js";

export type TaskRow = typeof scheduledTasks.$inferSelect;
export type TaskInsert = typeof scheduledTasks.$inferInsert;

export class TaskRepository {
  private get db() {
    return getDb();
  }

  async findAll(): Promise<TaskRow[]> {
    return this.db.select().from(scheduledTasks);
  }

  async findEnabled(): Promise<TaskRow[]> {
    return this.db
      .select()
      .from(scheduledTasks)
      .where(eq(scheduledTasks.isEnabled, true));
  }

  async findById(id: string): Promise<TaskRow | undefined> {
    const results = await this.db
      .select()
      .from(scheduledTasks)
      .where(eq(scheduledTasks.id, id));
    return results[0];
  }

  async findByAgentId(agentId: string): Promise<TaskRow[]> {
    return this.db
      .select()
      .from(scheduledTasks)
      .where(eq(scheduledTasks.agentId, agentId));
  }

  async create(data: TaskInsert): Promise<TaskRow> {
    const now = new Date().toISOString();
    const results = await this.db
      .insert(scheduledTasks)
      .values({ ...data, createdAt: now, updatedAt: now })
      .returning();
    return results[0]!;
  }

  async update(
    id: string,
    data: Partial<TaskInsert>,
  ): Promise<TaskRow | undefined> {
    const results = await this.db
      .update(scheduledTasks)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(scheduledTasks.id, id))
      .returning();
    return results[0];
  }

  async delete(id: string): Promise<boolean> {
    const results = await this.db
      .delete(scheduledTasks)
      .where(eq(scheduledTasks.id, id))
      .returning();
    return results.length > 0;
  }

  async count(): Promise<number> {
    const results = await this.db.select().from(scheduledTasks);
    return results.length;
  }

  async countEnabled(): Promise<number> {
    const results = await this.db
      .select()
      .from(scheduledTasks)
      .where(eq(scheduledTasks.isEnabled, true));
    return results.length;
  }
}
