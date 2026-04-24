"use client";

import { useState } from "react";
import type { Task, TaskStatus, BusinessModule } from "@/types";
import { cn, formatDueDate } from "@/lib/utils";
import { ExternalLink, Check } from "lucide-react";

const STATUS_META: Record<TaskStatus, { label: string }> = {
  pending: { label: "待處理" },
  progress: { label: "進行中" },
  done: { label: "已完成" },
};

const PRIORITY_META = {
  high: { label: "高", bg: "bg-status-high/10", color: "text-status-high" },
  medium: { label: "中", bg: "bg-status-med/10", color: "text-status-med" },
  low: { label: "低", bg: "bg-ink-100", color: "text-ink-600" },
};

const MODULE_META: Record<BusinessModule, { label: string; color: string }> = {
  farm: { label: "牧場", color: "#4a8c5c" },
  kpi: { label: "KPI", color: "#3a6eaa" },
  clinical: { label: "診療", color: "#c07830" },
  repro: { label: "繁殖", color: "#B766AD" },
  health: { label: "健康", color: "#7a6eb8" },
  edu: { label: "食農", color: "#3d8a8a" },
  ops: { label: "營運", color: "#5a4a38" },
  other: { label: "其他", color: "#9a8878" },
};

interface TaskListProps {
  tasks: Task[];
  title?: string;
  emptyHint?: string;
  onMutate?: () => void;
  max?: number;
}

export function TaskList({
  tasks,
  title = "任務",
  emptyHint = "目前沒有任務。",
  onMutate,
  max,
}: TaskListProps) {
  const shown = max ? tasks.slice(0, max) : tasks;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-ink-200">
        <div className="font-serif font-bold text-[15px] text-ink-900 tracking-tight">
          {title}
        </div>
        <div className="text-[10px] tracking-wider uppercase text-ink-400 tabular-nums">
          {tasks.length} ITEMS
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="px-5 py-10 text-center text-xs text-ink-400">
          {emptyHint}
        </div>
      ) : (
        <ul className="divide-y divide-ink-200">
          {shown.map((t) => (
            <TaskRow key={t.id} task={t} onMutate={onMutate} />
          ))}
        </ul>
      )}
    </div>
  );
}

function TaskRow({ task, onMutate }: { task: Task; onMutate?: () => void }) {
  const [busy, setBusy] = useState(false);
  const due = formatDueDate(task.dueDate);
  const pm = PRIORITY_META[task.priority];
  const mm = MODULE_META[task.module];

  const nextStatus: TaskStatus =
    task.status === "pending"
      ? "progress"
      : task.status === "progress"
      ? "done"
      : "pending";

  async function cycleStatus() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/notion/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("update failed");
      onMutate?.();
    } catch (e) {
      console.error(e);
      alert("更新狀態失敗,請稍後再試");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="group px-4 sm:px-5 py-3 hover:bg-cream-100 transition-colors">
      <div className="flex items-start gap-3">
        <button
          onClick={cycleStatus}
          disabled={busy}
          className={cn(
            "mt-0.5 h-5 w-5 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition",
            task.status === "done" &&
              "bg-accent-green border-accent-green text-white",
            task.status === "progress" &&
              "border-accent-blue text-accent-blue",
            task.status === "pending" &&
              "border-ink-300 hover:border-ink-500",
            busy && "opacity-50"
          )}
          aria-label="cycle status"
        >
          {task.status === "done" && (
            <Check className="h-3 w-3" strokeWidth={3} />
          )}
          {task.status === "progress" && (
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div
              className={cn(
                "text-[13px] sm:text-sm font-medium text-ink-900 break-words",
                task.status === "done" && "line-through text-ink-400"
              )}
            >
              {task.title}
            </div>
            <a
              href={task.url}
              target="_blank"
              rel="noreferrer"
              className="opacity-40 sm:opacity-0 group-hover:opacity-100 transition text-ink-400 hover:text-brand-500 shrink-0 mt-0.5"
              aria-label="open in Notion"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {task.notes && (
            <div className="mt-1 text-[11px] sm:text-xs text-ink-500 line-clamp-1">
              {task.notes}
            </div>
          )}

          <div className="mt-2 flex items-center gap-1.5 flex-wrap">
            <span className={cn("chip", pm.bg, pm.color)}>P · {pm.label}</span>
            <span
              className="chip"
              style={{ backgroundColor: `${mm.color}15`, color: mm.color }}
            >
              {mm.label}
            </span>
            {task.dueDate && (
              <span
                className={cn(
                  "chip",
                  due.tone === "danger" &&
                    "bg-status-high/10 text-status-high",
                  due.tone === "warn" &&
                    "bg-status-pending/10 text-status-pending",
                  due.tone === "neutral" && "bg-ink-100 text-ink-500"
                )}
              >
                {due.label}
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
