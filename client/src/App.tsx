import React, { useEffect, useState, useCallback } from "react";

type Track = "ai-app" | "ai-agent" | "shopify-ai";
const trackClass: Record<Track, string> = { "ai-app": "app", "ai-agent": "agent", "shopify-ai": "shopify" };
const trackLabel: Record<Track, string> = { "ai-app": "AI App", "ai-agent": "AI Agent", "shopify-ai": "Shopify+AI" };

interface DaySummary { day: number; phase: number; week: number; topic: string; summary: string; difficulty: string; isRevisionDay: boolean; tracks: Track[]; status: string; }
interface Overview { phases: { id: number; number: number; title: string; description: string; startDay: number; endDay: number }[]; progress: Record<string, number>; days: DaySummary[]; }

async function get<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export function App() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [view, setView] = useState<{ kind: "day" | "week" | "assessment"; id: number }>({ kind: "day", id: 1 });

  const load = useCallback(() => get<Overview>("/api/overview").then(setOverview).catch(console.error), []);
  useEffect(() => { load(); }, [load]);

  if (!overview) return <div className="empty">Loading curriculum…</div>;

  const done = overview.progress.completed ?? 0;
  const inProg = overview.progress.in_progress ?? 0;
  const pct = Math.round((done / overview.progress.total) * 100);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <h1>AI Engineering — 180 Days</h1>
          <p>AI Apps · AI Agents · Shopify + AI</p>
          <div className="progress"><span style={{ width: `${pct}%` }} /></div>
          <div className="progress-label">{done} completed · {inProg} in progress · {overview.progress.total} total ({pct}%)</div>
        </div>
        {overview.phases.map((p) => (
          <div className="phase-group" key={p.number}>
            <div className="phase-head">Phase {p.number} · Days {p.startDay}–{p.endDay} · {p.title}</div>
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
                    <button className="linkbtn" onClick={() => setView({ kind: "week", id: d.week })}>▸ Week {d.week} checkpoint</button>
                    {d.day % 30 === 0 && (
                      <> · <button className="linkbtn" onClick={() => setView({ kind: "assessment", id: d.day })}>★ Day {d.day} assessment</button></>
                    )}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ))}
      </aside>
      <main className="main">
        {view.kind === "day" && <DayView n={view.id} onChanged={load} onNav={(n) => { setSelectedDay(n); setView({ kind: "day", id: n }); }} />}
        {view.kind === "week" && <WeekView w={view.id} />}
        {view.kind === "assessment" && <AssessmentView atDay={view.id} />}
      </main>
    </div>
  );
}

function Pills({ day }: { day: any }) {
  return (
    <div className="meta">
      <span className="pill">Phase {day.phase.number}</span>
      <span className="pill">Week {day.week}</span>
      <span className="pill diff">{day.difficulty}</span>
      <span className="pill">{day.estimatedHours}h</span>
      {day.tracks.map((t: Track) => <span key={t} className={"pill " + trackClass[t]}>{trackLabel[t]}</span>)}
      {day.isRevisionDay && <span className="pill">Revision / Integration</span>}
    </div>
  );
}

