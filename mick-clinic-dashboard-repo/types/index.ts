// =============================================================================
// Core domain types — the contract between Notion schema and the UI.
// If your Notion schema differs, only adjust lib/notion.ts; this file stays.
// =============================================================================

export type TaskStatus = "pending" | "progress" | "done";
export type TaskPriority = "high" | "medium" | "low";

/**
 * Business modules. These are the strategic pillars of the clinic platform,
 * not just day-to-day vet tasks. Aligned to the clinic's real roadmap:
 * farm management, cross-farm KPIs, clinical records, reproduction,
 * herd health, agri-education grants, and AI assistance.
 */
export type BusinessModule =
  | "farm"        // 牧場管理
  | "kpi"         // KPI 分析
  | "clinical"    // 診療紀錄
  | "repro"       // 繁殖分析
  | "health"      // 牛群健康
  | "edu"         // 食農計畫
  | "ops"         // 診所營運
  | "other";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  module: BusinessModule;
  dueDate: string | null;    // ISO date
  notes: string;             // plain-text of the note field
  url: string;               // Notion page URL for deep-link
  lastEditedAt: string;
}

export interface TaskStats {
  total: number;
  pending: number;
  progress: number;
  done: number;
  completionRate: number;    // 0..1
  overdue: number;
  highPriorityOpen: number;
}

// Chat API contracts ---------------------------------------------------------

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
}

export interface ChatResponse {
  reply: string;
  contextSummary?: {
    taskCount: number;
    snapshot: string;
  };
}

// API error envelope ---------------------------------------------------------

export interface ApiError {
  error: string;
  detail?: string;
}
