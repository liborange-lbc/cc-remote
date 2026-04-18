import { Router } from "express";
import type { AgentService } from "../../services/agent-service.js";
import { createAgentSchema, updateAgentSchema } from "../validation.js";

export function createAgentRoutes(agentService: AgentService): Router {
  const router = Router();

  // GET /api/agents
  router.get("/", async (_req, res) => {
    const agents = await agentService.listAll();
    res.json({ success: true, data: agents });
  });

  // POST /api/agents
  router.post("/", async (req, res) => {
    const parsed = createAgentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.message });
      return;
    }
    const agent = await agentService.create(parsed.data);
    res.status(201).json({ success: true, data: agent });
  });

  // GET /api/agents/:id
  router.get("/:id", async (req, res) => {
    const agent = await agentService.getById(req.params.id);
    if (!agent) {
      res.status(404).json({ success: false, error: "Agent not found" });
      return;
    }
    res.json({ success: true, data: agent });
  });

  // PUT /api/agents/:id
  router.put("/:id", async (req, res) => {
    const parsed = updateAgentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.message });
      return;
    }
    const agent = await agentService.update(req.params.id, parsed.data);
    if (!agent) {
      res.status(404).json({ success: false, error: "Agent not found" });
      return;
    }
    res.json({ success: true, data: agent });
  });

  // DELETE /api/agents/:id
  router.delete("/:id", async (req, res) => {
    const deleted = await agentService.delete(req.params.id);
    if (!deleted) {
      res.status(404).json({ success: false, error: "Agent not found" });
      return;
    }
    res.json({ success: true });
  });

  // POST /api/agents/:id/restart
  router.post("/:id/restart", async (req, res) => {
    const agent = await agentService.restart(req.params.id);
    if (!agent) {
      res.status(404).json({ success: false, error: "Agent not found" });
      return;
    }
    res.json({ success: true, data: agent });
  });

  return router;
}
