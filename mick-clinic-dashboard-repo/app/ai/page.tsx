"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

const SUGGESTIONS = [
  "依據目前高優先任務,幫我規劃這週的工作順序",
  "食農計畫 5/15 截止前還剩哪些關鍵步驟?風險在哪?",
  "哪些模組的任務累積最多?反映什麼問題?",
  "幫我草擬給林主任的合作意向聯絡訊息",
];

export default function AiPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [contextInfo, setContextInfo] = useState<string>("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const next = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/claude/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || body.error || "Chat failed");
      }
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.reply }]);
      if (data.contextSummary?.snapshot) {
        setContextInfo(data.contextSummary.snapshot);
      }
    } catch (e) {
      setMessages([
        ...next,
        {
          role: "assistant",
          content: `⚠️ 呼叫失敗:${(e as Error).message}`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <div className="eyebrow">AI COPILOT · 協作中樞</div>
        <h1 className="mt-1 font-serif font-black text-2xl sm:text-3xl tracking-tight text-ink-900">
          與 AI 對話
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-ink-500 leading-relaxed">
          每次提問即時讀取 Notion 任務與備忘錄作為上下文
        </p>
      </header>

      <div className="card overflow-hidden flex flex-col" style={{ minHeight: "70vh" }}>
        {/* Context indicator */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-ink-200 bg-cream-100 flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-brand-500" />
          <div className="text-[11px] sm:text-xs text-ink-600">
            {contextInfo || "首次提問時,系統會從 Notion 載入最新任務"}
          </div>
        </div>

        {/* Messages or empty state */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="py-6">
              <div className="text-center max-w-md mx-auto">
                <div className="h-12 w-12 rounded-full bg-brand-50 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-5 w-5 text-brand-500" />
                </div>
                <h2 className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-ink-900">
                  開始一個策略對話
                </h2>
                <p className="mt-2 text-[12px] sm:text-sm text-ink-500 leading-relaxed">
                  我會以 Notion 中的任務與你的備忘錄為基礎,協助你分析優先順序、
                  釐清風險、草擬訊息、討論策略方向。
                </p>
              </div>

              <div className="mt-6 sm:mt-8 grid sm:grid-cols-2 gap-2 max-w-2xl mx-auto">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-left p-3 sm:p-4 border border-ink-200 rounded-xl hover:border-brand-300 hover:bg-brand-50/50 transition-colors text-[12px] sm:text-[13px] text-ink-700 leading-relaxed"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "flex gap-2",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {m.role === "assistant" && (
                  <div className="h-7 w-7 rounded-full bg-brand-900 flex items-center justify-center shrink-0">
                    <Sparkles className="h-3.5 w-3.5 text-brand-200" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[13px] sm:text-sm leading-relaxed whitespace-pre-wrap",
                    m.role === "user"
                      ? "bg-brand-500 text-white rounded-br-sm"
                      : "bg-cream-200 text-ink-900 rounded-bl-sm"
                  )}
                >
                  {m.content}
                </div>
              </div>
            ))
          )}
          {busy && (
            <div className="flex gap-2">
              <div className="h-7 w-7 rounded-full bg-brand-900 flex items-center justify-center shrink-0">
                <Sparkles className="h-3.5 w-3.5 text-brand-200" />
              </div>
              <div className="bg-cream-200 text-ink-500 px-3.5 py-2.5 rounded-2xl flex items-center gap-2 text-sm">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                思考中...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-ink-200 p-3 sm:p-4">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              rows={1}
              placeholder="輸入訊息... (Enter 送出,Shift+Enter 換行)"
              className="flex-1 resize-none px-3 py-2.5 text-sm rounded-xl border border-ink-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 max-h-40 bg-cream-50"
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || busy}
              className="h-10 w-10 sm:h-auto sm:px-4 sm:py-2.5 rounded-full bg-brand-500 text-white font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-700 transition-colors shrink-0"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">送出</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
