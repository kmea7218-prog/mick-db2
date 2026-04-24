import type { Task, BusinessModule } from "@/types";
import {
  Building2,
  BarChart3,
  Stethoscope,
  Sprout,
  Activity,
  GraduationCap,
} from "lucide-react";

interface ModuleGridProps {
  tasks: Task[];
}

const MODULES: {
  key: BusinessModule;
  label: string;
  en: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  accent: string;
}[] = [
  {
    key: "farm",
    label: "牧場管理",
    en: "Farm Management",
    icon: Building2,
    description: "20 家酪農客戶基本資料、契約、聯絡窗口",
    accent: "#4a8c5c",
  },
  {
    key: "kpi",
    label: "KPI 分析",
    en: "Cross-Farm KPIs",
    icon: BarChart3,
    description: "IOFC、SCC、DHI、配種率的跨場比較",
    accent: "#3a6eaa",
  },
  {
    key: "clinical",
    label: "診療紀錄",
    en: "Clinical Records",
    icon: Stethoscope,
    description: "個案病歷、用藥、隨訪",
    accent: "#c07830",
  },
  {
    key: "repro",
    label: "繁殖分析",
    en: "Reproduction",
    icon: Sprout,
    description: "懷孕率、配種間距、乾乳期管理",
    accent: "#B766AD",
  },
  {
    key: "health",
    label: "牛群健康",
    en: "Herd Health",
    icon: Activity,
    description: "疫苗、預防保健、群發事件",
    accent: "#7a6eb8",
  },
  {
    key: "edu",
    label: "食農計畫",
    en: "Agri-Edu Grants",
    icon: GraduationCap,
    description: "政府補助案、學校合作、社區推廣",
    accent: "#3d8a8a",
  },
];

export function ModuleGrid({ tasks }: ModuleGridProps) {
  const counts = tasks.reduce<
    Record<string, { total: number; open: number }>
  >((acc, t) => {
    const k = t.module;
    if (!acc[k]) acc[k] = { total: 0, open: 0 };
    acc[k].total += 1;
    if (t.status !== "done") acc[k].open += 1;
    return acc;
  }, {});

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {MODULES.map((m, i) => {
        const Icon = m.icon;
        const c = counts[m.key] ?? { total: 0, open: 0 };
        return (
          <div
            key={m.key}
            className="relative card p-4 sm:p-5 overflow-hidden hover:shadow-elev hover:-translate-y-0.5 transition-all animate-fadeUp"
            style={{ animationDelay: `${i * 35}ms` }}
          >
            <div
              className="absolute top-0 left-0 h-full w-1"
              style={{ backgroundColor: m.accent }}
            />
            <div className="flex items-start gap-3 pl-2">
              <div
                className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${m.accent}15`,
                  color: m.accent,
                }}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="font-serif font-bold text-[15px] text-ink-900 tracking-tight">
                      {m.label}
                    </div>
                    <div className="text-[9px] tracking-[0.18em] uppercase text-ink-400 mt-0.5">
                      {m.en}
                    </div>
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-ink-500 shrink-0">
                    <span className="font-semibold text-ink-900">{c.open}</span>
                    <span className="text-ink-400">/{c.total}</span>
                  </div>
                </div>
                <p className="mt-2 text-[11px] sm:text-xs text-ink-500 leading-relaxed line-clamp-2">
                  {m.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
