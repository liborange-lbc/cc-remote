import { Router } from "express";
import type { AgentRepository } from "../../repositories/agent-repository.js";
import type { TaskRepository } from "../../repositories/task-repository.js";
import type { ExecutionRepository } from "../../repositories/execution-repository.js";
import type { AgentBridgeManager } from "../../bridge/agent-bridge-manager.js";

export function createHealthRoutes(
  agentRepo: AgentRepository,
  taskRepo: TaskRepository,
  executionRepo: ExecutionRepository,
  bridgeManager: AgentBridgeManager,
): Router {
  const router = Router();

  // GET /api/health
  router.get("/health", (_req, res) => {
    res.json({
      success: true,
      data: {
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        runningAgents: bridgeManager.runningCount,
      },
    });
  });

  // GET /api/stats
  router.get("/stats", async (_req, res) => {
    const [
      totalAgents,
      activeAgents,
      totalTasks,
      enabledTasks,
      totalExecutions,
      recentExecutions,
      totalCostUsdMicro,
    ] = await Promise.all([
      agentRepo.count(),
      agentRepo.countActive(),
      taskRepo.count(),
      taskRepo.countEnabled(),
      executionRepo.count(),
      executionRepo.recentCount(24),
      executionRepo.totalCostMicro(),
    ]);

    res.json({
      success: true,
      data: {
        totalAgents,
        activeAgents,
        totalTasks,
        enabledTasks,
        totalExecutions,
        recentExecutions,
        totalCostUsdMicro,
      },
    });
  });

  return router;
}
