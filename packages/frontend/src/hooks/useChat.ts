import { useQuery } from "@tanstack/react-query";
import { chatApi } from "../api/client";

export function useAgentSessions(agentId: string | undefined, page = 1) {
  return useQuery({
    queryKey: ["chat-sessions", agentId, page],
    queryFn: async () => {
      if (!agentId) return { data: [], meta: null };
      const res = await chatApi.sessions(agentId, {
        page: String(page),
        limit: "20",
      });
      return { data: res.data ?? [], meta: res.meta };
    },
    enabled: !!agentId,
  });
}

export function useSessionMessages(
  agentId: string | undefined,
  sessionId: string | undefined,
) {
  return useQuery({
    queryKey: ["chat-messages", agentId, sessionId],
    queryFn: async () => {
      if (!agentId || !sessionId) return [];
      const res = await chatApi.sessionMessages(agentId, sessionId);
      return res.data ?? [];
    },
    enabled: !!agentId && !!sessionId,
  });
}
