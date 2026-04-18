import { useState } from "react";
import { Card } from "../components/shared/Card";
import { StatusBadge } from "../components/shared/StatusBadge";
import { useExecutions } from "../hooks/useTasks";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function ExecutionHistory() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedExecution, setSelectedExecution] = useState<any>(null);

  const params: Record<string, string> = { page: String(page), limit: "20" };
  if (statusFilter) params.status = statusFilter;

  const { data, isLoading } = useExecutions(params);
  const executions = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-mono text-neon-cyan">
          Execution History
        </h1>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="bg-cyber-card border border-cyber-border rounded-lg px-3 py-1.5 text-sm font-mono text-gray-300 focus:outline-none focus:border-neon-cyan/50"
        >
          <option value="">All statuses</option>
          <option value="success">Success</option>
          <option value="error">Error</option>
          <option value="running">Running</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <Card>
        {isLoading ? (
          <p className="text-gray-500 py-4">Loading...</p>
        ) : executions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No executions found.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cyber-border text-xs text-gray-500 uppercase tracking-wider font-mono">
                    <th className="text-left py-3 px-4">Time</th>
                    <th className="text-left py-3 px-4">Prompt</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-right py-3 px-4">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {executions.map((exec: any) => (
                    <tr
                      key={exec.id}
                      className="border-b border-cyber-border/50 hover:bg-white/[0.02] cursor-pointer"
                      onClick={() => setSelectedExecution(exec)}
                    >
                      <td className="py-3 px-4 font-mono text-xs text-gray-400">
                        {new Date(exec.startedAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate">
                        {exec.prompt}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={exec.status} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs">
                        {exec.costUsdMicro != null
                          ? `$${(exec.costUsdMicro / 1_000_000).toFixed(4)}`
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-cyber-border">
                <p className="text-xs text-gray-500 font-mono">
                  Page {meta.page} of {meta.totalPages} ({meta.total} total)
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="p-1.5 rounded text-gray-400 hover:text-gray-200 disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setPage((p) => Math.min(meta.totalPages, p + 1))
                    }
                    disabled={page >= meta.totalPages}
                    className="p-1.5 rounded text-gray-400 hover:text-gray-200 disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Detail Modal */}
      {selectedExecution && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold font-mono">
                Execution Detail
              </h2>
              <button
                onClick={() => setSelectedExecution(null)}
                className="p-1 text-gray-400 hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex gap-2">
                <span className="text-gray-500 font-mono w-20">Status:</span>
                <StatusBadge status={selectedExecution.status} />
              </div>
              <div className="flex gap-2">
                <span className="text-gray-500 font-mono w-20">Started:</span>
                <span>
                  {new Date(selectedExecution.startedAt).toLocaleString()}
                </span>
              </div>
              {selectedExecution.finishedAt && (
                <div className="flex gap-2">
                  <span className="text-gray-500 font-mono w-20">
                    Finished:
                  </span>
                  <span>
                    {new Date(selectedExecution.finishedAt).toLocaleString()}
                  </span>
                </div>
              )}
              <div>
                <p className="text-gray-500 font-mono mb-1">Prompt:</p>
                <pre className="bg-cyber-bg p-3 rounded-lg text-xs font-mono whitespace-pre-wrap border border-cyber-border">
                  {selectedExecution.prompt}
                </pre>
              </div>
              {selectedExecution.response && (
                <div>
                  <p className="text-gray-500 font-mono mb-1">Response:</p>
                  <pre className="bg-cyber-bg p-3 rounded-lg text-xs font-mono whitespace-pre-wrap border border-cyber-border max-h-60 overflow-y-auto">
                    {selectedExecution.response}
                  </pre>
                </div>
              )}
              {selectedExecution.errorMsg && (
                <div>
                  <p className="text-neon-red font-mono mb-1">Error:</p>
                  <pre className="bg-neon-red/5 p-3 rounded-lg text-xs font-mono text-neon-red border border-neon-red/20">
                    {selectedExecution.errorMsg}
                  </pre>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
