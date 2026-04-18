import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi, executionsApi, statsApi } from "../api/client";

export function useTasks() {
  return useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const res = await tasksApi.list();
      return res.data ?? [];
    },
  });
}

export function useTask(id: string | undefined) {
  return useQuery({
    queryKey: ["tasks", id],
    queryFn: async () => {
      if (!id) return null;
      const res = await tasksApi.get(id);
      return res.data ?? null;
    },
    enabled: !!id,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      tasksApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tasksApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useToggleTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tasksApi.toggle,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useRunTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tasksApi.run,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["executions"] }),
  });
}

export function useExecutions(params?: Record<string, string>) {
  return useQuery({
    queryKey: ["executions", params],
    queryFn: async () => {
      const res = await executionsApi.list(params);
      return { data: res.data ?? [], meta: res.meta };
    },
  });
}

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await statsApi.stats();
      return res.data;
    },
    refetchInterval: 30000,
  });
}
