export interface ApiResponse<T = unknown> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
  readonly meta?: PaginationMeta;
}

export interface PaginationMeta {
  readonly total: number;
  readonly page: number;
  readonly limit: number;
  readonly totalPages: number;
}

export interface PaginationQuery {
  readonly page?: number;
  readonly limit?: number;
}

export interface ExecutionQuery extends PaginationQuery {
  readonly agentId?: string;
  readonly taskId?: string;
  readonly status?: string;
}

export interface DashboardStats {
  readonly totalAgents: number;
  readonly activeAgents: number;
  readonly totalTasks: number;
  readonly enabledTasks: number;
  readonly totalExecutions: number;
  readonly recentExecutions: number;
  readonly totalCostUsdMicro: number;
}

export interface WsStatusMessage {
  readonly type: "agent_status" | "execution_update" | "stats_update";
  readonly payload: unknown;
}
