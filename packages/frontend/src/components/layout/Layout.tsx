import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { useWebSocket } from "../../hooks/useWebSocket";

export function Layout({ children }: { children: ReactNode }) {
  useWebSocket();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
