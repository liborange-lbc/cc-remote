import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function Card({ children, className = "", glow = false }: CardProps) {
  return (
    <div
      className={`bg-cyber-card border border-cyber-border rounded-xl p-5 transition-all ${
        glow ? "glow-cyan-hover hover:border-neon-cyan/40" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  accent?: "cyan" | "purple" | "green" | "amber";
}

export function StatCard({ label, value, icon, accent = "cyan" }: StatCardProps) {
  const accentColors = {
    cyan: "text-neon-cyan border-neon-cyan/20",
    purple: "text-neon-purple border-neon-purple/20",
    green: "text-neon-green border-neon-green/20",
    amber: "text-neon-amber border-neon-amber/20",
  };

  return (
    <Card className={`border ${accentColors[accent]}`} glow>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider font-mono">
            {label}
          </p>
          <p className="text-2xl font-bold font-mono mt-1">{value}</p>
        </div>
        <div className={accentColors[accent]}>{icon}</div>
      </div>
    </Card>
  );
}
