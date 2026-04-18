import { z } from "zod";

export const createAgentSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(1000).optional().default(""),
  soul: z.string().max(10000).optional().default(""),
  skills: z.array(z.string()).optional().default([]),
  model: z.string().optional().default("claude-sonnet-4-6"),
  systemPrompt: z.string().max(10000).optional().default(""),
  feishuAppId: z.string().min(1),
  feishuAppSecret: z.string().min(1),
  isActive: z.boolean().optional().default(true),
});

export const updateAgentSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(1000).optional(),
  soul: z.string().max(10000).optional(),
  skills: z.array(z.string()).optional(),
  model: z.string().optional(),
  systemPrompt: z.string().max(10000).optional(),
  feishuAppId: z.string().min(1).optional(),
  feishuAppSecret: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
});

export const createTaskSchema = z.object({
  name: z.string().min(1).max(100),
  cronExpression: z.string().min(1),
  agentId: z.string().uuid(),
  prompt: z.string().min(1),
  targetChatId: z.string().min(1),
  isEnabled: z.boolean().optional().default(true),
});

export const updateTaskSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  cronExpression: z.string().min(1).optional(),
  agentId: z.string().uuid().optional(),
  prompt: z.string().min(1).optional(),
  targetChatId: z.string().min(1).optional(),
  isEnabled: z.boolean().optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const executionQuerySchema = paginationSchema.extend({
  agentId: z.string().uuid().optional(),
  taskId: z.string().uuid().optional(),
  status: z.enum(["pending", "running", "success", "error"]).optional(),
});
