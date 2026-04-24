import { Client, isFullPage } from "@notionhq/client";
import type {
  PageObjectResponse,
  CreatePageParameters,
  UpdatePageParameters,
} from "@notionhq/client/build/src/api-endpoints";
import type {
  Task,
  TaskStatus,
  TaskPriority,
  BusinessModule,
  TaskStats,
} from "@/types";

// =============================================================================
// NOTION SCHEMA CONTRACT
// -----------------------------------------------------------------------------
// The Notion database MUST have these properties (exact names, case-sensitive).
// If your existing database uses different names, change them here in ONE place.
// =============================================================================

const PROP = {
  title: "Name",           // type: title
  status: "Status",        // type: status OR select  — values: 待處理 / 進行中 / 已完成
  priority: "Priority",    // type: select            — values: 高 / 中 / 低
  module: "Module",        // type: select            — see MODULE_MAP below
  due: "Due",              // type: date
  notes: "Notes",          // type: rich_text
} as const;

// Map Notion select values (Chinese) -> internal enum (English).
// Accepts both zh and en values so you can migrate gradually.
const STATUS_MAP: Record<string, TaskStatus> = {
  "待處理": "pending",
  "Pending": "pending",
  "Not started": "pending",
  "進行中": "progress",
  "In progress": "progress",
  "已完成": "done",
  "Done": "done",
  "Completed": "done",
};

const PRIORITY_MAP: Record<string, TaskPriority> = {
  "高": "high",
  "High": "high",
  "中": "medium",
  "Medium": "medium",
  "低": "low",
  "Low": "low",
};

const MODULE_MAP: Record<string, BusinessModule> = {
  "牧場管理": "farm",
  "Farm": "farm",
  "KPI分析": "kpi",
  "KPI 分析": "kpi",
  "KPI": "kpi",
  "診療紀錄": "clinical",
  "Clinical": "clinical",
  "繁殖分析": "repro",
  "繁殖": "repro",
  "Reproduction": "repro",
  "牛群健康": "health",
  "Health": "health",
  "食農計畫": "edu",
  "食農教育": "edu",
  "Education": "edu",
  "診所營運": "ops",
  "營運": "ops",
  "Ops": "ops",
};

// Reverse maps for writes (enum -> Chinese Notion value, since that's the UI language)
const STATUS_REVERSE: Record<TaskStatus, string> = {
  pending: "待處理",
  progress: "進行中",
  done: "已完成",
};
const PRIORITY_REVERSE: Record<TaskPriority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};
const MODULE_REVERSE: Record<BusinessModule, string> = {
  farm: "牧場管理",
  kpi: "KPI 分析",
  clinical: "診療紀錄",
  repro: "繁殖分析",
  health: "牛群健康",
  edu: "食農計畫",
  ops: "診所營運",
  other: "其他",
};

// =============================================================================
// Client initialization — fail loud at module load time if env is missing.
// =============================================================================

function getEnv(key: string): string {
  const v = process.env[key];
  if (!v) {
    throw new Error(
      `[notion] Missing environment variable ${key}. ` +
      `Set it in .env.local or your Vercel project settings.`
    );
  }
  return v;
}

// Lazy-init so module import doesn't crash when env is missing during build.
let _client: Client | null = null;
function client(): Client {
  if (!_client) {
    _client = new Client({ auth: getEnv("NOTION_TOKEN") });
  }
  return _client;
}

function databaseId(): string {
  return getEnv("NOTION_TASKS_DATABASE_ID").replace(/-/g, "");
}

// =============================================================================
// Property readers — tolerant: if a property is missing or wrong type, fall back.
// =============================================================================

type Props = PageObjectResponse["properties"];

function readTitle(props: Props, name: string): string {
  const p = props[name];
  if (p?.type === "title") {
    return p.title.map((t) => t.plain_text).join("").trim();
  }
  return "";
}

function readRichText(props: Props, name: string): string {
  const p = props[name];
  if (p?.type === "rich_text") {
    return p.rich_text.map((t) => t.plain_text).join("").trim();
  }
  return "";
}

function readSelectName(props: Props, name: string): string | null {
  const p = props[name];
  if (p?.type === "select") return p.select?.name ?? null;
  if (p?.type === "status") return p.status?.name ?? null;
  return null;
}

function readDate(props: Props, name: string): string | null {
  const p = props[name];
  if (p?.type === "date") return p.date?.start ?? null;
  return null;
}

// =============================================================================
// Page -> Task mapper
// =============================================================================

function mapPage(page: PageObjectResponse): Task {
  const props = page.properties;

  const statusRaw = readSelectName(props, PROP.status);
  const priorityRaw = readSelectName(props, PROP.priority);
  const moduleRaw = readSelectName(props, PROP.module);

  return {
    id: page.id,
    title: readTitle(props, PROP.title) || "(Untitled)",
    status: (statusRaw && STATUS_MAP[statusRaw]) || "pending",
    priority: (priorityRaw && PRIORITY_MAP[priorityRaw]) || "medium",
    module: (moduleRaw && MODULE_MAP[moduleRaw]) || "other",
    dueDate: readDate(props, PROP.due),
    notes: readRichText(props, PROP.notes),
    url: page.url,
    lastEditedAt: page.last_edited_time,
  };
}

// =============================================================================
// Public API
// =============================================================================

// Internal task used to persist the user's private memo. Filtered out of
// regular task listings so it doesn't clutter the dashboard.
const MEMO_TITLE = "__MEMO__";