function DayView({ n, onChanged, onNav }: { n: number; onChanged: () => void; onNav: (n: number) => void }) {
  const [day, setDay] = useState<any>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const load = useCallback(() => get<any>(`/api/days/${n}`).then((d) => { setDay(d); setChecked(d.status.checked ?? []); }), [n]);
  useEffect(() => { setDay(null); load(); }, [load]);
  if (!day) return <div className="empty">Loading day {n}…</div>;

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
        <div className="tag">DAY {day.day} OF 180</div>
        <h2>{day.topic}</h2>
        <p className="day-sub">{day.summary}</p>
      </div>
      <Pills day={day} />

      {day.prerequisites?.length > 0 && (
        <div className="banner"><strong>Prerequisites:</strong> {day.prerequisites.join("; ")}
          {day.dependsOn?.length > 0 && <> · <em>Builds on: {day.dependsOn.map((x: any) => `Day ${x.day} (${x.topic})`).join(", ")}</em></>}
        </div>
      )}

      <div className="statusbar">
        {["not_started", "in_progress", "completed"].map((s) => (
          <button key={s} className={"btn" + (day.status.status === s ? " active" : "")} onClick={() => setStatus(s)}>
            {s === "not_started" ? "Not started" : s === "in_progress" ? "In progress" : "Completed"}
          </button>
        ))}
      </div>

      <div className="card">
        <h3>1 · Learning Objectives</h3>
        <ul className="clean">{day.objectives.map((o: any) => <li key={o.id}>{o.text}</li>)}</ul>
      </div>

      <div className="card">
        <h3>2 · Suggested 8-Hour Schedule</h3>
        <div className="sched">
          {day.schedule.map((s: any) => (
            <React.Fragment key={s.id}><div className="m">{Math.floor(s.minutes / 60)}h {s.minutes % 60 ? `${s.minutes % 60}m` : ""}</div><div>{s.label}</div></React.Fragment>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>3 · Detailed Theory</h3>
        {day.theory.map((t: any) => (
          <div key={t.id}><div className="theory-kind">{t.kind}</div><h4>{t.heading}</h4><p>{t.body}</p></div>
        ))}
      </div>

      {day.examples.length > 0 && (
        <div className="card">
          <h3>4 · Practical Examples</h3>
          {day.examples.map((e: any) => (
            <div key={e.id}><h4>{e.title}</h4><pre><code>{e.code}</code></pre><p className="tag">{e.explanation}</p></div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>5 · Official Learning Resources</h3>
        {day.resources.map((r: any) => (
          <div key={r.id} className="res-row" style={{ margin: "8px 0" }}>
            <div><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a> <span className="tag">({r.type})</span></div>
            <div className="sec">Read: {r.section}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>6 · Practical Exercises</h3>
        {day.exercises.map((x: any) => (
          <div className="ex" key={x.id}>
            <div className="title">{x.title} <span className="tag">· {x.difficulty}</span></div>
            <p>{x.problem}</p>
            <strong>Requirements</strong>
            <ul className="clean">{x.requirements.map((r: string, i: number) => <li key={i}>{r}</li>)}</ul>
            <p><strong>Expected output:</strong> {x.expectedOutput}</p>
            <details className="reveal"><summary>Hints &amp; completion criteria</summary>
              <div className="answer">
                <strong>Hints</strong>
                <ul className="clean">{x.hints.map((h: string, i: number) => <li key={i}>{h}</li>)}</ul>
                <strong>Completion criteria</strong>
                <ul className="clean">{x.completionCriteria.map((c: string, i: number) => <li key={i}>{c}</li>)}</ul>
              </div>
            </details>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>7 · Knowledge Assessment</h3>
        {day.questions.map((q: any) => (
          <div className="q" key={q.id}>
            <div className="prompt"><span className="tag">[{q.type}]</span> {q.prompt}</div>
            <details className="reveal"><summary>Reveal answer</summary><div className="answer">{q.answerExplanation}</div></details>
          </div>
        ))}
      </div>

      <div className="card deliverable">
        <h3>8 · Daily Deliverable — {day.deliverable.type}</h3>
        <h4>{day.deliverable.title}</h4>
        <p>{day.deliverable.description}</p>
      </div>

      <div className="card">
        <h3>9 · Completion Checklist</h3>
        {day.checklist.map((c: any) => (
          <label className="check-item" key={c.id}>
            <input type="checkbox" checked={checked.includes(c.order)} onChange={() => toggle(c.order)} />
            <span>{c.text}</span>
          </label>
        ))}
      </div>

      <div className="nav">
        <button className="btn" disabled={day.day <= 1} onClick={() => onNav(day.day - 1)}>← Day {day.day - 1}</button>
        <button className="btn" disabled={day.day >= 180} onClick={() => onNav(day.day + 1)}>Day {day.day + 1} →</button>
      </div>
    </div>
  );
}

function WeekView({ w }: { w: number }) {
  const [c, setC] = useState<any>(null);
  useEffect(() => { setC(null); get<any>(`/api/weeks/${w}`).then(setC).catch(console.error); }, [w]);
  if (!c) return <div className="empty">Loading week {w}…</div>;
  return (
    <div>
      <div className="tag">WEEKLY CHECKPOINT</div>
      <h2>Week {c.week} — {c.title}</h2>
      <div className="card"><h3>Weekly Objectives</h3><ul className="clean">{c.objectives.map((o: string, i: number) => <li key={i}>{o}</li>)}</ul></div>
      <div className="card"><h3>Review of days {c.reviewDays.join(", ")}</h3><p>Revisit each day's deliverable and completion checklist before attempting the integration work.</p></div>
      <div className="card"><h3>Integration Assignment</h3><p>{c.integrationAssignment}</p></div>
      <div className="card deliverable"><h3>Mini-Project / Deliverable</h3><p>{c.miniProject}</p></div>
      <div className="card"><h3>Technical Quiz ({c.quiz.length} questions)</h3>
        {c.quiz.map((q: any, i: number) => (
          <div className="q" key={i}><div className="prompt">{i + 1}. {q.prompt}</div>
            <details className="reveal"><summary>Reveal answer</summary><div className="answer">{q.answer}</div></details>
          </div>
        ))}
      </div>
      <div className="card"><h3>Evaluation Criteria</h3><ul className="clean">{c.evaluationCriteria.map((e: string, i: number) => <li key={i}>{e}</li>)}</ul></div>
      <div className="card"><h3>Common Mistakes to Review</h3><ul className="clean">{c.commonMistakes.map((e: string, i: number) => <li key={i}>{e}</li>)}</ul></div>
      <div className="card"><h3>Preparation for Next Week</h3><p>{c.nextWeekPrep}</p></div>
    </div>
  );
}

function AssessmentView({ atDay }: { atDay: number }) {
  const [a, setA] = useState<any>(null);
  useEffect(() => { setA(null); get<any>(`/api/assessments/${atDay}`).then(setA).catch(console.error); }, [atDay]);
  if (!a) return <div className="empty">Loading assessment…</div>;
  const section = (title: string, items: string[]) => (
    <div className="card"><h3>{title}</h3><ul className="clean">{items.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
  );
  return (
    <div>
      <div className="tag">MONTHLY MILESTONE · DAY {a.atDay}</div>
      <h2>{a.title}</h2>
      <div className="banner">{a.overview}</div>
      {section("Technical Requirements", a.technicalRequirements)}
      {section("Architecture Requirements", a.architectureRequirements)}
      {section("Security Requirements", a.securityRequirements)}
      {section("Testing Requirements", a.testingRequirements)}
      {section("Demo Requirements", a.demoRequirements)}
      <div className="card"><h3>Grading Rubric</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={{ textAlign: "left" }}>Criterion</th><th style={{ width: 70 }}>Weight</th><th style={{ textAlign: "left" }}>Description</th></tr></thead>
          <tbody>{a.gradingRubric.map((r: any, i: number) => (
            <tr key={i}><td>{r.criterion}</td><td>{r.weight}%</td><td>{r.description}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
