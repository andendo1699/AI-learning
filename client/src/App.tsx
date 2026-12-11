import React, { useEffect, useState, useCallback } from "react";

type Lang = "en" | "vi";
type Track = "ai-app" | "ai-agent" | "shopify-ai";
const trackClass: Record<Track, string> = { "ai-app": "app", "ai-agent": "agent", "shopify-ai": "shopify" };
const trackLabel: Record<Track, string> = { "ai-app": "AI App", "ai-agent": "AI Agent", "shopify-ai": "Shopify+AI" };

// --- i18n: UI chrome strings --------------------------------------------------
const STR: Record<Lang, Record<string, string>> = {
  en: {
    subtitle: "AI Apps · AI Agents · Shopify + AI",
    loadingCurriculum: "Loading curriculum…",
    completed: "completed",
    inProgress: "in progress",
    total: "total",
    phase: "Phase",
    days: "Days",
    week: "Week",
    weekCheckpoint: "checkpoint",
    assessment: "assessment",
    dayOf: "DAY {n} OF 180",
    prerequisites: "Prerequisites:",
    buildsOn: "Builds on:",
    notStarted: "Not started",
    statusInProgress: "In progress",
    statusCompleted: "Completed",
    secObjectives: "Learning Objectives",
    secSchedule: "Suggested 8-Hour Schedule",
    secTheory: "Detailed Theory",
    secExamples: "Practical Examples",
    secResources: "Official Learning Resources",
    secExercises: "Practical Exercises",
    secAssessment: "Knowledge Assessment",
    secDeliverable: "Daily Deliverable",
    secChecklist: "Completion Checklist",
    read: "Read:",
    requirements: "Requirements",
    expectedOutput: "Expected output:",
    hintsAndCriteria: "Hints & completion criteria",
    hints: "Hints",
    completionCriteria: "Completion criteria",
    revealAnswer: "Reveal answer",
    revisionDay: "Revision / Integration",
    weeklyCheckpoint: "WEEKLY CHECKPOINT",
    weeklyObjectives: "Weekly Objectives",
    reviewOfDays: "Review of days",
    reviewIntro: "Revisit each day's deliverable and completion checklist before attempting the integration work.",
    integrationAssignment: "Integration Assignment",
    miniProject: "Mini-Project / Deliverable",
    technicalQuiz: "Technical Quiz",
    questions: "questions",
    evaluationCriteria: "Evaluation Criteria",
    commonMistakes: "Common Mistakes to Review",
    nextWeekPrep: "Preparation for Next Week",
    monthlyMilestone: "MONTHLY MILESTONE · DAY {n}",
    technicalRequirements: "Technical Requirements",
    architectureRequirements: "Architecture Requirements",
    securityRequirements: "Security Requirements",
    testingRequirements: "Testing Requirements",
    demoRequirements: "Demo Requirements",
    gradingRubric: "Grading Rubric",
    criterion: "Criterion",
    weight: "Weight",
    description: "Description",
    loadingDay: "Loading day {n}…",
    loadingWeek: "Loading week {n}…",
    loadingAssessment: "Loading assessment…",
    prevDay: "← Day {n}",
    nextDay: "Day {n} →",
  },
  vi: {
    subtitle: "Ứng dụng AI · AI Agent · Shopify + AI",
    loadingCurriculum: "Đang tải chương trình…",
    completed: "hoàn thành",
    inProgress: "đang học",
    total: "tổng",
    phase: "Giai đoạn",
    days: "Ngày",
    week: "Tuần",
    weekCheckpoint: "điểm kiểm tra",
    assessment: "bài đánh giá",
    dayOf: "NGÀY {n} / 180",
    prerequisites: "Yêu cầu trước:",
    buildsOn: "Xây tiếp từ:",
    notStarted: "Chưa bắt đầu",
    statusInProgress: "Đang học",
    statusCompleted: "Hoàn thành",
    secObjectives: "Mục tiêu học tập",
    secSchedule: "Lịch học 8 giờ gợi ý",
    secTheory: "Lý thuyết chi tiết",
    secExamples: "Ví dụ thực hành",
    secResources: "Tài nguyên học tập chính thức",
    secExercises: "Bài tập thực hành",
    secAssessment: "Kiểm tra kiến thức",
    secDeliverable: "Sản phẩm nộp hằng ngày",
    secChecklist: "Danh sách hoàn thành",
    read: "Đọc:",
    requirements: "Yêu cầu",
    expectedOutput: "Kết quả mong đợi:",
    hintsAndCriteria: "Gợi ý & tiêu chí hoàn thành",
    hints: "Gợi ý",
    completionCriteria: "Tiêu chí hoàn thành",
    revealAnswer: "Hiện đáp án",
    revisionDay: "Ôn tập / Tích hợp",
    weeklyCheckpoint: "ĐIỂM KIỂM TRA TUẦN",
    weeklyObjectives: "Mục tiêu tuần",
    reviewOfDays: "Ôn lại các ngày",
    reviewIntro: "Xem lại sản phẩm và danh sách hoàn thành của từng ngày trước khi làm bài tích hợp.",
    integrationAssignment: "Bài tập tích hợp",
    miniProject: "Dự án nhỏ / Sản phẩm",
    technicalQuiz: "Bài trắc nghiệm kỹ thuật",
    questions: "câu hỏi",
    evaluationCriteria: "Tiêu chí đánh giá",
    commonMistakes: "Lỗi thường gặp cần xem lại",
    nextWeekPrep: "Chuẩn bị cho tuần sau",
    monthlyMilestone: "CỘT MỐC THÁNG · NGÀY {n}",
    technicalRequirements: "Yêu cầu kỹ thuật",
    architectureRequirements: "Yêu cầu kiến trúc",
    securityRequirements: "Yêu cầu bảo mật",
    testingRequirements: "Yêu cầu kiểm thử",
    demoRequirements: "Yêu cầu demo",
    gradingRubric: "Thang chấm điểm",
    criterion: "Tiêu chí",
    weight: "Trọng số",
    description: "Mô tả",
    loadingDay: "Đang tải ngày {n}…",
    loadingWeek: "Đang tải tuần {n}…",
    loadingAssessment: "Đang tải bài đánh giá…",
    prevDay: "← Ngày {n}",
    nextDay: "Ngày {n} →",
  },
};

