"use client";

import { useState } from "react";
import useSWR from "swr";
import { TaskList } from "@/components/TaskList";
import type {
  Task,
  TaskStats,
  TaskStatus,
  TaskPriority,
  BusinessModule,
} from "@/types";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error((await res.json()).detail || "Request failed");
  return res.json() as Promise<{ tasks: Task[]; stats: TaskStats }>;
};

const FILTERS: { value: TaskStatus | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "pending", label: "待處理" },
  { value: "progress", label: "進行中" },
  { value: "done", label: "已完成" },
];

export default function TasksPage() {
  const { data, error, mutate } = useSWR("/api/notion/tasks", fetcher, {
    revalidateOnFocus: true,
  });
  const [filter, setFilter] = useState<TaskStatus | "all">("all");
  const [showNew, setShowNew] = useState(false);

  const tasks = data?.tasks ?? [];
  const filtered =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="eyebrow">TASK MANAGEMENT</div>
          <h1 className="mt-1 font-serif font-black text-2xl sm:text-3xl tracking-tight text-ink-900">
            任務管理
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-ink-500">
            所有變更即時同步至 Notion
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-brand-500 text-white rounded-full text-[12px] sm:text-sm font-medium hover:bg-brand-700 transition-colors shrink-0 shadow-glow"
        >
          <Plus className="h-3.5 w-3.5" />
          新增任務
        </button>
      </header>

      {error && (
        <div className="card border-status-high/40 bg-status-high/5 p-4 text-sm text-status-high">
          讀取失敗:{error.message}
        </div>
      )}

      <div
        className="flex items-center gap-1 bg-cream-200 rounded-full p-1 overflow-x-auto w-fit max-w-full"
        style={{ scrollbarWidth: "none" }}
      >
        {FILTERS.map((f) => {
          const count =
            f.value === "all"
              ? tasks.length
              : tasks.filter((t) => t.status === f.value).length;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn("tab-pill", filter === f.value && "tab-pill-active")}
            >
              {f.label}
              <span className="text-[10px] opacity-70 tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <TaskList
        tasks={filtered}
        title={
          filter === "all"
            ? "全部任務"
            : FILTERS.find((f) => f.value === filter)?.label ?? ""
        }
        emptyHint="沒有符合條件的任務。"
        onMutate={() => mutate()}
      />

      {showNew && (
        <NewTaskModal
          onClose={() => setShowNew(false)}
          onCreated={() => {
            setShowNew(false);
            mutate();
          }}
        />
      )}
    </div>
  );
}

function NewTaskModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [module, setModule] = useState<BusinessModule>("ops");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/notion/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          status,
          priority,
          module,
          dueDate: dueDate || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || body.error || "Create failed");
      }
      onCreated();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl shadow-pop max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-200 sticky top-0 bg-white">
          <h2 className="font-serif font-bold text-lg tracking-tight">
            新增任務
          </h2>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg text-ink-400 hover:text-ink-900 hover:bg-ink-100 flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <Field label="標題" required>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
              className="input"
              placeholder="例:聯絡林主任確認食農計畫合作意向"
            />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="狀態">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="input"
              >
                <option value="pending">待處理</option>
                <option value="progress">進行中</option>
                <option value="done">已完成</option>
              </select>
            </Field>
            <Field label="優先">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="input"
              >
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </Field>
            <Field label="模組">
              <select
                value={module}
                onChange={(e) => setModule(e.target.value as BusinessModule)}
                className="input"
              >
                <option value="farm">牧場管理</option>
                <option value="kpi">KPI 分析</option>
                <option value="clinical">診療紀錄</option>
                <option value="repro">繁殖分析</option>
                <option value="health">牛群健康</option>
                <option value="edu">食農計畫</option>
                <option value="ops">診所營運</option>
                <option value="other">其他</option>
              </select>
            </Field>
          </div>

          <Field label="截止日期">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="input"
            />
          </Field>

          <Field label="備註">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="input resize-none"
              placeholder="選填"
            />
          </Field>

          {err && (
            <div className="text-sm text-status-high bg-status-high/10 border border-status-high/30 rounded-md px-3 py-2">
              {err}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-ink-600 hover:text-ink-900"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={busy || !title.trim()}
              className="px-4 py-2 bg-brand-500 text-white rounded-full text-sm font-medium hover:bg-brand-700 disabled:opacity-50 shadow-glow"
            >
              {busy ? "建立中..." : "建立任務"}
            </button>
          </div>
        </form>

        <style jsx>{`
          .input {
            width: 100%;
            padding: 0.5rem 0.75rem;
            border: 1px solid rgba(180, 140, 100, 0.22);
            border-radius: 0.625rem;
            font-size: 0.875rem;
            background: #fbf8f4;
            font-family: inherit;
          }
          .input:focus {
            outline: none;
            border-color: #B766AD;
            box-shadow: 0 0 0 3px rgba(183, 102, 173, 0.12);
            background: white;
          }
        `}</style>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="text-[11px] font-semibold text-ink-700 mb-1.5 tracking-wide">
        {label}
        {required && <span className="text-status-high ml-0.5">*</span>}
      </div>
      {children}
    </label>
  );
}
