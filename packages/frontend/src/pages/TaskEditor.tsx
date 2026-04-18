import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { Card } from "../components/shared/Card";
import { useTask, useCreateTask, useUpdateTask } from "../hooks/useTasks";
import { useAgents } from "../hooks/useAgents";

interface TaskFormData {
  name: string;
  cronExpression: string;
  agentId: string;
  prompt: string;
  targetChatId: string;
  isEnabled: boolean;
}

export function TaskEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: task } = useTask(id);
  const { data: agents } = useAgents();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskFormData>({
    defaultValues: {
      name: "",
      cronExpression: "",
      agentId: "",
      prompt: "",
      targetChatId: "",
      isEnabled: true,
    },
  });

  useEffect(() => {
    if (task) {
      reset({
        name: task.name,
        cronExpression: task.cronExpression,
        agentId: task.agentId,
        prompt: task.prompt,
        targetChatId: task.targetChatId,
        isEnabled: task.isEnabled,
      });
    }
  }, [task, reset]);

  const onSubmit = async (data: TaskFormData) => {
    if (isEdit) {
      await updateTask.mutateAsync({ id: id!, data });
    } else {
      await createTask.mutateAsync(data);
    }
    navigate("/tasks");
  };

  const inputClass =
    "w-full bg-cyber-bg border border-cyber-border rounded-lg px-4 py-2.5 text-sm font-mono text-gray-200 focus:outline-none focus:border-neon-purple/50 focus:ring-1 focus:ring-neon-purple/20 transition-colors";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold font-mono text-neon-purple">
        {isEdit ? "Edit Task" : "New Task"}
      </h1>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Name *
            </label>
            <input
              {...register("name", { required: "Name is required" })}
              className={inputClass}
              placeholder="Daily Report"
            />
            {errors.name && (
              <p className="text-neon-red text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Cron Expression *
            </label>
            <input
              {...register("cronExpression", { required: "Required" })}
              className={inputClass}
              placeholder="0 9 * * 1-5"
            />
            <p className="text-xs text-gray-600 mt-1">
              e.g., "0 9 * * 1-5" = weekdays at 9am
            </p>
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Agent *
            </label>
            <select
              {...register("agentId", { required: "Required" })}
              className={inputClass}
            >
              <option value="">Select an agent...</option>
              {agents?.map((agent: any) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Prompt *
            </label>
            <textarea
              {...register("prompt", { required: "Required" })}
              className={`${inputClass} h-32 resize-none`}
              placeholder="Write the prompt that will be sent to Claude..."
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Target Chat ID *
            </label>
            <input
              {...register("targetChatId", { required: "Required" })}
              className={inputClass}
              placeholder="oc_xxxxxxxxx"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register("isEnabled")}
              type="checkbox"
              className="rounded border-cyber-border"
            />
            <label className="text-sm text-gray-400">Enabled</label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-neon-purple/10 text-neon-purple border border-neon-purple/30 rounded-lg hover:bg-neon-purple/20 transition-all font-mono text-sm"
            >
              {isEdit ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/tasks")}
              className="px-6 py-2.5 text-gray-400 hover:text-gray-200 font-mono text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
