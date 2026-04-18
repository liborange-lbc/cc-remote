import { Bot, CalendarClock, Zap, DollarSign } from "lucide-react";
import { StatCard, Card } from "../components/shared/Card";
import { StatusBadge } from "../components/shared/StatusBadge";
import { useStats } from "../hooks/useTasks";
import { useAgents } from "../hooks/useAgents";

export function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: agents } = useAgents();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold font-mono text-neon-cyan">Dashboard</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Agents"
          value={statsLoading ? "..." : `${stats?.activeAgents ?? 0}/${stats?.totalAgents ?? 0}`}
          icon={<Bot className="w-8 h-8" />}
          accent="cyan"
        />
        <StatCard
          label="Enabled Tasks"
          value={statsLoading ? "..." : `${stats?.enabledTasks ?? 0}/${stats?.totalTasks ?? 0}`}
          icon={<CalendarClock className="w-8 h-8" />}
          accent="purple"
        />
        <StatCard
          label="Executions (24h)"
          value={statsLoading ? "..." : stats?.recentExecutions ?? 0}
          icon={<Zap className="w-8 h-8" />}
          accent="green"
        />
        <StatCard
          label="Total Cost"
          value={
            statsLoading
              ? "..."
              : `$${((stats?.totalCostUsdMicro ?? 0) / 1_000_000).toFixed(2)}`
          }
          icon={<DollarSign className="w-8 h-8" />}
          accent="amber"
        />
      </div>

      {/* Agent status overview */}
      <Card>
        <h2 className="text-lg font-semibold font-mono mb-4">Agent Status</h2>
        {!agents || agents.length === 0 ? (
          <p className="text-gray-500 text-sm">No agents configured yet.</p>
        ) : (
          <div className="space-y-3">
            {agents.map((agent: any) => (
              <div
                key={agent.id}
                className="flex items-center justify-between p-3 rounded-lg bg-cyber-bg border border-cyber-border"
              >
                <div className="flex items-center gap-3">
                  <Bot className="w-5 h-5 text-neon-cyan" />
                  <div>
                    <p className="font-medium">{agent.name}</p>
                    <p className="text-xs text-gray-500 font-mono">
                      {agent.model} | {agent.activeSessions ?? 0} sessions
                    </p>
                  </div>
                </div>
                <StatusBadge status={agent.status ?? "offline"} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
