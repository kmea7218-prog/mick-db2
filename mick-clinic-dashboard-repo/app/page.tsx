"use client";

import useSWR from "swr";
import { StatsCards } from "@/components/StatsCards";
import { ModuleGrid } from "@/components/ModuleGrid";
import { TaskList } from "@/components/TaskList";
import type { Task, TaskStats } from "@/types";
import { AlertCircle, RefreshCw } from "lucide-react";

// ─── 資料層完全不動 ──────────────────────────────────────────
interface ApiResponse {
  tasks: Task[];
  stats: TaskStats;
}

const fetcher = async (url: string): Promise<ApiResponse> => {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err: any = new Error(body.detail || body.error || "Request failed");
    err.status = res.status;
    err.info = body;
    throw err;
  }
  return res.json();
};

function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
// ─────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse>(
    "/api/notion/tasks",
    fetcher,
    { refreshInterval: 60_000, revalidateOnFocus: true }
  );

  const tasks = data?.tasks ?? [];
  const stats = data?.stats ?? null;

  const highPriority = tasks.filter(
    (t) => t.priority === "high" && t.status !== "done"
  );
  const today = new Date().toISOString().slice(0, 10);
  const dueSoon = tasks.filter(
    (t) => t.status !== "done" && t.dueDate && t.dueDate <= addDays(today, 7)
  );
  const recent = [...tasks].sort((a, b) =>
    b.lastEditedAt.localeCompare(a.lastEditedAt)
  );

  return (
    <div className="space-y-8 sm:space-y-10">

      {/* ── 錯誤提示 ── */}
      {error && (
        <div className="flex gap-4 rounded-xl border border-status-high/30 bg-status-high/5 p-5 animate-fadeUp">
          <AlertCircle className="mt-0.5 h-4 w-4 text-status-high shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-ink-900 tracking-tight">
              無法從 Notion 讀取資料
            </p>
            <p className="mt-1 text-xs text-ink-600">{error.message}</p>
            <p className="mt-2 text-xs text-ink-500 leading-relaxed">
              請確認{" "}
              <code className="rounded bg-ink-900/8 px-1 py-0.5 font-mono text-[11px]">
                NOTION_TOKEN
              </code>{" "}
              與{" "}
              <code className="rounded bg-ink-900/8 px-1 py-0.5 font-mono text-[11px]">
                NOTION_TASKS_DATABASE_ID
              </code>{" "}
              已設定
            </p>
            <button
              onClick={() => mutate()}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 hover:text-brand-900 transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              重試
            </button>
          </div>
        </div>
      )}

      {/* ── Purpose Hero ── */}
      <section className="relative overflow-hidden rounded-2xl animate-fadeUp">
        {/* 背景層 */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-brand-900 to-brand-800" />
        {/* 光暈 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 80% at 10% 50%, rgba(212,160,204,0.2) 0%, transparent 70%)," +
              "radial-gradient(ellipse 40% 60% at 90% 20%, rgba(183,102,173,0.18) 0%, transparent 65%)",
          }}
        />
        {/* 右側裝飾文字 */}
        <div
          className="absolute right-8 top-1/2 -translate-y-1/2 select-none pointer-events-none hidden lg:block"
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "10px",
            letterSpacing: "0.15em",
            lineHeight: 2.2,
            color: "rgba(212,160,204,0.12)",
            textAlign: "right",
          }}
        >
          <div>IOFC · SCC · DHI</div>
          <div>CONCEPTION · DIM</div>
          <div>MILK · FAT · PROTEIN</div>
          <div>PARITY · BCS · CULLING</div>
        </div>

        {/* 內容 */}
        <div className="relative px-8 py-10 sm:px-12 sm:py-14">
          {/* Eyebrow */}
          <div className="mb-5 flex items-center gap-3">
            <div className="h-px w-8 bg-brand-200/40" />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-brand-200/70">
              Purpose · 為何而做
            </span>
          </div>

          {/* 主標語 */}
          <h2 className="font-serif font-black text-white leading-[1.15] text-3xl sm:text-5xl tracking-[-0.01em]">
            讓生命被珍惜，
            <br />
            讓價值不被浪費。
          </h2>

          {/* 底部 meta */}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            {[
              "台灣彰化",
              "約 20 家酪農客戶",
              "資料驅動的牧場顧問平台",
            ].map((item, i) => (
              <span
                key={i}
                className="flex items-center gap-2 text-xs text-brand-200/70 tracking-wide"
              >
                {i > 0 && (
                  <span className="h-px w-3 bg-brand-200/30 shrink-0" />
                )}
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <StatsCards stats={stats} loading={isLoading} />

      {/* ── Business Modules ── */}
      <section className="space-y-5">
        <SectionHeader
          eyebrow="Business Modules"
          title="業務模組"
          hint="六大主軸，依策略重點分類任務與未來頁面"
        />
        <ModuleGrid tasks={tasks} />
      </section>

      {/* ── 高優先 + 本週到期 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="space-y-4">
          <SectionHeader
            eyebrow="High Priority · Open"
            title="高優先 · 未完成"
          />
          <TaskList
            tasks={highPriority}
            title="重點事項"
            emptyHint="目前沒有高優先未完成任務 ✓"
            onMutate={() => mutate()}
            max={6}
          />
        </section>

        <section className="space-y-4">
          <SectionHeader eyebrow="Due This Week" title="本週到期" />
          <TaskList
            tasks={dueSoon}
            title="本週到期"
            emptyHint="本週沒有到期任務。"
            onMutate={() => mutate()}
            max={6}
          />
        </section>
      </div>

      {/* ── 最近更新 ── */}
      <section className="space-y-4">
        <SectionHeader eyebrow="Recently Updated" title="最近更新" />
        <TaskList
          tasks={recent}
          title="最近更新"
          emptyHint="尚無任務資料。"
          onMutate={() => mutate()}
          max={8}
        />
      </section>
    </div>
  );
}

// ─── SectionHeader 元件（優化版）────────────────────────────
function SectionHeader({
  eyebrow,
  title,
  hint,
}: {
  eyebrow: string;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-4">
      {/* 左側裝飾線 */}
      <div className="mt-1.5 flex-shrink-0 flex flex-col items-center gap-1">
        <div className="h-4 w-px bg-brand-700/50" />
        <div className="h-1 w-1 rounded-full bg-brand-700/50" />
      </div>

      <div className="min-w-0">
        <div className="eyebrow">{eyebrow}</div>
        <h2 className="mt-1 font-serif font-bold text-xl sm:text-2xl tracking-tight text-ink-900">
          {title}
        </h2>
        {hint && (
          <p className="mt-1.5 text-xs text-ink-500 leading-relaxed max-w-prose">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
