import { Router } from "express";
import type { TaskService } from "../../services/task-service.js";
import { createTaskSchema, updateTaskSchema } from "../validation.js";

export function createTaskRoutes(taskService: TaskService): Router {
  const router = Router();

  // GET /api/tasks
  router.get("/", async (_req, res) => {
    const tasks = await taskService.listAll();
    res.json({ success: true, data: tasks });
  });

  // POST /api/tasks
  router.post("/", async (req, res) => {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.message });
      return;
    }
    const task = await taskService.create(parsed.data);
    res.status(201).json({ success: true, data: task });
  });

  // GET /api/tasks/:id
  router.get("/:id", async (req, res) => {
    const task = await taskService.getById(req.params.id);
    if (!task) {
      res.status(404).json({ success: false, error: "Task not found" });
      return;
    }
    res.json({ success: true, data: task });
  });

  // PUT /api/tasks/:id
  router.put("/:id", async (req, res) => {
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.message });
      return;
    }
    const task = await taskService.update(req.params.id, parsed.data);
    if (!task) {
      res.status(404).json({ success: false, error: "Task not found" });
      return;
    }
    res.json({ success: true, data: task });
  });

  // DELETE /api/tasks/:id
  router.delete("/:id", async (req, res) => {
    const deleted = await taskService.delete(req.params.id);
    if (!deleted) {
      res.status(404).json({ success: false, error: "Task not found" });
      return;
    }
    res.json({ success: true });
  });

  // POST /api/tasks/:id/toggle
  router.post("/:id/toggle", async (req, res) => {
    const task = await taskService.toggle(req.params.id);
    if (!task) {
      res.status(404).json({ success: false, error: "Task not found" });
      return;
    }
    res.json({ success: true, data: task });
  });

  // POST /api/tasks/:id/run
  router.post("/:id/run", async (req, res) => {
    const execution = await taskService.runNow(req.params.id);
    if (!execution) {
      res.status(404).json({ success: false, error: "Task not found" });
      return;
    }
    res.json({ success: true, data: execution });
  });

  return router;
}
