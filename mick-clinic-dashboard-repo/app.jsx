// Mick Clinic mobile app redesign
const { useState, useEffect, useRef, useMemo } = React;

// ============================================================
// DATA — realistic seed mirroring the original dashboard modules
// ============================================================
const INITIAL_TASKS = [
  { id: "t1", title: "彰化陳家牧場 · 乳房炎回診", module: "clinical", priority: "high", status: "progress", due: "2026-04-24", farm: "陳家牧場", note: "#47 / #112 複檢 SCC" },
  { id: "t2", title: "整理 3 月 IOFC 報表(跨場)", module: "kpi", priority: "high", status: "pending", due: "2026-04-25", farm: "—", note: "12 場數據比較" },
  { id: "t3", title: "林家牧場 乾乳期 SOP 更新", module: "repro", priority: "med", status: "progress", due: "2026-04-26", farm: "林家牧場", note: "搭配 DHI" },
  { id: "t4", title: "員林國小 食農教育課程", module: "edu", priority: "med", status: "pending", due: "2026-04-28", farm: "社區推廣", note: "牛奶從哪裡來 45min" },
  { id: "t5", title: "口蹄疫疫苗群發追蹤", module: "health", priority: "high", status: "progress", due: "2026-04-24", farm: "5 場", note: "第二劑" },
  { id: "t6", title: "黃牧場新簽顧問契約", module: "farm", priority: "med", status: "done", due: "2026-04-20", farm: "黃牧場", note: "已歸檔" },
  { id: "t7", title: "配種率異常 #88 追查", module: "repro", priority: "high", status: "pending", due: "2026-04-25", farm: "吳家牧場", note: "連續 3 配未懷" },
  { id: "t8", title: "補助案申請書 (農業部)", module: "edu", priority: "med", status: "progress", due: "2026-04-30", farm: "—", note: "114 年度" },
  { id: "t9", title: "DHI 體細胞月報匯整", module: "kpi", priority: "low", status: "done", due: "2026-04-18", farm: "全部", note: "已寄送" },
  { id: "t10", title: "王家牧場 酮病個案追蹤", module: "clinical", priority: "high", status: "progress", due: "2026-04-24", farm: "王家牧場", note: "#203 BHB 1.8" },
  { id: "t11", title: "新進獸醫師訓練計畫", module: "farm", priority: "low", status: "pending", due: "2026-05-02", farm: "內部", note: "—" },
  { id: "t12", title: "牛群疥癬預防保健排程", module: "health", priority: "med", status: "done", due: "2026-04-15", farm: "3 場", note: "—" },
];

const MODULES = [
  { id: "farm",     label: "牧場管理", en: "Farm Management",  icon: "🏡", color: "#4a8c5c" },
  { id: "kpi",      label: "KPI 分析", en: "Cross-Farm KPIs",  icon: "📊", color: "#3a6eaa" },
  { id: "clinical", label: "診療紀錄", en: "Clinical Records", icon: "💉", color: "#c07830" },
  { id: "repro",    label: "繁殖分析", en: "Reproduction",     icon: "🧬", color: "#B766AD" },
  { id: "health",   label: "牛群健康", en: "Herd Health",      icon: "🛡️", color: "#7a6eb8" },
  { id: "edu",      label: "食農計畫", en: "Agri-Edu Grants",  icon: "🌾", color: "#3d8a8a" },
];

const INITIAL_MEMOS = [
  { id: "m1", title: "腥中核心", tag: "CORE", updated: "剛剛", excerpt: "這週真正在意的 1~3 件事、卡住的點、想跟 AI 一起思考的主題……寫下來,AI 就會在對話時主動帶出。" },
  { id: "m2", title: "SCC 超標處置流程", tag: "SOP", updated: "2d", excerpt: "當體細胞 > 40萬時,先排除擠乳設備,再做 CMT…" },
  { id: "m3", title: "彰化區酪農聯絡窗口", tag: "聯絡", updated: "5d", excerpt: "陳家 · 林家 · 黃牧場 · 吳家 · 王家 · 張家 +14…" },
  { id: "m4", title: "乾乳期營養配方筆記", tag: "營養", updated: "1w", excerpt: "DCAD 負值、鈣離子平衡、過渡期 21d…" },
];

