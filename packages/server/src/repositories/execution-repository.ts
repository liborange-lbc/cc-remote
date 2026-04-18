import { eq, desc, and, sql } from "drizzle-orm";
import { getDb } from "../db/connection.js";
import { taskExecutions } from "../db/schema.js";

export type ExecutionRow = typeof taskExecutions.$inferSelect;
export type ExecutionInsert = typeof taskExecutions.$inferInsert;

export interface ExecutionQueryOptions {
  readonly agentId?: string;
  readonly taskId?: string;
  readonly status?: string;
  readonly limit?: number;
  readonly offset?: number;
}

export class ExecutionRepository {
  private get db() {
    return getDb();
  }

  async findAll(options: ExecutionQueryOptions = {}): Promise<ExecutionRow[]> {
    const conditions = [];

    if (options.agentId) {
      conditions.push(eq(taskExecutions.agentId, options.agentId));
    }
    if (options.taskId) {
      conditions.push(eq(taskExecutions.taskId, options.taskId));
    }
    if (options.status) {
      conditions.push(eq(taskExecutions.status, options.status as any));
    }

    const query = this.db
      .select()
      .from(taskExecutions)
      .orderBy(desc(taskExecutions.startedAt));

    if (conditions.length > 0) {
      query.where(and(...conditions));
    }
    if (options.limit) {
      query.limit(options.limit);
    }
    if (options.offset) {
      query.offset(options.offset);
    }

    return query;
  }

  async findById(id: string): Promise<ExecutionRow | undefined> {
    const results = await this.db
      .select()
      .from(taskExecutions)
      .where(eq(taskExecutions.id, id));
    return results[0];
  }

  async create(data: ExecutionInsert): Promise<ExecutionRow> {
    const now = new Date().toISOString();
    const results = await this.db
      .insert(taskExecutions)
      .values({ ...data, startedAt: now })
      .returning();
    return results[0]!;
  }

  async update(
    id: string,
    data: Partial<ExecutionInsert>,
  ): Promise<ExecutionRow | undefined> {
    const results = await this.db
      .update(taskExecutions)
      .set(data)
      .where(eq(taskExecutions.id, id))
      .returning();
    return results[0];
  }

  async count(
    options: Omit<ExecutionQueryOptions, "limit" | "offset"> = {},
  ): Promise<number> {
    const conditions = [];

    if (options.agentId) {
      conditions.push(eq(taskExecutions.agentId, options.agentId));
    }
    if (options.taskId) {
      conditions.push(eq(taskExecutions.taskId, options.taskId));
    }
    if (options.status) {
      conditions.push(eq(taskExecutions.status, options.status as any));
    }

    const query = this.db
      .select({ count: sql<number>`count(*)` })
      .from(taskExecutions);

    if (conditions.length > 0) {
      query.where(and(...conditions));
    }

    const results = await query;
    return Number(results[0]?.count ?? 0);
  }

  async totalCostMicro(): Promise<number> {
    const results = await this.db
      .select({
        total: sql<number>`coalesce(sum(${taskExecutions.costUsdMicro}), 0)`,
      })
      .from(taskExecutions);
    return Number(results[0]?.total ?? 0);
  }

  async recentCount(sinceHours = 24): Promise<number> {
    const since = new Date(Date.now() - sinceHours * 60 * 60 * 1000).toISOString();
    const results = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(taskExecutions)
      .where(sql`${taskExecutions.startedAt} >= ${since}`);
    return Number(results[0]?.count ?? 0);
  }
}
