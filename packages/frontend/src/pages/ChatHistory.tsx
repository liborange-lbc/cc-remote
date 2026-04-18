import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MessageSquare, Clock, ChevronRight } from "lucide-react";
import { Card } from "../components/shared/Card";
import { useAgentSessions, useSessionMessages } from "../hooks/useChat";
import { useAgent } from "../hooks/useAgents";

export function ChatHistory() {
  const { agentId } = useParams<{ agentId: string }>();
  const { data: agent } = useAgent(agentId);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const { data: sessionsData, isLoading: loadingSessions } = useAgentSessions(
    agentId,
    page,
  );
  const { data: messages, isLoading: loadingMessages } = useSessionMessages(
    agentId,
    selectedSession ?? undefined,
  );

  const sessions = sessionsData?.data ?? [];
  const meta = sessionsData?.meta;

  if (selectedSession) {
    return (
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => setSelectedSession(null)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>
          <div>
            <h1 className="text-xl font-bold font-mono text-neon-cyan">
              {agent?.name ?? "Agent"} - Chat
            </h1>
            <p className="text-xs text-gray-500 font-mono">
              Session: {selectedSession.slice(0, 12)}...
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-3 pb-4">
          {loadingMessages ? (
            <p className="text-gray-500 text-center py-8">Loading...</p>
          ) : !messages || messages.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No messages</p>
          ) : (
            messages.map((msg: any) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-lg px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-neon-cyan/10 border border-neon-cyan/20 text-gray-200"
                      : "bg-cyber-card border border-cyber-border text-gray-300"
                  }`}
                >
                  <div className="text-xs text-gray-500 mb-1 font-mono">
                    {msg.role === "user" ? "User" : "Assistant"}
                    {msg.costUsdMicro
                      ? ` | $${(msg.costUsdMicro / 1_000_000).toFixed(4)}`
                      : ""}
                  </div>
                  <pre className="whitespace-pre-wrap break-words text-sm font-sans">
                    {msg.content}
                  </pre>
                  <div className="text-xs text-gray-600 mt-1 font-mono">
                    {new Date(msg.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/agents"
          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-400" />
        </Link>
        <h1 className="text-2xl font-bold font-mono text-neon-cyan">
          {agent?.name ?? "Agent"} - Sessions
        </h1>
      </div>

      {/* Session list */}
      {loadingSessions ? (
        <p className="text-gray-500">Loading...</p>
      ) : sessions.length === 0 ? (
        <Card>
          <p className="text-gray-500 text-center py-8">
            No chat history yet.
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {sessions.map((session: any) => (
            <button
              key={session.sessionId}
              onClick={() => setSelectedSession(session.sessionId)}
              className="w-full text-left"
            >
              <Card glow>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-neon-cyan" />
                    <div>
                      <p className="font-mono text-sm text-gray-200">
                        {session.sessionId.slice(0, 12)}...
                      </p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>{session.messageCount} messages</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(session.lastMessageAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 text-sm font-mono bg-white/5 rounded disabled:opacity-30"
          >
            Prev
          </button>
          <span className="px-3 py-1 text-sm font-mono text-gray-400">
            {page} / {meta.totalPages}
          </span>
          <button
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 text-sm font-mono bg-white/5 rounded disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
