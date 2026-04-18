interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const statusConfig: Record<string, { color: string; bg: string; dot: string }> = {
  online: { color: "text-neon-green", bg: "bg-neon-green/10", dot: "bg-neon-green" },
  offline: { color: "text-gray-500", bg: "bg-gray-500/10", dot: "bg-gray-500" },
  error: { color: "text-neon-red", bg: "bg-neon-red/10", dot: "bg-neon-red" },
  success: { color: "text-neon-green", bg: "bg-neon-green/10", dot: "bg-neon-green" },
  running: { color: "text-neon-cyan", bg: "bg-neon-cyan/10", dot: "bg-neon-cyan" },
  pending: { color: "text-neon-amber", bg: "bg-neon-amber/10", dot: "bg-neon-amber" },
  enabled: { color: "text-neon-green", bg: "bg-neon-green/10", dot: "bg-neon-green" },
  disabled: { color: "text-gray-500", bg: "bg-gray-500/10", dot: "bg-gray-500" },
};

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const config = statusConfig[status] ?? statusConfig.offline;
  const isSmall = size === "sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono ${
        isSmall ? "text-xs" : "text-sm"
      } ${config.color} ${config.bg}`}
    >
      <span
        className={`${isSmall ? "w-1.5 h-1.5" : "w-2 h-2"} rounded-full ${
          config.dot
        } ${status === "running" || status === "online" ? "animate-pulse-glow" : ""}`}
      />
      {status}
    </span>
  );
}
