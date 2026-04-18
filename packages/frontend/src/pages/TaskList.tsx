import { Link } from "react-router-dom";
import { Plus, Play, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { Card } from "../components/shared/Card";
import { StatusBadge } from "../components/shared/StatusBadge";
import { useTasks, useDeleteTask, useToggleTask, useRunTask } from "../hooks/useTasks";
import cronstrue from "cronstrue";

export function TaskList() {
  const { data: tasks, isLoading } = useTasks();
  const deleteTask = useDeleteTask();
  const toggleTask = useToggleTask();
  const runTask = useRunTask();

  const describeCron = (expr: string) => {
    try {
      return cronstrue.toString(expr);
    } catch {
      return expr;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-mono text-neon-cyan">
          Scheduled Tasks
        </h1>
        <Link
          to="/tasks/new"
          className="flex items-center gap-2 px-4 py-2 bg-neon-purple/10 text-neon-purple border border-neon-purple/30 rounded-lg hover:bg-neon-purple/20 transition-all font-mono text-sm"
        >
          <Plus className="w-4 h-4" />
          New Task
        </Link>
      </div>

      {isLoading ? (
        <p className="text-gray-500">Loading...</p>
      ) : !tasks || tasks.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">
            No scheduled tasks yet.
          </p>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-cyber-border text-xs text-gray-500 uppercase tracking-wider font-mono">
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Schedule</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-right py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task: any) => (
                  <tr
                    key={task.id}
                    className="border-b border-cyber-border/50 hover:bg-white/[0.02]"
                  >
                    <td className="py-3 px-4">
                      <Link
                        to={`/tasks/${task.id}`}
                        className="font-medium hover:text-neon-cyan transition-colors"
                      >
                        {task.name}
                      </Link>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {task.prompt}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-gray-400">
                      {describeCron(task.cronExpression)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        status={task.isEnabled ? "enabled" : "disabled"}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => runTask.mutate(task.id)}
                          className="p-1.5 text-neon-green hover:bg-neon-green/10 rounded transition-colors"
                          title="Run now"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => toggleTask.mutate(task.id)}
                          className="p-1.5 text-neon-amber hover:bg-neon-amber/10 rounded transition-colors"
                          title="Toggle"
                        >
                          {task.isEnabled ? (
                            <ToggleRight className="w-3.5 h-3.5" />
                          ) : (
                            <ToggleLeft className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete task "${task.name}"?`)) {
                              deleteTask.mutate(task.id);
                            }
                          }}
                          className="p-1.5 text-neon-red hover:bg-neon-red/10 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