// Enum labels (fixed value sets displayed in the UI)
const DIFFICULTY: Record<Lang, Record<string, string>> = {
  en: { beginner: "beginner", intermediate: "intermediate", advanced: "advanced", expert: "expert" },
  vi: { beginner: "Cơ bản", intermediate: "Trung cấp", advanced: "Nâng cao", expert: "Chuyên gia" },
};
const THEORY_KIND: Record<Lang, Record<string, string>> = {
  en: { concept: "concept", terminology: "terminology", internals: "internals", architecture: "architecture", applications: "applications", mistakes: "mistakes", tradeoffs: "tradeoffs" },
  vi: { concept: "khái niệm", terminology: "thuật ngữ", internals: "bên trong", architecture: "kiến trúc", applications: "ứng dụng", mistakes: "lỗi thường gặp", tradeoffs: "đánh đổi" },
};
const DELIVERABLE_TYPE: Record<Lang, Record<string, string>> = {
  en: { code: "code", "api-endpoint": "api-endpoint", "db-schema": "db-schema", documentation: "documentation", feature: "feature", diagram: "diagram", tests: "tests", milestone: "milestone" },
  vi: { code: "code", "api-endpoint": "API endpoint", "db-schema": "schema DB", documentation: "tài liệu", feature: "tính năng", diagram: "sơ đồ", tests: "kiểm thử", milestone: "cột mốc" },
};
const QUESTION_TYPE: Record<Lang, Record<string, string>> = {
  en: { conceptual: "conceptual", technical: "technical", scenario: "scenario" },
  vi: { conceptual: "khái niệm", technical: "kỹ thuật", scenario: "tình huống" },
};
const EX_DIFFICULTY: Record<Lang, Record<string, string>> = {
  en: { easy: "easy", medium: "medium", hard: "hard", stretch: "stretch" },
  vi: { easy: "dễ", medium: "trung bình", hard: "khó", stretch: "thử thách" },
};

function useLang(): [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("lang") as Lang) || "en");
  const set = (l: Lang) => { localStorage.setItem("lang", l); setLang(l); };
  return [lang, set];
}

