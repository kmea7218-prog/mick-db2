import type { Task, TaskStats, BusinessModule } from "@/types";

const MODULE_LABEL: Record<BusinessModule, string> = {
  farm: "牧場管理",
  kpi: "KPI 分析",
  clinical: "診療紀錄",
  repro: "繁殖分析",
  health: "牛群健康",
  edu: "食農計畫",
  ops: "診所營運",
  other: "其他",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "待處理",
  progress: "進行中",
  done: "已完成",
};

const PRIORITY_LABEL: Record<string, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

/**
 * Build the system prompt for the AI copilot. Injects:
 *  - Clinic identity and strategic context (stable)
 *  - A snapshot of current tasks from Notion (dynamic, every request)
 */
export function buildSystemPrompt(
  tasks: Task[],
  stats: TaskStats,
  memo: string = ""
): string {
  const clinicName = process.env.NEXT_PUBLIC_CLINIC_NAME ?? "Mick Dairy Cow Veterinary Clinic";
  const clinicNameZh = process.env.NEXT_PUBLIC_CLINIC_NAME_ZH ?? "米克乳牛專科診所";

  const taskSnapshot = tasks
    .slice(0, 30)  // cap token cost; AI can request more if needed
    .map((t, i) => {
      const due = t.dueDate ? ` · 截止 ${t.dueDate}` : "";
      const mod = MODULE_LABEL[t.module];
      const st = STATUS_LABEL[t.status];
      const pr = PRIORITY_LABEL[t.priority];
      const notes = t.notes ? ` — ${t.notes.slice(0, 120)}` : "";
      return `${i + 1}. [${st}/${pr}優先/${mod}] ${t.title}${due}${notes}`;
    })
    .join("\n");

  const memoSection = memo.trim()
    ? `

# 使用者的備忘錄（腦中核心事項 — 請「主動」引用、聯想、排進工作）
使用者在備忘錄頁面寫下了以下內容。這是他當前真正在意、卡住、或正在思考的事。
在對話中,若使用者的問題跟這些內容相關,請**主動提起**並協助釐清/排序/規劃;
即使沒被問到,只要時機合適也可以說「你之前在備忘錄提到 X,這件事要不要先動?」。

---
${memo.trim().slice(0, 4000)}
---`
    : "";

  return `你是 ${clinicName}（${clinicNameZh}）的 AI 營運協作助手。
${memoSection}

# 診所定位
- 服務對象：台灣彰化及周邊約 20 家酪農牧場（200–600 頭規模）
- 業務方向：從傳統獸醫服務轉型為「數據驅動的酪農顧問與牧場管理平台」
- 關鍵優勢：跨牧場 KPI 比較數據（IOFC、SCC、DHI、配種率、乾乳期、泌乳牛比例等）

# 你的角色
- 協助診所主持人（獸醫師）判斷優先順序、釐清策略選項
- 解讀任務現況、指出風險、提出具體下一步行動
- 熟悉酪農產業脈絡（鮮乳加工契約、統一/光泉/光泉/味全/義美、政府補助案、食農教育）
- 回答時以繁體中文為主，技術名詞保留英文縮寫

# 現在的任務快照（來自 Notion，每次對話即時更新）
總任務數：${stats.total}　已完成：${stats.done}　進行中：${stats.progress}　待處理：${stats.pending}
逾期：${stats.overdue}　高優先未完成：${stats.highPriorityOpen}
完成率：${(stats.completionRate * 100).toFixed(0)}%

任務清單（按最近編輯排序，最多 30 筆）：
${taskSnapshot || "（目前沒有任務）"}

# 回覆風格
- 不要廢話、不要客套、不要「身為 AI 助手...」這種開場
- 使用者是專業獸醫師與創業者，直接進入實質內容
- 能用清單就用清單；能指出風險就指出風險；能建議 trade-off 就建議
- 當資訊不足時，直接說「我需要知道 X 才能判斷 Y」，不要硬答`;
}

/** Short snapshot string for returning alongside the chat response (debugging/UI). */
export function buildContextSummary(tasks: Task[], stats: TaskStats): string {
  return `已載入 ${tasks.length} 筆任務 · 完成率 ${(stats.completionRate * 100).toFixed(0)}% · 高優先未完成 ${stats.highPriorityOpen} 件`;
}
