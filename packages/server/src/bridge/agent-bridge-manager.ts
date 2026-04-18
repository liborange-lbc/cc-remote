import { ClaudeClient } from "./claude-client.js";
import { FeishuClient } from "./feishu-client.js";
import { MessageHandler } from "./message-handler.js";
import { ReactionManager } from "./reaction-manager.js";
import { SessionManager } from "./session-manager.js";
import { createLogger } from "./utils.js";
import type { AgentRow } from "../repositories/agent-repository.js";
import { MessageRepository } from "../repositories/message-repository.js";

const log = createLogger("AgentBridgeManager");

export interface AgentBridgeConfig {
  readonly workingDir: string;
  readonly maxTurns: number;
  readonly sessionTimeoutMs: number;
}

interface AgentBridge {
  readonly agentId: string;
  readonly feishu: FeishuClient;
  readonly claude: ClaudeClient;
  readonly sessions: SessionManager;
  readonly reactions: ReactionManager;
  readonly handler: MessageHandler;
}

export class AgentBridgeManager {
  private readonly bridges = new Map<string, AgentBridge>();
  private readonly config: AgentBridgeConfig;

  constructor(config: AgentBridgeConfig) {
    this.config = config;
  }

  /**
   * Start a bridge for a single agent. Creates all components and starts WebSocket.
   */
  async startAgent(agent: AgentRow): Promise<void> {
    if (this.bridges.has(agent.id)) {
      log.warn(`Agent ${agent.id} (${agent.name}) is already running`);
      return;
    }

    log.info(`Starting agent: ${agent.name} (${agent.id})`);

    const sessions = new SessionManager(this.config.sessionTimeoutMs);

    const claude = new ClaudeClient({
      workingDir: this.config.workingDir,
      maxTurns: this.config.maxTurns,
      allowedTools: agent.skills.length > 0
        ? agent.skills
        : ["Read", "Edit", "Write", "Glob", "Grep", "Bash"],
      sessionTimeoutMs: this.config.sessionTimeoutMs,
      model: agent.model,
      soul: agent.soul,
      systemPromptAppend: agent.systemPrompt,
    });

    let handler: MessageHandler;

    const feishu = new FeishuClient(
      { appId: agent.feishuAppId, appSecret: agent.feishuAppSecret },
      async (message) => {
        await handler.handle(message);
      },
    );

    const reactions = new ReactionManager(feishu.apiClient);
    const messageRepo = new MessageRepository();
    handler = new MessageHandler(feishu, claude, sessions, reactions, {
      agentId: agent.id,
      messageRepo,
    });

    sessions.start();

    try {
      await feishu.start();
      log.info(`Agent ${agent.name} started successfully`);
    } catch (error) {
      sessions.stop();
      log.error(`Failed to start agent ${agent.name}:`, error);
      throw error;
    }

    this.bridges.set(agent.id, {
      agentId: agent.id,
      feishu,
      claude,
      sessions,
      reactions,
      handler,
    });
  }

  /**
   * Stop a running agent bridge.
   */
  async stopAgent(agentId: string): Promise<void> {
    const bridge = this.bridges.get(agentId);
    if (!bridge) {
      log.warn(`Agent ${agentId} is not running`);
      return;
    }

    log.info(`Stopping agent ${agentId}`);
    bridge.sessions.stop();
    this.bridges.delete(agentId);
    log.info(`Agent ${agentId} stopped`);
  }

  /**
   * Restart an agent (stop + start with new config).
   */
  async restartAgent(agent: AgentRow): Promise<void> {
    await this.stopAgent(agent.id);
    await this.startAgent(agent);
  }

  /**
   * Start all active agents from a list.
   */
  async startAll(agents: AgentRow[]): Promise<void> {
    const results = await Promise.allSettled(
      agents.map((agent) => this.startAgent(agent)),
    );

    const failures = results.filter((r) => r.status === "rejected");
    if (failures.length > 0) {
      log.error(`${failures.length} agent(s) failed to start`);
    }

    log.info(
      `${results.length - failures.length}/${results.length} agents started`,
    );
  }

  /**
   * Stop all running agents.
   */
  async stopAll(): Promise<void> {
    const agentIds = [...this.bridges.keys()];
    await Promise.all(agentIds.map((id) => this.stopAgent(id)));
    log.info("All agents stopped");
  }

  /**
   * Check if an agent is running.
   */
  isRunning(agentId: string): boolean {
    return this.bridges.has(agentId);
  }

  /**
   * Get active session count for an agent.
   */
  getSessionCount(agentId: string): number {
    return this.bridges.get(agentId)?.sessions.size() ?? 0;
  }

  /**
   * Get the FeishuClient for an agent (for scheduled task messaging).
   */
  getFeishuClient(agentId: string): FeishuClient | undefined {
    return this.bridges.get(agentId)?.feishu;
  }

  /**
   * Get the ClaudeClient for an agent (for scheduled tasks).
   */
  getClaudeClient(agentId: string): ClaudeClient | undefined {
    return this.bridges.get(agentId)?.claude;
  }

  /**
   * Get count of running agents.
   */
  get runningCount(): number {
    return this.bridges.size;
  }
}
