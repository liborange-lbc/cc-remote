import { Router } from "express";
import { getDb } from "../../db/connection.js";
import { agents } from "../../db/schema.js";
import { scheduledTasks } from "../../db/schema.js";
import { taskExecutions } from "../../db/schema.js";
import { desc } from "drizzle-orm";

export function createDataRoutes(): Router {
  const router = Router();

  // GET /api/data/tables — list all table names and row counts
  router.get("/tables", async (_req, res) => {
    const db = getDb();

    const agentRows = await db.select().from(agents);
    const taskRows = await db.select().from(scheduledTasks);
    const executionRows = await db.select().from(taskExecutions);

    res.json({
      success: true,
      data: [
        {
          name: "agents",
          displayName: "Agents",
          count: agentRows.length,
          columns: [
            "id", "name", "description", "soul", "skills", "model",
            "systemPrompt", "feishuAppId", "isActive", "createdAt", "updatedAt",
          ],
        },
        {
          name: "scheduled_tasks",
          displayName: "Scheduled Tasks",
          count: taskRows.length,
          columns: [
            "id", "name", "cronExpression", "agentId", "prompt",
            "targetChatId", "isEnabled", "createdAt", "updatedAt",
          ],
        },
        {
          name: "task_executions",
          displayName: "Task Executions",
          count: executionRows.length,
          columns: [
            "id", "taskId", "agentId", "status", "prompt", "response",
            "errorMsg", "costUsdMicro", "startedAt", "finishedAt",
          ],
        },
      ],
    });
  });

  // GET /api/data/tables/:name — get all rows for a given table
  router.get("/tables/:name", async (req, res) => {
    const db = getDb();
    const tableName = req.params.name;

    let rows: any[];
    let columns: string[];

    switch (tableName) {
      case "agents":
        rows = await db.select().from(agents);
        // Mask feishuAppSecret in the response
        rows = rows.map((r: any) => ({
          ...r,
          feishuAppSecret: r.feishuAppSecret ? "••••••••" : "",
        }));
        columns = [
          "id", "name", "description", "soul", "skills", "model",
          "systemPrompt", "feishuAppId", "feishuAppSecret", "isActive",
          "createdAt", "updatedAt",
        ];
        break;
      case "scheduled_tasks":
        rows = await db.select().from(scheduledTasks);
        columns = [
          "id", "name", "cronExpression", "agentId", "prompt",
          "targetChatId", "isEnabled", "createdAt", "updatedAt",
        ];
        break;
      case "task_executions":
        rows = await db
          .select()
          .from(taskExecutions)
          .orderBy(desc(taskExecutions.startedAt));
        columns = [
          "id", "taskId", "agentId", "status", "prompt", "response",
          "errorMsg", "costUsdMicro", "startedAt", "finishedAt",
        ];
        break;
      default:
        res.status(404).json({
          success: false,
          error: `Table "${tableName}" not found`,
        });
        return;
    }

    res.json({
      success: true,
      data: {
        name: tableName,
        columns,
        rows,
        count: rows.length,
      },
    });
  });

  return router;
}