async function get<T>(url: string, lang: Lang): Promise<T> {
  const u = url + (url.includes("?") ? "&" : "?") + "lang=" + lang;
  const r = await fetch(u);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

interface DaySummary { day: number; phase: number; week: number; topic: string; summary: string; difficulty: string; isRevisionDay: boolean; tracks: Track[]; status: string; }
interface Overview { phases: { id: number; number: number; title: string; description: string; startDay: number; endDay: number }[]; progress: Record<string, number>; days: DaySummary[]; }

export function App() {
  const [lang, setLang] = useLang();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [, setSelectedDay] = useState<number>(1);
  const [view, setView] = useState<{ kind: "day" | "week" | "assessment"; id: number }>({ kind: "day", id: 1 });
  const t = STR[lang];

  const load = useCallback(() => get<Overview>("/api/overview", lang).then(setOverview).catch(console.error), [lang]);
  useEffect(() => { load(); }, [load]);

  if (!overview) return <div className="empty">{t.loadingCurriculum}</div>;

  const done = overview.progress.completed ?? 0;
  const inProg = overview.progress.in_progress ?? 0;
  const pct = Math.round((done / overview.progress.total) * 100);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-top">
            <h1>AI Engineering — 180 Days</h1>
            <div className="lang-toggle" role="group" aria-label="Language">
              <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
              <button className={lang === "vi" ? "on" : ""} onClick={() => setLang("vi")}>VI</button>
            </div>
          </div>
          <p>{t.subtitle}</p>
          <div className="progress"><span style={{ width: `${pct}%` }} /></div>
          <div className="progress-label">{done} {t.completed} · {inProg} {t.inProgress} · {overview.progress.total} {t.total} ({pct}%)</div>
        </div>
        {overview.phases.map((p) => (
          <div className="phase-group" key={p.number}>
            <div className="phase-head">{t.phase} {p.number} · {t.days} {p.startDay}–{p.endDay} · {p.title}</div>
            {overview.days.filter((d) => d.day >= p.startDay && d.day <= p.endDay).map((d) => (
              <React.Fragment key={d.day}>
                <button
                  className={"day-row" + (view.kind === "day" && view.id === d.day ? " active" : "")}
                  onClick={() => { setSelectedDay(d.day); setView({ kind: "day", id: d.day }); }}
                >
                  <span className={"dot " + d.status} />
                  <span className="day-num">{d.day}</span>
                  <span className="day-topic">{d.isRevisionDay ? "↺ " : ""}{d.topic}</span>
                </button>
                {d.day % 7 === 0 && (
                  <div className="chk">
                    <button className="linkbtn" onClick={() => setView({ kind: "week", id: d.week })}>▸ {t.week} {d.week} {t.weekCheckpoint}</button>
                    {d.day % 30 === 0 && (
                      <> · <button className="linkbtn" onClick={() => setView({ kind: "assessment", id: d.day })}>★ {lang === "vi" ? "Ngày" : "Day"} {d.day} {t.assessment}</button></>
                    )}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ))}
      </aside>
      <main className="main">
        {view.kind === "day" && <DayView n={view.id} lang={lang} onChanged={load} onNav={(n) => { setSelectedDay(n); setView({ kind: "day", id: n }); }} />}
        {view.kind === "week" && <WeekView w={view.id} lang={lang} />}
        {view.kind === "assessment" && <AssessmentView atDay={view.id} lang={lang} />}
      </main>
    </div>
  );
}

function fmt(s: string, n: number | string) { return s.replace("{n}", String(n)); }

function Pills({ day, lang }: { day: any; lang: Lang }) {
  const t = STR[lang];
  return (
    <div className="meta">
      <span className="pill">{t.phase} {day.phase.number}</span>
      <span className="pill">{t.week} {day.week}</span>
      <span className="pill diff">{DIFFICULTY[lang][day.difficulty] ?? day.difficulty}</span>
      <span className="pill">{day.estimatedHours}h</span>
      {day.tracks.map((tr: Track) => <span key={tr} className={"pill " + trackClass[tr]}>{trackLabel[tr]}</span>)}
      {day.isRevisionDay && <span className="pill">{t.revisionDay}</span>}
    </div>
  );
}

function DayView({ n, lang, onChanged, onNav }: { n: number; lang: Lang; onChanged: () => void; onNav: (n: number) => void }) {
  const [day, setDay] = useState<any>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const t = STR[lang];
  const load = useCallback(() => get<any>(`/api/days/${n}`, lang).then((d) => { setDay(d); setChecked(d.status.checked ?? []); }), [n, lang]);
  useEffect(() => { setDay(null); load(); }, [load]);
  if (!day) return <div className="empty">{fmt(t.loadingDay, n)}</div>;

  const setStatus = async (status: string) => {
    await fetch(`/api/days/${n}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    load(); onChanged();
  };
  const toggle = async (order: number) => {
    const next = checked.includes(order) ? checked.filter((x) => x !== order) : [...checked, order];
    setChecked(next);
    await fetch(`/api/days/${n}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ checked: next }) });
    onChanged();
  };

  return (
    <div>
      <div className="day-header">
        <div className="tag">{fmt(t.dayOf, day.day)}</div>
        <h2>{day.topic}</h2>
        <p className="day-sub">{day.summary}</p>
      </div>
      <Pills day={day} lang={lang} />

      {day.prerequisites?.length > 0 && (
        <div className="banner"><strong>{t.prerequisites}</strong> {day.prerequisites.join("; ")}
          {day.dependsOn?.length > 0 && <> · <em>{t.buildsOn} {day.dependsOn.map((x: any) => `${lang === "vi" ? "Ngày" : "Day"} ${x.day} (${x.topic})`).join(", ")}</em></>}
        </div>
      )}

      <div className="statusbar">
        {["not_started", "in_progress", "completed"].map((s) => (
          <button key={s} className={"btn" + (day.status.status === s ? " active" : "")} onClick={() => setStatus(s)}>
            {s === "not_started" ? t.notStarted : s === "in_progress" ? t.statusInProgress : t.statusCompleted}
          </button>
        ))}
      </div>

      <div className="card">
        <h3>1 · {t.secObjectives}</h3>
        <ul className="clean">{day.objectives.map((o: any) => <li key={o.id}>{o.text}</li>)}</ul>
      </div>

      <div className="card">
        <h3>2 · {t.secSchedule}</h3>
        <div className="sched">
          {day.schedule.map((s: any) => (
            <React.Fragment key={s.id}><div className="m">{Math.floor(s.minutes / 60)}h {s.minutes % 60 ? `${s.minutes % 60}m` : ""}</div><div>{s.label}</div></React.Fragment>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>3 · {t.secTheory}</h3>
        {day.theory.map((th: any) => (
          <div key={th.id}><div className="theory-kind">{THEORY_KIND[lang][th.kind] ?? th.kind}</div><h4>{th.heading}</h4><p>{th.body}</p></div>
        ))}
      </div>

      {day.examples.length > 0 && (
        <div className="card">
          <h3>4 · {t.secExamples}</h3>
          {day.examples.map((e: any) => (
            <div key={e.id}><h4>{e.title}</h4><pre><code>{e.code}</code></pre><p className="tag">{e.explanation}</p></div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>5 · {t.secResources}</h3>
        {day.resources.map((r: any) => (
          <div key={r.id} className="res-row" style={{ margin: "8px 0" }}>
            <div><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a> <span className="tag">({r.type})</span></div>
            <div className="sec">{t.read} {r.section}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>6 · {t.secExercises}</h3>
        {day.exercises.map((x: any) => (
          <div className="ex" key={x.id}>
            <div className="title">{x.title} <span className="tag">· {EX_DIFFICULTY[lang][x.difficulty] ?? x.difficulty}</span></div>
            <p>{x.problem}</p>
            <strong>{t.requirements}</strong>
            <ul className="clean">{x.requirements.map((r: string, i: number) => <li key={i}>{r}</li>)}</ul>
            <p><strong>{t.expectedOutput}</strong> {x.expectedOutput}</p>
            <details className="reveal"><summary>{t.hintsAndCriteria}</summary>
              <div className="answer">
                <strong>{t.hints}</strong>
                <ul className="clean">{x.hints.map((h: string, i: number) => <li key={i}>{h}</li>)}</ul>
                <strong>{t.completionCriteria}</strong>
                <ul className="clean">{x.completionCriteria.map((c: string, i: number) => <li key={i}>{c}</li>)}</ul>
              </div>
            </details>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>7 · {t.secAssessment}</h3>
        {day.questions.map((q: any) => (
          <div className="q" key={q.id}>
            <div className="prompt"><span className="tag">[{QUESTION_TYPE[lang][q.type] ?? q.type}]</span> {q.prompt}</div>
            <details className="reveal"><summary>{t.revealAnswer}</summary><div className="answer">{q.answerExplanation}</div></details>
          </div>
        ))}
      </div>

      <div className="card deliverable">
        <h3>8 · {t.secDeliverable} — {DELIVERABLE_TYPE[lang][day.deliverable.type] ?? day.deliverable.type}</h3>
        <h4>{day.deliverable.title}</h4>
        <p>{day.deliverable.description}</p>
      </div>

      <div className="card">
        <h3>9 · {t.secChecklist}</h3>
        {day.checklist.map((c: any) => (
          <label className="check-item" key={c.id}>
            <input type="checkbox" checked={checked.includes(c.order)} onChange={() => toggle(c.order)} />
            <span>{c.text}</span>
          </label>
        ))}
      </div>

      <div className="nav">
        <button className="btn" disabled={day.day <= 1} onClick={() => onNav(day.day - 1)}>{fmt(t.prevDay, day.day - 1)}</button>
        <button className="btn" disabled={day.day >= 180} onClick={() => onNav(day.day + 1)}>{fmt(t.nextDay, day.day + 1)}</button>
      </div>
    </div>
  );
}

function WeekView({ w, lang }: { w: number; lang: Lang }) {
  const [c, setC] = useState<any>(null);
  const t = STR[lang];
  useEffect(() => { setC(null); get<any>(`/api/weeks/${w}`, lang).then(setC).catch(console.error); }, [w, lang]);
  if (!c) return <div className="empty">{fmt(t.loadingWeek, w)}</div>;
  return (
    <div>
      <div className="tag">{t.weeklyCheckpoint}</div>
      <h2>{t.week} {c.week} — {c.title}</h2>
      <div className="card"><h3>{t.weeklyObjectives}</h3><ul className="clean">{c.objectives.map((o: string, i: number) => <li key={i}>{o}</li>)}</ul></div>
      <div className="card"><h3>{t.reviewOfDays} {c.reviewDays.join(", ")}</h3><p>{t.reviewIntro}</p></div>
      <div className="card"><h3>{t.integrationAssignment}</h3><p>{c.integrationAssignment}</p></div>
      <div className="card deliverable"><h3>{t.miniProject}</h3><p>{c.miniProject}</p></div>
      <div className="card"><h3>{t.technicalQuiz} ({c.quiz.length} {t.questions})</h3>
        {c.quiz.map((q: any, i: number) => (
          <div className="q" key={i}><div className="prompt">{i + 1}. {q.prompt}</div>
            <details className="reveal"><summary>{t.revealAnswer}</summary><div className="answer">{q.answer}</div></details>
          </div>
        ))}
      </div>
      <div className="card"><h3>{t.evaluationCriteria}</h3><ul className="clean">{c.evaluationCriteria.map((e: string, i: number) => <li key={i}>{e}</li>)}</ul></div>
      <div className="card"><h3>{t.commonMistakes}</h3><ul className="clean">{c.commonMistakes.map((e: string, i: number) => <li key={i}>{e}</li>)}</ul></div>
      <div className="card"><h3>{t.nextWeekPrep}</h3><p>{c.nextWeekPrep}</p></div>
    </div>
  );
}

function AssessmentView({ atDay, lang }: { atDay: number; lang: Lang }) {
  const [a, setA] = useState<any>(null);
  const t = STR[lang];
  useEffect(() => { setA(null); get<any>(`/api/assessments/${atDay}`, lang).then(setA).catch(console.error); }, [atDay, lang]);
  if (!a) return <div className="empty">{t.loadingAssessment}</div>;
  const section = (title: string, items: string[]) => (
    <div className="card"><h3>{title}</h3><ul className="clean">{items.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
  );
  return (
    <div>
      <div className="tag">{fmt(t.monthlyMilestone, a.atDay)}</div>
      <h2>{a.title}</h2>
      <div className="banner">{a.overview}</div>
      {section(t.technicalRequirements, a.technicalRequirements)}
      {section(t.architectureRequirements, a.architectureRequirements)}
      {section(t.securityRequirements, a.securityRequirements)}
      {section(t.testingRequirements, a.testingRequirements)}
      {section(t.demoRequirements, a.demoRequirements)}
      <div className="card"><h3>{t.gradingRubric}</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={{ textAlign: "left" }}>{t.criterion}</th><th style={{ width: 70 }}>{t.weight}</th><th style={{ textAlign: "left" }}>{t.description}</th></tr></thead>
          <tbody>{a.gradingRubric.map((r: any, i: number) => (
            <tr key={i}><td>{r.criterion}</td><td>{r.weight}%</td><td>{r.description}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
