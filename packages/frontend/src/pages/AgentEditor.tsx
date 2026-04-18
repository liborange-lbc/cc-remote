import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { Card } from "../components/shared/Card";
import { useAgent, useCreateAgent, useUpdateAgent } from "../hooks/useAgents";

interface AgentFormData {
  name: string;
  description: string;
  soul: string;
  model: string;
  systemPrompt: string;
  feishuAppId: string;
  feishuAppSecret: string;
  isActive: boolean;
}

export function AgentEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: agent } = useAgent(id);
  const createAgent = useCreateAgent();
  const updateAgent = useUpdateAgent();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AgentFormData>({
    defaultValues: {
      name: "",
      description: "",
      soul: "",
      model: "claude-sonnet-4-6",
      systemPrompt: "",
      feishuAppId: "",
      feishuAppSecret: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (agent) {
      reset({
        name: agent.name,
        description: agent.description,
        soul: agent.soul,
        model: agent.model,
        systemPrompt: agent.systemPrompt,
        feishuAppId: agent.feishuAppId,
        feishuAppSecret: agent.feishuAppSecret,
        isActive: agent.isActive,
      });
    }
  }, [agent, reset]);

  const onSubmit = async (data: AgentFormData) => {
    if (isEdit) {
      await updateAgent.mutateAsync({ id: id!, data });
    } else {
      await createAgent.mutateAsync(data);
    }
    navigate("/agents");
  };

  const inputClass =
    "w-full bg-cyber-bg border border-cyber-border rounded-lg px-4 py-2.5 text-sm font-mono text-gray-200 focus:outline-none focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/20 transition-colors";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold font-mono text-neon-cyan">
        {isEdit ? "Edit Agent" : "New Agent"}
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
              placeholder="My Agent"
            />
            {errors.name && (
              <p className="text-neon-red text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Description
            </label>
            <textarea
              {...register("description")}
              className={`${inputClass} h-20 resize-none`}
              placeholder="What does this agent do?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
                Feishu App ID *
              </label>
              <input
                {...register("feishuAppId", { required: "Required" })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
                Feishu App Secret *
              </label>
              <input
                {...register("feishuAppSecret", { required: "Required" })}
                type="password"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Model
            </label>
            <select {...register("model")} className={inputClass}>
              <option value="claude-sonnet-4-6">claude-sonnet-4-6</option>
              <option value="claude-haiku-4-5-20251001">claude-haiku-4-5</option>
              <option value="claude-opus-4-6">claude-opus-4-6</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              Soul (Personality)
            </label>
            <textarea
              {...register("soul")}
              className={`${inputClass} h-32 resize-none`}
              placeholder="Define the agent's personality and behavioral guidelines..."
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider font-mono mb-1">
              System Prompt (Append)
            </label>
            <textarea
              {...register("systemPrompt")}
              className={`${inputClass} h-24 resize-none`}
              placeholder="Additional system instructions..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register("isActive")}
              type="checkbox"
              className="rounded border-cyber-border"
            />
            <label className="text-sm text-gray-400">Active (start WebSocket on save)</label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 rounded-lg hover:bg-neon-cyan/20 transition-all font-mono text-sm"
            >
              {isEdit ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/agents")}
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