// ============================================================
// UTIL
// ============================================================
const pad2 = (n) => String(n).padStart(2, "0");
const fmt = (d) => `${d.getMonth()+1}/${d.getDate()}`;
const todayStr = () => {
  const d = new Date("2026-04-24");
  return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
};
const daysBetween = (a, b) => Math.round((new Date(a) - new Date(b)) / 86400000);

const haptic = () => { try { navigator.vibrate && navigator.vibrate(8); } catch(e){} };

// ============================================================
// TOP BAR — per-screen header with back + title
// ============================================================
function TopBar({ title, subtitle, right, onBack }) {
  return (
    <div className="topbar">
      <div className="topbar-left">
        {onBack ? (
          <button className="icon-btn" onClick={() => { haptic(); onBack(); }} aria-label="back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
        ) : (
          <div className="logo-chip" aria-hidden>
            <img src="assets/mick-logo.jpg" alt="" />
          </div>
        )}
        <div className="topbar-title">
          <div className="topbar-t1">{title}</div>
          {subtitle && <div className="topbar-t2">{subtitle}</div>}
        </div>
      </div>
      <div className="topbar-right">{right}</div>
    </div>
  );
}

// ============================================================
// HOME SCREEN
// ============================================================
function HomeScreen({ tasks, onOpenModule, onOpenTask, onNav, accent }) {
  const total = tasks.length;
  const inProg = tasks.filter(t => t.status === "progress").length;
  const pending = tasks.filter(t => t.status === "pending").length;
  const done = tasks.filter(t => t.status === "done").length;
  const completion = total ? Math.round((done/total)*100) : 0;

  const today = todayStr();
  const highOpen = tasks.filter(t => t.priority === "high" && t.status !== "done");
  const thisWeek = tasks
    .filter(t => t.status !== "done")
    .map(t => ({...t, d: daysBetween(t.due, today)}))
    .filter(x => x.d >= 0 && x.d <= 7)
    .sort((a,b) => a.d - b.d);
  const recent = [...tasks].slice(-5).reverse();

  const moduleCounts = useMemo(() => {
    const m = {};
    MODULES.forEach(mod => {
      const list = tasks.filter(t => t.module === mod.id);
      m[mod.id] = {
        total: list.length,
        done: list.filter(t => t.status === "done").length,
      };
    });
    return m;
  }, [tasks]);

  return (
    <div className="screen">
      <TopBar
        title="米克乳牛專科診所"
        subtitle="Mick Dairy Cow Veterinary Clinic"
        right={
          <button className="icon-btn" onClick={() => onNav("ai")} aria-label="AI">
            <span className="ai-dot" />
          </button>
        }
      />

      {/* Hero purpose */}
      <div className="hero">
        <div className="hero-kicker">PURPOSE · 為何而做</div>
        <div className="hero-title">讓生命被珍惜,<br/>讓價值不被浪費。</div>
        <div className="hero-meta">
          <span className="hero-meta-item">台灣彰化</span>
          <span className="hero-meta-item">約 20 家酪農客戶</span>
          <span className="hero-meta-item">資料驅動的牧場顧問平台</span>
        </div>
      </div>

      {/* KPI ring + stats */}
      <div className="card kpi-card">
        <div className="kpi-ring">
          <svg viewBox="0 0 120 120" width="104" height="104">
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10"/>
            <circle
              cx="60" cy="60" r="50" fill="none"
              stroke={accent} strokeWidth="10" strokeLinecap="round"
              strokeDasharray={`${(completion/100)*314} 314`}
              transform="rotate(-90 60 60)"
              style={{transition: "stroke-dasharray .8s ease"}}
            />
          </svg>
          <div className="kpi-ring-center">
            <div className="kpi-ring-num">{completion}<span>%</span></div>
            <div className="kpi-ring-lbl">完成率</div>
          </div>
        </div>
        <div className="kpi-stats">
          <div className="kpi-stat"><div className="n">{total}</div><div className="l">總任務</div></div>
          <div className="kpi-stat"><div className="n" style={{color: "#9be28c"}}>{inProg}</div><div className="l">進行中</div></div>
          <div className="kpi-stat"><div className="n" style={{color: "#ffc978"}}>{pending}</div><div className="l">待處理</div></div>
          <div className="kpi-stat"><div className="n" style={{color: "rgba(255,255,255,0.5)"}}>{done}</div><div className="l">已完成</div></div>
        </div>
      </div>

      {/* Business modules */}
      <SectionHeader kicker="BUSINESS MODULES" title="業務模組" hint="六大主軸" />
      <div className="modules-grid">
        {MODULES.map(mod => {
          const c = moduleCounts[mod.id];
          const pct = c.total ? (c.done / c.total) * 100 : 0;
          return (
            <button key={mod.id} className="module-card" onClick={() => { haptic(); onOpenModule(mod.id); }}>
              <div className="module-ic" style={{background: mod.color + "22", color: mod.color}}>
                <span>{mod.icon}</span>
              </div>
              <div className="module-body">
                <div className="module-label">{mod.label}</div>
                <div className="module-en">{mod.en}</div>
                <div className="module-bar">
                  <div className="module-bar-fill" style={{width: `${pct}%`, background: mod.color}}/>
                </div>
              </div>
              <div className="module-count">{c.done}<span>/{c.total}</span></div>
            </button>
          );
        })}
      </div>

      {/* High priority open */}
      <SectionHeader kicker="HIGH PRIORITY · OPEN" title="高優先 · 未完成" hint={`${highOpen.length} 項`} />
      <div className="card list-card">
        {highOpen.length === 0 && <div className="empty">沒有高優先未完成任務 ✓</div>}
        {highOpen.slice(0, 4).map(t => (
          <TaskRow key={t.id} task={t} onClick={() => onOpenTask(t.id)} />
        ))}
      </div>

      {/* Due this week */}
      <SectionHeader kicker="DUE THIS WEEK" title="本週到期" hint={`${thisWeek.length} 項`} />
      <div className="week-scroll">
        {thisWeek.length === 0 && <div className="card empty" style={{width:"100%"}}>本週沒有到期任務</div>}
        {thisWeek.map(t => {
          const mod = MODULES.find(m => m.id === t.module);
          return (
            <button key={t.id} className="week-card" onClick={() => onOpenTask(t.id)}>
              <div className="week-day">
                {t.d === 0 ? <span className="today">今天</span> : <span>+{t.d}d</span>}
              </div>
              <div className="week-title">{t.title}</div>
              <div className="week-meta">
                <span className="week-dot" style={{background: mod.color}}/>
                <span>{mod.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent */}
      <SectionHeader kicker="RECENTLY UPDATED" title="最近更新" hint={`${recent.length} 項`} />
      <div className="card list-card">
        {recent.map(t => <TaskRow key={t.id} task={t} onClick={() => onOpenTask(t.id)} mini/>)}
      </div>

      <div style={{height: 40}}/>
    </div>
  );
}

function SectionHeader({ kicker, title, hint }) {
  return (
    <div className="section-head">
      <div>
        <div className="section-kicker">{kicker}</div>
        <div className="section-title">{title}</div>
      </div>
      {hint && <div className="section-hint">{hint}</div>}
    </div>
  );
}

function TaskRow({ task, onClick, mini }) {
  const mod = MODULES.find(m => m.id === task.module);
  const today = todayStr();
  const d = daysBetween(task.due, today);
  const overdue = d < 0 && task.status !== "done";
  const statusMeta = {
    pending:  { lbl: "待處理", c: "#ffc978" },
    progress: { lbl: "進行中", c: "#9be28c" },
    done:     { lbl: "已完成", c: "rgba(255,255,255,0.4)" },
  }[task.status];

  return (
    <button className={"task-row" + (task.status === "done" ? " done" : "")} onClick={onClick}>
      <div className="task-row-left">
        <div className="task-mod" style={{background: mod.color + "22", color: mod.color}}>
          <span>{mod.icon}</span>
        </div>
      </div>
      <div className="task-row-body">
        <div className="task-row-title">
          {task.priority === "high" && <span className="prio-dot" />}
          {task.title}
        </div>
        {!mini && (
          <div className="task-row-meta">
            <span>{mod.label}</span>
            <span>·</span>
            <span>{task.farm}</span>
            <span>·</span>
            <span style={{color: overdue ? "#ff7a7a" : "rgba(255,255,255,0.55)"}}>
              {overdue ? `逾 ${-d}d` : `${fmt(new Date(task.due))}`}
            </span>
          </div>
        )}
      </div>
      <div className="task-row-status" style={{color: statusMeta.c}}>
        <span className="sdot" style={{background: statusMeta.c}}/>
        <span>{statusMeta.lbl}</span>
      </div>
    </button>
  );
}

// ============================================================
// TASKS SCREEN
// ============================================================
function TasksScreen({ tasks, setTasks, filterModule, setFilterModule, onOpenTask, onOpenCompose }) {
  const [tab, setTab] = useState("all");   // all | pending | progress | done
  const [q, setQ] = useState("");

  const filtered = tasks.filter(t => {
    if (filterModule && t.module !== filterModule) return false;
    if (tab !== "all" && t.status !== tab) return false;
    if (q && !(t.title.includes(q) || t.farm.includes(q))) return false;
    return true;
  });

  const counts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === "pending").length,
    progress: tasks.filter(t => t.status === "progress").length,
    done: tasks.filter(t => t.status === "done").length,
  };

  const activeMod = filterModule ? MODULES.find(m => m.id === filterModule) : null;

  return (
    <div className="screen">
      <TopBar
        title="任務"
        subtitle={activeMod ? activeMod.label : "所有模組"}
        right={
          <button className="icon-btn pill" onClick={onOpenCompose} aria-label="new">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          </button>
        }
      />

      {/* Search */}
      <div className="search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="搜尋任務 / 牧場" />
        {q && <button className="search-clr" onClick={() => setQ("")}>✕</button>}
      </div>

      {/* Module filter chips */}
      <div className="chips">
        <button className={"chip" + (!filterModule ? " active" : "")} onClick={() => setFilterModule(null)}>
          全部
        </button>
        {MODULES.map(m => (
          <button
            key={m.id}
            className={"chip" + (filterModule === m.id ? " active" : "")}
            style={filterModule === m.id ? {background: m.color + "22", color: m.color, borderColor: m.color + "55"} : {}}
            onClick={() => setFilterModule(filterModule === m.id ? null : m.id)}
          >
            <span style={{marginRight: 4}}>{m.icon}</span>{m.label}
          </button>
        ))}
      </div>

      {/* Status tabs */}
      <div className="segmented">
        {[
          {k:"all",       l:"全部"},
          {k:"pending",   l:"待處理"},
          {k:"progress",  l:"進行中"},
          {k:"done",      l:"已完成"},
        ].map(s => (
          <button key={s.k} className={"seg" + (tab === s.k ? " active" : "")} onClick={() => setTab(s.k)}>
            {s.l} <span className="seg-count">{counts[s.k]}</span>
          </button>
        ))}
      </div>

      {/* List */}
      <div className="card list-card">
        {filtered.length === 0 && <div className="empty">沒有符合條件的任務</div>}
        {filtered.map(t => <TaskRow key={t.id} task={t} onClick={() => onOpenTask(t.id)} />)}
      </div>

      <div style={{height: 40}}/>
    </div>
  );
}

// ============================================================
// TASK DETAIL (bottom sheet)
// ============================================================
function TaskSheet({ task, onClose, onUpdate, onDelete }) {
  if (!task) return null;
  const mod = MODULES.find(m => m.id === task.module);

  const cycleStatus = () => {
    const order = ["pending", "progress", "done"];
    const next = order[(order.indexOf(task.status) + 1) % 3];
    haptic();
    onUpdate({ ...task, status: next });
  };

  const cyclePrio = () => {
    const order = ["low", "med", "high"];
    const next = order[(order.indexOf(task.priority) + 1) % 3];
    haptic();
    onUpdate({ ...task, priority: next });
  };

  const prioMeta = {
    low:  { lbl: "低",   c: "rgba(255,255,255,0.5)" },
    med:  { lbl: "中",   c: "#ffc978" },
    high: { lbl: "高",   c: "#ff7a7a" },
  }[task.priority];

  const statusMeta = {
    pending:  { lbl: "待處理", c: "#ffc978" },
    progress: { lbl: "進行中", c: "#9be28c" },
    done:     { lbl: "已完成", c: "rgba(255,255,255,0.5)" },
  }[task.status];

  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-grab" />
        <div className="sheet-head">
          <div className="task-mod big" style={{background: mod.color + "22", color: mod.color}}>{mod.icon}</div>
          <div className="sheet-titles">
            <div className="sheet-mod">{mod.label} · {mod.en}</div>
            <div className="sheet-title">{task.title}</div>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="sheet-grid">
          <button className="sheet-field" onClick={cycleStatus}>
            <div className="sheet-field-lbl">狀態</div>
            <div className="sheet-field-val" style={{color: statusMeta.c}}>
              <span className="sdot" style={{background: statusMeta.c}}/>{statusMeta.lbl}
            </div>
          </button>
          <button className="sheet-field" onClick={cyclePrio}>
            <div className="sheet-field-lbl">優先</div>
            <div className="sheet-field-val" style={{color: prioMeta.c}}>
              <span className="sdot" style={{background: prioMeta.c}}/>{prioMeta.lbl}
            </div>
          </button>
          <div className="sheet-field">
            <div className="sheet-field-lbl">到期</div>
            <div className="sheet-field-val">{task.due}</div>
          </div>
          <div className="sheet-field">
            <div className="sheet-field-lbl">牧場</div>
            <div className="sheet-field-val">{task.farm}</div>
          </div>
        </div>

        <div className="sheet-note">
          <div className="sheet-field-lbl">備註</div>
          <div className="sheet-note-body">{task.note || "—"}</div>
        </div>

        <div className="sheet-actions">
          <button className="btn ghost" onClick={() => { haptic(); onDelete(task.id); }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14"/></svg>
            刪除
          </button>
          <button className="btn primary" onClick={() => { haptic(); onUpdate({ ...task, status: "done" }); }}>
            標記為已完成
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPOSE NEW TASK
// ============================================================
function ComposeSheet({ onClose, onAdd }) {
  const [title, setTitle] = useState("");
  const [mod, setMod] = useState("clinical");
  const [prio, setPrio] = useState("med");
  const [due, setDue] = useState(todayStr());
  const [farm, setFarm] = useState("");
  const [note, setNote] = useState("");

  const submit = () => {
    if (!title.trim()) return;
    haptic();
    onAdd({
      id: "t" + Date.now(),
      title: title.trim(),
      module: mod,
      priority: prio,
      status: "pending",
      due,
      farm: farm.trim() || "—",
      note: note.trim(),
    });
  };

  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-grab" />
        <div className="sheet-head">
          <div className="sheet-titles">
            <div className="sheet-mod">新增任務</div>
            <div className="sheet-title">New Task</div>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="form">
          <div className="form-row">
            <label>任務標題</label>
            <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="例:陳家牧場乳房炎回診" />
          </div>

          <div className="form-row">
            <label>模組</label>
            <div className="chips wrap">
              {MODULES.map(m => (
                <button key={m.id} type="button"
                  className={"chip" + (mod === m.id ? " active" : "")}
                  style={mod === m.id ? {background: m.color + "22", color: m.color, borderColor: m.color + "55"} : {}}
                  onClick={() => setMod(m.id)}>
                  <span style={{marginRight:4}}>{m.icon}</span>{m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-two">
            <div className="form-row">
              <label>優先</label>
              <div className="segmented small">
                {[{k:"low",l:"低"},{k:"med",l:"中"},{k:"high",l:"高"}].map(p => (
                  <button key={p.k} type="button" className={"seg" + (prio === p.k ? " active" : "")} onClick={() => setPrio(p.k)}>{p.l}</button>
                ))}
              </div>
            </div>
            <div className="form-row">
              <label>到期</label>
              <input type="date" value={due} onChange={e => setDue(e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <label>牧場 / 對象</label>
            <input value={farm} onChange={e => setFarm(e.target.value)} placeholder="例:林家牧場 或 3 場" />
          </div>

          <div className="form-row">
            <label>備註</label>
            <textarea rows="3" value={note} onChange={e => setNote(e.target.value)} placeholder="用藥、頭數、連絡窗口…"/>
          </div>
        </div>

        <div className="sheet-actions">
          <button className="btn ghost" onClick={onClose}>取消</button>
          <button className="btn primary" onClick={submit} disabled={!title.trim()}>建立任務</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MEMO SCREEN
// ============================================================
function MemoScreen({ memos, setMemos }) {
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: "", tag: "", excerpt: "" });

  return (
    <div className="screen">
      <TopBar
        title="備忘錄"
        subtitle="Memo"
        right={
          <button className="icon-btn pill" onClick={() => setAdding(true)} aria-label="new">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          </button>
        }
      />

      <div className="memo-grid">
        {memos.map(m => (
          <button key={m.id} className="memo-card" onClick={() => setOpen(m)}>
            <div className="memo-tag">{m.tag}</div>
            <div className="memo-title">{m.title}</div>
            <div className="memo-excerpt">{m.excerpt}</div>
            <div className="memo-updated">更新 {m.updated}</div>
          </button>
        ))}
      </div>

      {open && (
        <div className="sheet-wrap" onClick={() => setOpen(null)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <div className="sheet-grab"/>
            <div className="sheet-head">
              <div className="sheet-titles">
                <div className="sheet-mod">備忘錄 · {open.tag}</div>
                <div className="sheet-title">{open.title}</div>
              </div>
              <button className="icon-btn" onClick={() => setOpen(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="sheet-note">
              <div className="sheet-note-body" style={{whiteSpace:"pre-wrap", minHeight: 160}}>{open.excerpt}</div>
            </div>
          </div>
        </div>
      )}

      {adding && (
        <div className="sheet-wrap" onClick={() => setAdding(false)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <div className="sheet-grab"/>
            <div className="sheet-head">
              <div className="sheet-titles">
                <div className="sheet-mod">新增備忘錄</div>
                <div className="sheet-title">New Memo</div>
              </div>
              <button className="icon-btn" onClick={() => setAdding(false)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="form">
              <div className="form-row"><label>標題</label><input value={draft.title} onChange={e => setDraft({...draft, title:e.target.value})}/></div>
              <div className="form-row"><label>標籤</label><input value={draft.tag} onChange={e => setDraft({...draft, tag:e.target.value})} placeholder="SOP / 聯絡 / 筆記…"/></div>
              <div className="form-row"><label>內容</label><textarea rows="5" value={draft.excerpt} onChange={e => setDraft({...draft, excerpt:e.target.value})}/></div>
            </div>
            <div className="sheet-actions">
              <button className="btn ghost" onClick={() => setAdding(false)}>取消</button>
              <button className="btn primary" disabled={!draft.title}
                onClick={() => {
                  setMemos([{id:"m"+Date.now(), updated:"剛剛", ...draft}, ...memos]);
                  setAdding(false);
                  setDraft({title:"", tag:"", excerpt:""});
                }}>儲存</button>
            </div>
          </div>
        </div>
      )}

      <div style={{height: 40}}/>
    </div>
  );
}

// ============================================================
// AI SCREEN
// ============================================================
function AIScreen({ tasks }) {
  const [msgs, setMsgs] = useState([
    { role: "ai", text: "你好。我已經載入目前的任務快照與備忘錄。想要我幫你排序優先順序、找出瓶頸、還是討論某件事?" }
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottom = useRef(null);

  useEffect(() => { bottom.current?.scrollTo(0, bottom.current.scrollHeight); }, [msgs, thinking]);

  const suggest = [
    "幫我排序今天的優先任務",
    "本週有哪些會逾期的任務?",
    "哪一個模組卡最久?",
    "幫我寫 IOFC 報表大綱",
  ];

  const send = async (text) => {
    const q = text ?? input;
    if (!q.trim()) return;
    setMsgs(m => [...m, { role: "user", text: q }]);
    setInput("");
    setThinking(true);

    const context = `你是米克乳牛專科診所的 AI 助手。以下是目前的任務清單 JSON: ${JSON.stringify(tasks.map(t => ({title:t.title, module:t.module, priority:t.priority, status:t.status, due:t.due, farm:t.farm})))}. 今天是 2026-04-24。請用繁體中文、精簡條列式回答。`;

    try {
      const reply = await window.claude.complete({
        messages: [
          { role: "user", content: context + "\n\n使用者問題:" + q }
        ]
      });
      setMsgs(m => [...m, { role: "ai", text: reply }]);
    } catch (e) {
      setMsgs(m => [...m, { role: "ai", text: "(連線失敗,稍後再試)" }]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="screen ai-screen">
      <TopBar
        title="AI 協作"
        subtitle="即時讀取任務與備忘錄"
        right={<div className="ai-dot big" />}
      />

      <div className="ai-body" ref={bottom}>
        {msgs.map((m, i) => (
          <div key={i} className={"msg " + m.role}>
            {m.role === "ai" && <div className="msg-av"><div className="ai-dot"/></div>}
            <div className="msg-bubble">{m.text}</div>
          </div>
        ))}
        {thinking && (
          <div className="msg ai">
            <div className="msg-av"><div className="ai-dot"/></div>
            <div className="msg-bubble"><div className="typing"><span/><span/><span/></div></div>
          </div>
        )}
      </div>

      <div className="ai-suggest">
        {suggest.map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
      </div>

      <div className="ai-input">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder="問我任何事…"
        />
        <button className="send" onClick={() => send()} disabled={!input.trim() || thinking}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </button>
      </div>
    </div>
  );
}

// ============================================================
// BOTTOM NAV
// ============================================================
function BottomNav({ tab, onNav, onFab }) {
  const items = [
    { k: "home",  l: "儀表板", icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10l9-7 9 7v10a2 2 0 01-2 2h-4v-6h-6v6H5a2 2 0 01-2-2V10z"/></svg> },
    { k: "tasks", l: "任務",   icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/></svg> },
    { k: "fab" },
    { k: "memo",  l: "備忘",   icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h12l4 4v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z"/><path d="M7 10h8M7 14h6"/></svg> },
    { k: "ai",    l: "AI",     icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></svg> },
  ];
  return (
    <div className="botnav">
      {items.map(it => it.k === "fab" ? (
        <button key="fab" className="fab" onClick={() => { haptic(); onFab(); }} aria-label="new">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </button>
      ) : (
        <button key={it.k} className={"navbtn" + (tab === it.k ? " active" : "")} onClick={() => { haptic(); onNav(it.k); }}>
          {it.icon}
          <span>{it.l}</span>
        </button>
      ))}
    </div>
  );
}

// ============================================================
// APP ROOT
// ============================================================
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#c79bff",
  "density": "comfy",
  "showHero": true,
  "heroMode": "purpose"
}/*EDITMODE-END*/;

function App() {
  const [tab, setTab] = useState("home");
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [memos, setMemos] = useState(INITIAL_MEMOS);
  const [filterModule, setFilterModule] = useState(null);
  const [openTaskId, setOpenTaskId] = useState(null);
  const [composing, setComposing] = useState(false);
  const { values, setValue } = useTweaks(TWEAK_DEFAULTS);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", values.accent);
    document.documentElement.dataset.density = values.density;
  }, [values.accent, values.density]);

  const openTask = tasks.find(t => t.id === openTaskId);

  const openModule = (modId) => {
    setFilterModule(modId);
    setTab("tasks");
  };

  return (
    <>
      <div className="app" data-tab={tab}>
        {tab === "home" && (
          <HomeScreen
            tasks={tasks}
            onOpenModule={openModule}
            onOpenTask={setOpenTaskId}
            onNav={setTab}
            accent={values.accent}
          />
        )}
        {tab === "tasks" && (
          <TasksScreen
            tasks={tasks}
            setTasks={setTasks}
            filterModule={filterModule}
            setFilterModule={setFilterModule}
            onOpenTask={setOpenTaskId}
            onOpenCompose={() => setComposing(true)}
          />
        )}
        {tab === "memo" && <MemoScreen memos={memos} setMemos={setMemos} />}
        {tab === "ai" && <AIScreen tasks={tasks} />}

        <BottomNav tab={tab} onNav={setTab} onFab={() => setComposing(true)} />
      </div>

      {openTask && (
        <TaskSheet
          task={openTask}
          onClose={() => setOpenTaskId(null)}
          onUpdate={(t) => { setTasks(tasks.map(x => x.id === t.id ? t : x)); setOpenTaskId(null); }}
          onDelete={(id) => { setTasks(tasks.filter(x => x.id !== id)); setOpenTaskId(null); }}
        />
      )}

      {composing && (
        <ComposeSheet
          onClose={() => setComposing(false)}
          onAdd={(t) => { setTasks([t, ...tasks]); setComposing(false); setTab("tasks"); }}
        />
      )}

      <TweaksPanel title="Tweaks">
        <TweakSection title="外觀">
          <TweakColor label="主色" value={values.accent} onChange={v => setValue("accent", v)} />
          <TweakRadio label="密度" value={values.density} onChange={v => setValue("density", v)}
            options={[{value:"cozy", label:"緊湊"},{value:"comfy", label:"舒適"},{value:"roomy", label:"寬鬆"}]}/>
        </TweakSection>
        <TweakSection title="內容">
          <TweakToggle label="顯示 Purpose Hero" value={values.showHero} onChange={v => setValue("showHero", v)} />
          <TweakRadio label="Hero 模式" value={values.heroMode} onChange={v => setValue("heroMode", v)}
            options={[{value:"purpose", label:"使命宣言"},{value:"compact", label:"精簡"}]}/>
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
