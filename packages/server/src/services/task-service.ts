import type {
  TaskRepository,
  TaskRow,
  TaskInsert,
} from "../repositories/task-repository.js";
import type { ExecutionRepository } from "../repositories/execution-repository.js";
import type { AgentBridgeManager } from "../bridge/agent-bridge-manager.js";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("TaskService");

export class TaskService {
  constructor(
    private readonly taskRepo: TaskRepository,
    private readonly executionRepo: ExecutionRepository,
    private readonly bridgeManager: AgentBridgeManager,
  ) {}

  async listAll(): Promise<TaskRow[]> {
    return this.taskRepo.findAll();
  }

  async getById(id: string): Promise<TaskRow | undefined> {
    return this.taskRepo.findById(id);
  }

  async create(data: TaskInsert): Promise<TaskRow> {
    const task = await this.taskRepo.create(data);
    log.info(`Task created: ${task.name} (${task.id})`);
    return task;
  }

  async update(id: string, data: Partial<TaskInsert>): Promise<TaskRow | undefined> {
    const task = await this.taskRepo.update(id, data);
    if (task) {
      log.info(`Task updated: ${task.name} (${task.id})`);
    }
    return task;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.taskRepo.delete(id);
    if (deleted) {
      log.info(`Task deleted: ${id}`);
    }
    return deleted;
  }

  async toggle(id: string): Promise<TaskRow | undefined> {
    const task = await this.taskRepo.findById(id);
    if (!task) return undefined;

    return this.taskRepo.update(id, { isEnabled: !task.isEnabled });
  }

  /**
   * Manually trigger a task execution.
   */
  async runNow(id: string): Promise<{ executionId: string } | undefined> {
    const task = await this.taskRepo.findById(id);
    if (!task) return undefined;

    const execution = await this.executeTask(task);
    return { executionId: execution.id };
  }

  /**
   * Execute a task: query Claude via the agent's bridge, then send result to Feishu.
   */
  async executeTask(task: TaskRow) {
    const execution = await this.executionRepo.create({
      taskId: task.id,
      agentId: task.agentId,
      prompt: task.prompt,
      status: "running",
    });

    try {
      const claude = this.bridgeManager.getClaudeClient(task.agentId);
      const feishu = this.bridgeManager.getFeishuClient(task.agentId);

      if (!claude || !feishu) {
        throw new Error(`Agent ${task.agentId} is not running`);
      }

      const response = await claude.sendMessage(task.prompt);

      await feishu.sendMessage(task.targetChatId, response.text);

      const updated = await this.executionRepo.update(execution.id, {
        status: "success",
        response: response.text,
        costUsdMicro: Math.round(response.costUsd * 1_000_000),
        finishedAt: new Date(),
      });

      log.info(`Task ${task.name} executed successfully (cost: $${response.costUsd.toFixed(4)})`);
      return updated!;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      const updated = await this.executionRepo.update(execution.id, {
        status: "error",
        errorMsg,
        finishedAt: new Date(),
      });

      log.error(`Task ${task.name} failed:`, errorMsg);
      return updated!;
    }
  }
}
