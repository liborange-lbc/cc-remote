import { Router } from "express";
import type { MessageRepository } from "../../repositories/message-repository.js";

export function createMessageRoutes(messageRepo: MessageRepository): Router {
  const router = Router();

  // GET /api/chat/:agentId/sessions
  router.get("/:agentId/sessions", async (req, res) => {
    const { agentId } = req.params;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const offset = (page - 1) * limit;

    const [sessions, totalSessions] = await Promise.all([
      messageRepo.findSessionsByAgent(agentId, { limit, offset }),
      messageRepo.countSessionsByAgent(agentId),
    ]);

    res.json({
      success: true,
      data: sessions,
      meta: {
        total: totalSessions,
        page,
        limit,
        totalPages: Math.ceil(totalSessions / limit),
      },
    });
  });

  // GET /api/chat/:agentId/sessions/:sessionId/messages
  router.get("/:agentId/sessions/:sessionId/messages", async (req, res) => {
    const { agentId, sessionId } = req.params;
    const msgs = await messageRepo.findBySession(agentId, sessionId);
    res.json({ success: true, data: msgs });
  });

  // GET /api/chat/:agentId/messages
  router.get("/:agentId/messages", async (req, res) => {
    const { agentId } = req.params;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    const offset = (page - 1) * limit;

    const [msgs, total] = await Promise.all([
      messageRepo.findByAgent(agentId, { limit, offset }),
      messageRepo.countByAgent(agentId),
    ]);

    res.json({
      success: true,
      data: msgs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  });

  return router;
}
