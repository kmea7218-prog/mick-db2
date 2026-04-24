"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { Loader2, Sparkles, Check, ExternalLink } from "lucide-react";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error((await res.json()).detail || "Request failed");
  return res.json() as Promise<{ memo: string }>;
};

type SaveState = "idle" | "saving" | "saved" | "error";

export default function MemoPage() {
  const { data, error, mutate } = useSWR("/api/notion/memo", fetcher, {
    revalidateOnFocus: false,
  });

  const [value, setValue] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current && data?.memo !== undefined) {
      setValue(data.memo);
      initializedRef.current = true;
    }
  }, [data]);

  function onChange(next: string) {
    setValue(next);
    setSaveState("saving");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => save(next), 1200);
  }

  async function save(text: string) {
    try {
      const res = await fetch("/api/notion/memo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memo: text }),
      });
      if (!res.ok) throw new Error("save failed");
      setSaveState("saved");
      setLastSavedAt(new Date());
      mutate({ memo: text }, { revalidate: false });
    } catch (e) {
      console.error(e);
      setSaveState("error");
    }
  }

  const chars = value?.length ?? 0;
  const loading = value === null && !error;

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <div className="eyebrow">MEMO · 腦中核心</div>
        <h1 className="mt-1 font-serif font-black text-2xl sm:text-3xl tracking-tight text-ink-900">
          備忘錄
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-ink-500 leading-relaxed">
          寫下腦中的事,AI 對話時會主動引用與聯想
        </p>
      </header>

      {error && (
        <div className="card border-status-high/40 bg-status-high/5 p-4 text-sm text-status-high">
          讀取失敗:{error.message}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-brand-700">
          <Sparkles className="h-3.5 w-3.5" />
          <span className="font-medium">AI 每次對話都會讀取此處</span>
        </div>
        <SaveIndicator state={saveState} at={lastSavedAt} />
      </div>

      {/* Memo note card — warm paper with subtle purple accent */}
      <div className="relative rounded-2xl bg-brand-50 border border-brand-200/60 shadow-card overflow-hidden animate-fadeUp">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-300 via-brand-500 to-brand-700" />
        <div className="p-5 sm:p-7">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-brand-700/70 py-4">
              <Loader2 className="h-4 w-4 animate-spin" />
              載入中...
            </div>
          ) : (
            <textarea
              value={value ?? ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                "在這裡記下 ——\n" +
                "  · 這週真正在意的 1~3 件事\n" +
                "  · 卡住的點 / 還沒想清楚的問題\n" +
                "  · 想跟 AI 一起思考的主題\n" +
                "  · 新想到的牧場、人、聯絡事項\n\n" +
                "寫下來,AI 就會在對話時主動提起、幫你排進工作。"
              }
              rows={14}
              className="w-full resize-none bg-transparent border-0 outline-none text-[14px] sm:text-[15px] leading-[1.75] text-ink-900 placeholder:text-brand-700/35 placeholder:leading-[1.75] font-sans"
              spellCheck={false}
            />
          )}
        </div>
        <div className="border-t border-brand-200/50 px-5 sm:px-7 py-2.5 flex items-center justify-between text-[10px] text-brand-700/70 tabular-nums">
          <span>{chars} 字 · 自動同步 Notion</span>
          <a
            href="https://www.notion.so/0a04fa911f06442683b9f41bdc733390"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 hover:underline"
          >
            在 Notion 打開
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <details className="card p-4 text-xs text-ink-500 leading-relaxed">
        <summary className="cursor-pointer text-ink-700 font-semibold">
          這跟「任務管理」有什麼不同?
        </summary>
        <div className="mt-3 space-y-2">
          <p>
            <span className="font-semibold text-ink-700">任務管理</span>
            放的是已經成形、可以指派的事 — 有截止日、狀態、模組歸類。
          </p>
          <p>
            <span className="font-semibold text-ink-700">備忘錄</span>
            放的是還沒成形的念頭、觀察、待釐清的問題 —
            不一定要追蹤,但你希望 AI 知道背景、在你問的時候能主動帶出來。
          </p>
          <p className="text-ink-400">
            內容儲存在 Notion 同一個 database 中一筆隱藏項目(標題{" "}
            <code className="font-mono">__MEMO__</code>),跨裝置同步。
          </p>
        </div>
      </details>
    </div>
  );
}

function SaveIndicator({
  state,
  at,
}: {
  state: SaveState;
  at: Date | null;
}) {
  if (state === "saving") {
    return (
      <span className="flex items-center gap-1 text-ink-500">
        <Loader2 className="h-3 w-3 animate-spin" />
        儲存中
      </span>
    );
  }
  if (state === "saved") {
    return (
      <span className="flex items-center gap-1 text-accent-green">
        <Check className="h-3 w-3" />
        已儲存 {at ? formatTime(at) : ""}
      </span>
    );
  }
  if (state === "error") {
    return <span className="text-status-high">儲存失敗</span>;
  }
  return <span className="text-ink-400">就緒</span>;
}

function formatTime(d: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
