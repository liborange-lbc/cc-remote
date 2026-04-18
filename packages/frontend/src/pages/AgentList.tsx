import { Link } from "react-router-dom";
import { Plus, Bot, RefreshCw, Trash2, MessageSquare } from "lucide-react";
import { Card } from "../components/shared/Card";
import { StatusBadge } from "../components/shared/StatusBadge";
import { useAgents, useDeleteAgent, useRestartAgent } from "../hooks/useAgents";

export function AgentList() {
  const { data: agents, isLoading } = useAgents();
  const deleteAgent = useDeleteAgent();
  const restartAgent = useRestartAgent();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-mono text-neon-cyan">Agents</h1>
        <Link
          to="/agents/new"
          className="flex items-center gap-2 px-4 py-2 bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 rounded-lg hover:bg-neon-cyan/20 transition-all font-mono text-sm"
        >
          <Plus className="w-4 h-4" />
          New Agent
        </Link>
      </div>

      {isLoading ? (
        <p className="text-gray-500">Loading...</p>
      ) : !agents || agents.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">
            No agents yet. Create your first agent to get started.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent: any) => (
            <Card key={agent.id} glow>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-neon-cyan" />
                  <h3 className="font-semibold">{agent.name}</h3>
                </div>
                <StatusBadge status={agent.status ?? "offline"} />
              </div>

              <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                {agent.description || "No description"}
              </p>

              <div className="text-xs text-gray-500 font-mono mb-4 space-y-1">
                <p>Model: {agent.model}</p>
                <p>Sessions: {agent.activeSessions ?? 0}</p>
              </div>

              <div className="flex gap-2">
                <Link
                  to={`/agents/${agent.id}`}
                  className="flex-1 text-center px-3 py-1.5 text-xs font-mono bg-white/5 hover:bg-white/10 rounded transition-colors"
                >
                  Edit
                </Link>
                <Link
                  to={`/agents/${agent.id}/chat`}
                  className="px-3 py-1.5 text-xs font-mono text-neon-purple hover:bg-neon-purple/10 rounded transition-colors"
                  title="Chat History"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => restartAgent.mutate(agent.id)}
                  className="px-3 py-1.5 text-xs font-mono text-neon-cyan hover:bg-neon-cyan/10 rounded transition-colors"
                  title="Restart"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete agent "${agent.name}"?`)) {
                      deleteAgent.mutate(agent.id);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-mono text-neon-red hover:bg-neon-red/10 rounded transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
