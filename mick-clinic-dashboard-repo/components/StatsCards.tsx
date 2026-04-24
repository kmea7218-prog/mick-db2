import type { TaskStats } from "@/types";
import { cn, percent } from "@/lib/utils";

interface StatsCardsProps {
  stats: TaskStats | null;
  loading?: boolean;
}

export function StatsCards({ stats, loading }: StatsCardsProps) {
  const items = [
    {
      label: "TOTAL",
      zh: "總任務",
      value: stats?.total ?? 0,
      accent: "text-ink-700",
    },
    {
      label: "IN PROGRESS",
      zh: "進行中",
      value: stats?.progress ?? 0,
      accent: "text-accent-blue",
    },
    {
      label: "PENDING",
      zh: "待處理",
      value: stats?.pending ?? 0,
      accent: "text-accent-orange",
    },
    {
      label: "DONE",
      zh: "已完成",
      value: stats?.done ?? 0,
      accent: "text-accent-green",
    },
    {
      label: "COMPLETION",
      zh: "完成率",
      value: stats ? percent(stats.completionRate) : "—",
      accent: "text-brand-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {items.map((item, i) => (
        <div
          key={item.label}
          className="card p-4 sm:p-5 animate-fadeUp"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <div className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-ink-400 font-semibold">
            {item.label}
          </div>
          <div
            className={cn(
              "mt-2 font-serif font-black text-3xl sm:text-4xl tracking-tight tabular-nums",
              item.accent,
              loading && "opacity-40"
            )}
          >
            {item.value}
          </div>
          <div className="mt-1 text-[11px] text-ink-500">{item.zh}</div>
        </div>
      ))}
    </div>
  );
}
