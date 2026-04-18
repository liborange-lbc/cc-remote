export interface ScheduledTask {
  readonly id: string;
  readonly name: string;
  readonly cronExpression: string;
  readonly agentId: string;
  readonly prompt: string;
  readonly targetChatId: string;
  readonly isEnabled: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateTaskInput {
  readonly name: string;
  readonly cronExpression: string;
  readonly agentId: string;
  readonly prompt: string;
  readonly targetChatId: string;
  readonly isEnabled?: boolean;
}

export interface UpdateTaskInput {
  readonly name?: string;
  readonly cronExpression?: string;
  readonly agentId?: string;
  readonly prompt?: string;
  readonly targetChatId?: string;
  readonly isEnabled?: boolean;
}

export type ExecutionStatus = "pending" | "running" | "success" | "error";

export interface TaskExecution {
  readonly id: string;
  readonly taskId: string;
  readonly agentId: string;
  readonly status: ExecutionStatus;
  readonly prompt: string;
  readonly response: string | null;
  readonly errorMsg: string | null;
  readonly costUsdMicro: number | null;
  readonly startedAt: Date;
  readonly finishedAt: Date | null;
}

export interface CreateExecutionInput {
  readonly taskId: string;
  readonly agentId: string;
  readonly prompt: string;
}
