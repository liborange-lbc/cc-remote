import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { Dashboard } from "./pages/Dashboard";
import { AgentList } from "./pages/AgentList";
import { AgentEditor } from "./pages/AgentEditor";
import { TaskList } from "./pages/TaskList";
import { TaskEditor } from "./pages/TaskEditor";
import { ExecutionHistory } from "./pages/ExecutionHistory";
import { DataManager } from "./pages/DataManager";
import { ChatHistory } from "./pages/ChatHistory";

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/agents" element={<AgentList />} />
        <Route path="/agents/new" element={<AgentEditor />} />
        <Route path="/agents/:id" element={<AgentEditor />} />
        <Route path="/agents/:agentId/chat" element={<ChatHistory />} />
        <Route path="/tasks" element={<TaskList />} />
        <Route path="/tasks/new" element={<TaskEditor />} />
        <Route path="/tasks/:id" element={<TaskEditor />} />
        <Route path="/executions" element={<ExecutionHistory />} />
        <Route path="/data" element={<DataManager />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
