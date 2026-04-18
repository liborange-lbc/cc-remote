import cron from "node-cron";
import type { TaskRepository } from "../repositories/task-repository.js";
import type { TaskService } from "./task-service.js";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("Scheduler");

interface ScheduledJob {
  readonly taskId: string;
  readonly job: cron.ScheduledTask;
}

export class SchedulerService {
  private readonly jobs = new Map<string, ScheduledJob>();

  constructor(
    private readonly taskRepo: TaskRepository,
    private readonly taskService: TaskService,
  ) {}

  /**
   * Load all enabled tasks from DB and schedule them.
   */
  async start(): Promise<void> {
    const tasks = await this.taskRepo.findEnabled();
    log.info(`Scheduling ${tasks.length} enabled task(s)...`);

    for (const task of tasks) {
      this.scheduleTask(task.id, task.cronExpression);
    }

    log.info(`${this.jobs.size} task(s) scheduled`);
  }

  /**
   * Schedule a single task by ID and cron expression.
   */
  scheduleTask(taskId: string, cronExpression: string): void {
    // Remove existing job if any
    this.unscheduleTask(taskId);

    if (!cron.validate(cronExpression)) {
      log.error(`Invalid cron expression for task ${taskId}: ${cronExpression}`);
      return;
    }

    const job = cron.schedule(cronExpression, async () => {
      log.info(`Cron triggered for task ${taskId}`);
      try {
        const task = await this.taskRepo.findById(taskId);
        if (!task || !task.isEnabled) {
          log.warn(`Task ${taskId} is no longer enabled, skipping`);
          return;
        }
        await this.taskService.executeTask(task);
      } catch (error) {
        log.error(`Scheduled execution failed for task ${taskId}:`, error);
      }
    });

    this.jobs.set(taskId, { taskId, job });
    log.info(`Scheduled task ${taskId} with cron: ${cronExpression}`);
  }

  /**
   * Remove a scheduled task.
   */
  unscheduleTask(taskId: string): void {
    const existing = this.jobs.get(taskId);
    if (existing) {
      existing.job.stop();
      this.jobs.delete(taskId);
      log.info(`Unscheduled task ${taskId}`);
    }
  }

  /**
   * Stop all scheduled tasks.
   */
  stopAll(): void {
    for (const [, { job }] of this.jobs) {
      job.stop();
    }
    this.jobs.clear();
    log.info("All scheduled tasks stopped");
  }

  get scheduledCount(): number {
    return this.jobs.size;
  }
}
