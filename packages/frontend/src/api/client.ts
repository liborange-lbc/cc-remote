const BASE_URL = "/api";

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<{ success: boolean; data?: T; error?: string; meta?: any }> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  return response.json();
}

// Agents
export const agentsApi = {
  list: () => request<any[]>("/agents"),
  get: (id: string) => request<any>(`/agents/${id}`),
  create: (data: any) =>
    request<any>("/agents", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request<any>(`/agents/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    request(`/agents/${id}`, { method: "DELETE" }),
  restart: (id: string) =>
    request<any>(`/agents/${id}/restart`, { method: "POST" }),
};

// Tasks
export const tasksApi = {
  list: () => request<any[]>("/tasks"),
  get: (id: string) => request<any>(`/tasks/${id}`),
  create: (data: any) =>
    request<any>("/tasks", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    request<any>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    request(`/tasks/${id}`, { method: "DELETE" }),
  toggle: (id: string) =>
    request<any>(`/tasks/${id}/toggle`, { method: "POST" }),
  run: (id: string) =>
    request<any>(`/tasks/${id}/run`, { method: "POST" }),
};

// Executions
export const executionsApi = {
  list: (params?: Record<string, string>) => {
    const query = params ? `?${new URLSearchParams(params)}` : "";
    return request<any[]>(`/executions${query}`);
  },
  get: (id: string) => request<any>(`/executions/${id}`),
};

// Stats
export const statsApi = {
  health: () => request<any>("/health"),
  stats: () => request<any>("/stats"),
};

// Chat / Messages
export const chatApi = {
  sessions: (agentId: string, params?: Record<string, string>) => {
    const query = params ? `?${new URLSearchParams(params)}` : "";
    return request<any[]>(`/chat/${agentId}/sessions${query}`);
  },
  sessionMessages: (agentId: string, sessionId: string) =>
    request<any[]>(`/chat/${agentId}/sessions/${sessionId}/messages`),
  messages: (agentId: string, params?: Record<string, string>) => {
    const query = params ? `?${new URLSearchParams(params)}` : "";
    return request<any[]>(`/chat/${agentId}/messages${query}`);
  },
};

// Data Management
export const dataApi = {
  tables: () => request<any[]>("/data/tables"),
  tableData: (name: string) => request<any>(`/data/tables/${name}`),
};
