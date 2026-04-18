export interface Agent {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly soul: string;
  readonly skills: readonly string[];
  readonly model: string;
  readonly systemPrompt: string;
  readonly feishuAppId: string;
  readonly feishuAppSecret: string;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateAgentInput {
  readonly name: string;
  readonly description?: string;
  readonly soul?: string;
  readonly skills?: readonly string[];
  readonly model?: string;
  readonly systemPrompt?: string;
  readonly feishuAppId: string;
  readonly feishuAppSecret: string;
  readonly isActive?: boolean;
}

export interface UpdateAgentInput {
  readonly name?: string;
  readonly description?: string;
  readonly soul?: string;
  readonly skills?: readonly string[];
  readonly model?: string;
  readonly systemPrompt?: string;
  readonly feishuAppId?: string;
  readonly feishuAppSecret?: string;
  readonly isActive?: boolean;
}

export type AgentStatus = "online" | "offline" | "error";

export interface AgentWithStatus extends Agent {
  readonly status: AgentStatus;
  readonly activeSessions: number;
}
