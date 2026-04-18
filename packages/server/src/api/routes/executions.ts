import { Router } from "express";
import type { ExecutionRepository } from "../../repositories/execution-repository.js";
import { executionQuerySchema } from "../validation.js";

export function createExecutionRoutes(
  executionRepo: ExecutionRepository,
): Router {
  const router = Router();

  // GET /api/executions
  router.get("/", async (req, res) => {
    const parsed = executionQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.message });
      return;
    }

    const { page, limit, ...filters } = parsed.data;
    const offset = (page - 1) * limit;

    const [executions, total] = await Promise.all([
      executionRepo.findAll({ ...filters, limit, offset }),
      executionRepo.count(filters),
    ]);

    res.json({
      success: true,
      data: executions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  });

  // GET /api/executions/:id
  router.get("/:id", async (req, res) => {
    const execution = await executionRepo.findById(req.params.id);
    if (!execution) {
      res.status(404).json({ success: false, error: "Execution not found" });
      return;
    }
    res.json({ success: true, data: execution });
  });

  return router;
}
