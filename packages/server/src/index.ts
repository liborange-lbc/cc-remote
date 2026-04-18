import { createServer } from "http";
import { loadConfig } from "./bridge/config.js";
import { AgentBridgeManager } from "./bridge/agent-bridge-manager.js";
import { ClaudeClient } from "./bridge/claude-client.js";
import { FeishuClient } from "./bridge/feishu-client.js";
import { MessageHandler } from "./bridge/message-handler.js";
import { ReactionManager } from "./bridge/reaction-manager.js";
import { SessionManager } from "./bridge/session-manager.js";
import { createLogger } from "./bridge/utils.js";
import { initDatabase } from "./db/init.js";
import { AgentRepository } from "./repositories/agent-repository.js";
import { TaskRepository } from "./repositories/task-repository.js";
import { ExecutionRepository } from "./repositories/execution-repository.js";
import { MessageRepository } from "./repositories/message-repository.js";
import { AgentService } from "./services/agent-service.js";
import { TaskService } from "./services/task-service.js";
import { SchedulerService } from "./services/scheduler-service.js";
import { createApp } from "./api/router.js";
import { WsStatusHandler } from "./api/ws-handler.js";

const log = createLogger("App");

async function main(): Promise<void> {
  log.info("Starting CCRemote v2...");

  const config = loadConfig();
  log.info(`Working directory: ${config.claude.workingDir}`);

  // Initialize SQLite database (auto-create tables)
  initDatabase();

  // Bridge manager for multi-agent orchestration
  const bridgeManager = new AgentBridgeManager({
    workingDir: config.claude.workingDir,
    maxTurns: config.claude.maxTurns,
    sessionTimeoutMs: config.claude.sessionTimeoutMs,
  });

  // Repositories
  const agentRepo = new AgentRepository();
  const taskRepo = new TaskRepository();
  const executionRepo = new ExecutionRepository();
  const messageRepo = new MessageRepository();

  // Services
  const agentService = new AgentService(agentRepo, bridgeManager);
  const taskService = new TaskService(taskRepo, executionRepo, bridgeManager);
  const schedulerService = new SchedulerService(taskRepo, taskService);

  // Express API
  const app = createApp({
    agentService,
    taskService,
    agentRepo,
    taskRepo,
    executionRepo,
    messageRepo,
    bridgeManager,
  });

  // HTTP server + WebSocket
  const server = createServer(app);
  const wsHandler = new WsStatusHandler();
  wsHandler.attach(server);

  // Boot agents from database
  try {
    const activeAgents = await agentRepo.findActive();
    if (activeAgents.length > 0) {
      await agentService.bootAll();
      log.info(`Booted ${activeAgents.length} agent(s) from database`);
    } else {
      log.info("No agents in database");
    }
  } catch (error) {
    log.warn("Failed to boot agents from database:", error);
  }

  // Fallback: single agent from environment variables (if no DB agents)
  const dbAgentCount = await agentRepo.count();
  if (dbAgentCount === 0 && config.feishu.appId && config.feishu.appSecret) {
    log.info("Starting single-agent fallback from environment variables...");
    const sessions = new SessionManager(config.claude.sessionTimeoutMs);
    const claude = new ClaudeClient(config.claude);

    let messageHandler: MessageHandler;
    const feishu = new FeishuClient(config.feishu, async (message) => {
      await messageHandler.handle(message);
    });

    const reactions = new ReactionManager(feishu.apiClient);
    messageHandler = new MessageHandler(feishu, claude, sessions, reactions);

    sessions.start();
    await feishu.start();
    log.info("Single-agent fallback started");
  }

  // Start scheduler
  try {
    await schedulerService.start();
  } catch (error) {
    log.warn("Failed to start scheduler:", error);
  }

  // Start HTTP server
  server.listen(config.api.port, () => {
    log.info(`API server listening on http://localhost:${config.api.port}`);
    log.info("CCRemote v2 is running!");
  });

  // Graceful shutdown
  const shutdown = async () => {
    log.info("Shutting down...");
    schedulerService.stopAll();
    await bridgeManager.stopAll();
    server.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