export async function listTasks(opts?: {
  limit?: number;
  module?: BusinessModule;
}): Promise<Task[]> {
  const filter = opts?.module
    ? {
        property: PROP.module,
        select: { equals: MODULE_REVERSE[opts.module] },
      }
    : undefined;

  const res = await client().databases.query({
    database_id: databaseId(),
    filter,
    sorts: [{ timestamp: "last_edited_time", direction: "descending" }],
    page_size: opts?.limit ?? 100,
  });

  return res.results
    .filter(isFullPage)
    .filter((p) => readTitle(p.properties, PROP.title) !== MEMO_TITLE)
    .map(mapPage);
}

// =============================================================================
// Memo — a single persistent brain-dump stored as a reserved task row
// =============================================================================

async function findMemoPage(): Promise<PageObjectResponse | null> {
  const res = await client().databases.query({
    database_id: databaseId(),
    filter: {
      property: PROP.title,
      title: { equals: MEMO_TITLE },
    },
    page_size: 1,
  });
  const page = res.results.find(isFullPage);
  return page ?? null;
}

export async function readMemo(): Promise<string> {
  const page = await findMemoPage();
  if (!page) return "";
  return readRichText(page.properties, PROP.notes);
}

export async function writeMemo(text: string): Promise<void> {
  // Notion rich_text segments cap at ~2000 chars; chunk to stay safe.
  const chunks = text.length === 0 ? [""] : chunk(text, 1800);
  const rich_text = chunks.map((c) => ({
    type: "text" as const,
    text: { content: c },
  }));

  const existing = await findMemoPage();

  if (existing) {
    await client().pages.update({
      page_id: existing.id,
      properties: {
        [PROP.notes]: { rich_text },
      },
    });
  } else {
    await client().pages.create({
      parent: { database_id: databaseId() },
      properties: {
        [PROP.title]: {
          title: [{ type: "text", text: { content: MEMO_TITLE } }],
        },
        [PROP.notes]: { rich_text },
      },
    });
  }
}

function chunk(s: string, size: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < s.length; i += size) out.push(s.slice(i, i + size));
  return out;
}

export async function getTask(id: string): Promise<Task | null> {
  try {
    const page = await client().pages.retrieve({ page_id: id });
    if (!isFullPage(page)) return null;
    return mapPage(page);
  } catch (e) {
    console.error("[notion] getTask failed:", e);
    return null;
  }
}

export interface CreateTaskInput {
  title: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  module?: BusinessModule;
  dueDate?: string | null;
  notes?: string;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const properties: CreatePageParameters["properties"] = {
    [PROP.title]: {
      title: [{ type: "text", text: { content: input.title } }],
    },
  };

  if (input.status) {
    // We use select by default. If your DB uses "status" type, change this.
    properties[PROP.status] = {
      select: { name: STATUS_REVERSE[input.status] },
    };
  }
  if (input.priority) {
    properties[PROP.priority] = {
      select: { name: PRIORITY_REVERSE[input.priority] },
    };
  }
  if (input.module) {
    properties[PROP.module] = {
      select: { name: MODULE_REVERSE[input.module] },
    };
  }
  if (input.dueDate) {
    properties[PROP.due] = { date: { start: input.dueDate } };
  }
  if (input.notes) {
    properties[PROP.notes] = {
      rich_text: [{ type: "text", text: { content: input.notes } }],
    };
  }

  const page = await client().pages.create({
    parent: { database_id: databaseId() },
    properties,
  });

  if (!isFullPage(page)) {
    throw new Error("[notion] created page is not a full page response");
  }
  return mapPage(page);
}

export interface UpdateTaskInput {
  title?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  module?: BusinessModule;
  dueDate?: string | null;
  notes?: string;
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput
): Promise<Task> {
  const properties: UpdatePageParameters["properties"] = {};

  if (input.title !== undefined) {
    properties[PROP.title] = {
      title: [{ type: "text", text: { content: input.title } }],
    };
  }
  if (input.status !== undefined) {
    properties[PROP.status] = {
      select: { name: STATUS_REVERSE[input.status] },
    };
  }
  if (input.priority !== undefined) {
    properties[PROP.priority] = {
      select: { name: PRIORITY_REVERSE[input.priority] },
    };
  }
  if (input.module !== undefined) {
    properties[PROP.module] = {
      select: { name: MODULE_REVERSE[input.module] },
    };
  }
  if (input.dueDate !== undefined) {
    properties[PROP.due] = input.dueDate
      ? { date: { start: input.dueDate } }
      : { date: null };
  }
  if (input.notes !== undefined) {
    properties[PROP.notes] = {
      rich_text: [{ type: "text", text: { content: input.notes } }],
    };
  }

  const page = await client().pages.update({ page_id: id, properties });
  if (!isFullPage(page)) {
    throw new Error("[notion] updated page is not a full page response");
  }
  return mapPage(page);
}

/** Notion doesn't truly delete — it archives. This is safer anyway. */
export async function archiveTask(id: string): Promise<void> {
  await client().pages.update({ page_id: id, archived: true });
}

// =============================================================================
// Aggregation helpers — used by dashboard and by AI context builder.
// =============================================================================

export function computeStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "pending").length;
  const progress = tasks.filter((t) => t.status === "progress").length;
  const done = tasks.filter((t) => t.status === "done").length;
  const completionRate = total === 0 ? 0 : done / total;

  const today = new Date().toISOString().slice(0, 10);
  const overdue = tasks.filter(
    (t) => t.status !== "done" && t.dueDate && t.dueDate < today
  ).length;

  const highPriorityOpen = tasks.filter(
    (t) => t.priority === "high" && t.status !== "done"
  ).length;

  return { total, pending, progress, done, completionRate, overdue, highPriorityOpen };
}
