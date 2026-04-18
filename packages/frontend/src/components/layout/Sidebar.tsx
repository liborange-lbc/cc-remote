import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  CalendarClock,
  History,
  Database,
  Zap,
} from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/agents", icon: Bot, label: "Agents" },
  { to: "/tasks", icon: CalendarClock, label: "Tasks" },
  { to: "/executions", icon: History, label: "Executions" },
  { to: "/data", icon: Database, label: "Data" },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-cyber-card border-r border-cyber-border flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-cyber-border">
        <div className="flex items-center gap-3">
          <Zap className="w-8 h-8 text-neon-cyan" />
          <div>
            <h1 className="text-lg font-bold font-mono text-neon-cyan">
              CCRemote
            </h1>
            <p className="text-xs text-gray-500">Agent Control Center</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 glow-cyan"
                  : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-cyber-border text-xs text-gray-600 font-mono">
        v2.0.0
      </div>
    </aside>
  );
}
