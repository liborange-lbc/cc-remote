import express from "express";
import cors from "cors";
import { createAgentRoutes } from "./routes/agents.js";
import { createTaskRoutes } from "./routes/tasks.js";
import { createExecutionRoutes } from "./routes/executions.js";
import { createHealthRoutes } from "./routes/health.js";
import { createDataRoutes } from "./routes/data.js";
import { createMessageRoutes } from "./routes/messages.js";
import {
  errorHandler,
  notFoundHandler,
  requestLogger,
} from "./middleware.js";
import type { AgentService } from "../services/agent-service.js";
import type { TaskService } from "../services/task-service.js";
import type { ExecutionRepository } from "../repositories/execution-repository.js";
import type { AgentRepository } from "../repositories/agent-repository.js";
import type { TaskRepository } from "../repositories/task-repository.js";
import type { MessageRepository } from "../repositories/message-repository.js";
import type { AgentBridgeManager } from "../bridge/agent-bridge-manager.js";

export interface RouterDependencies {
  readonly agentService: AgentService;
  readonly taskService: TaskService;
  readonly agentRepo: AgentRepository;
  readonly taskRepo: TaskRepository;
  readonly executionRepo: ExecutionRepository;
  readonly messageRepo: MessageRepository;
  readonly bridgeManager: AgentBridgeManager;
}

export function createApp(deps: RouterDependencies): express.Express {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(requestLogger);

  // Routes
  app.use("/api/agents", createAgentRoutes(deps.agentService));
  app.use("/api/tasks", createTaskRoutes(deps.taskService));
  app.use("/api/executions", createExecutionRoutes(deps.executionRepo));
  app.use("/api/data", createDataRoutes());
  app.use("/api/chat", createMessageRoutes(deps.messageRepo));
  app.use(
    "/api",
    createHealthRoutes(
      deps.agentRepo,
      deps.taskRepo,
      deps.executionRepo,
      deps.bridgeManager,
    ),
  );

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
