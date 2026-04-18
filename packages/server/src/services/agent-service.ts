import type {
  AgentRepository,
  AgentRow,
  AgentInsert,
} from "../repositories/agent-repository.js";
import type { AgentBridgeManager } from "../bridge/agent-bridge-manager.js";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("AgentService");

export class AgentService {
  constructor(
    private readonly repo: AgentRepository,
    private readonly bridgeManager: AgentBridgeManager,
  ) {}

  async listAll(): Promise<(AgentRow & { status: string; activeSessions: number })[]> {
    const agents = await this.repo.findAll();
    return agents.map((agent) => ({
      ...agent,
      status: this.bridgeManager.isRunning(agent.id) ? "online" : "offline",
      activeSessions: this.bridgeManager.getSessionCount(agent.id),
    }));
  }

  async getById(id: string): Promise<(AgentRow & { status: string; activeSessions: number }) | undefined> {
    const agent = await this.repo.findById(id);
    if (!agent) return undefined;
    return {
      ...agent,
      status: this.bridgeManager.isRunning(agent.id) ? "online" : "offline",
      activeSessions: this.bridgeManager.getSessionCount(agent.id),
    };
  }

  async create(data: AgentInsert): Promise<AgentRow> {
    const agent = await this.repo.create(data);
    log.info(`Agent created: ${agent.name} (${agent.id})`);

    if (agent.isActive) {
      try {
        await this.bridgeManager.startAgent(agent);
      } catch (error) {
        log.error(`Failed to auto-start agent ${agent.name}:`, error);
      }
    }

    return agent;
  }

  async update(id: string, data: Partial<AgentInsert>): Promise<AgentRow | undefined> {
    const agent = await this.repo.update(id, data);
    if (!agent) return undefined;

    log.info(`Agent updated: ${agent.name} (${agent.id})`);

    // If agent config changed, restart its bridge
    if (this.bridgeManager.isRunning(id)) {
      if (agent.isActive) {
        await this.bridgeManager.restartAgent(agent);
      } else {
        await this.bridgeManager.stopAgent(id);
      }
    } else if (agent.isActive) {
      try {
        await this.bridgeManager.startAgent(agent);
      } catch (error) {
        log.error(`Failed to start agent ${agent.name}:`, error);
      }
    }

    return agent;
  }

  async delete(id: string): Promise<boolean> {
    await this.bridgeManager.stopAgent(id);
    const deleted = await this.repo.delete(id);
    if (deleted) {
      log.info(`Agent deleted: ${id}`);
    }
    return deleted;
  }

  async restart(id: string): Promise<AgentRow | undefined> {
    const agent = await this.repo.findById(id);
    if (!agent) return undefined;

    await this.bridgeManager.restartAgent(agent);
    log.info(`Agent restarted: ${agent.name} (${agent.id})`);
    return agent;
  }

  /**
   * Boot all active agents from DB. Called at server startup.
   */
  async bootAll(): Promise<void> {
    const activeAgents = await this.repo.findActive();
    log.info(`Booting ${activeAgents.length} active agent(s)...`);
    await this.bridgeManager.startAll(activeAgents);
  }
}
