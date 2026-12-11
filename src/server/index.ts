import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { databaseUrl } from "../database-url.js";
import {
  parseLang,
  localizeDay,
  localizeOverviewDay,
  localizePhase,
  localizeWeek,
  localizeAssessment,
} from "../curriculum/i18n/merge.js";

const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
const app = express();
app.use(cors());
app.use(express.json());

const J = (s: string) => {
  try { return JSON.parse(s); } catch { return s; }
};

// --- Overview: phases with day summaries + progress ---------------------------
app.get("/api/overview", async (req, res) => {
  const lang = parseLang(req.query.lang);
  const phases = await prisma.phase.findMany({ orderBy: { number: "asc" } });
  const days = await prisma.day.findMany({
    orderBy: { dayNumber: "asc" },
    include: { status: true },
  });
  const statusCounts = days.reduce(
    (acc, d) => {
      const s = d.status?.status ?? "not_started";
      acc[s] = (acc[s] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
  res.json({
    phases: phases.map((p) => localizePhase(p, lang)),
    progress: { total: days.length, ...statusCounts },
    days: days.map((d) =>
      localizeOverviewDay(
        {
          day: d.dayNumber,
          phase: d.phaseId,
          week: d.week,
          topic: d.topic,
          summary: d.summary,
          difficulty: d.difficulty,
          isRevisionDay: d.isRevisionDay,
          tracks: J(d.careerTracks),
          status: d.status?.status ?? "not_started",
        },
        lang
      )
    ),
  });
});

// --- Full day -----------------------------------------------------------------
app.get("/api/days/:n", async (req, res) => {
  const n = Number(req.params.n);
  const lang = parseLang(req.query.lang);
  const day = await prisma.day.findUnique({
    where: { dayNumber: n },
    include: {
      phase: true,
      objectives: { orderBy: { order: "asc" } },
      theory: { orderBy: { order: "asc" } },
      examples: { orderBy: { order: "asc" } },
      resources: { orderBy: { readingOrder: "asc" } },
      exercises: { orderBy: { order: "asc" } },
      questions: { orderBy: { order: "asc" } },
      deliverable: true,
      checklist: { orderBy: { order: "asc" } },
      schedule: { orderBy: { order: "asc" } },
      status: true,
      notes: { orderBy: { createdAt: "desc" } },
      dependsOn: { include: { prerequisite: true } },
    },
  });
  if (!day) return res.status(404).json({ error: `Day ${n} not found` });

  res.json(localizeDay({
    day: day.dayNumber,
    topic: day.topic,
    summary: day.summary,
    phase: { number: day.phase.number, title: day.phase.title },
    week: day.week,
    estimatedHours: day.estimatedHours,
    difficulty: day.difficulty,
    isRevisionDay: day.isRevisionDay,
    tracks: J(day.careerTracks),
    prerequisites: J(day.prerequisites),
    dependsOn: day.dependsOn.map((d) => ({ day: d.prerequisite.dayNumber, topic: d.prerequisite.topic })),
    objectives: day.objectives,
    theory: day.theory,
    examples: day.examples,
    resources: day.resources,
    exercises: day.exercises.map((x) => ({
      ...x,
      requirements: J(x.requirements),
      completionCriteria: J(x.completionCriteria),
      hints: J(x.hints),
    })),
    questions: day.questions, // includes answerExplanation; client gates reveal
    deliverable: day.deliverable,
    checklist: day.checklist,
    schedule: day.schedule,
    status: day.status
      ? { ...day.status, checked: J(day.status.checked) }
      : { status: "not_started", checked: [] },
    notes: day.notes,
  }, lang));
});

// --- Weekly checkpoint ---------------------------------------------------------
app.get("/api/weeks/:w", async (req, res) => {
  const w = Number(req.params.w);
  const lang = parseLang(req.query.lang);
  const c = await prisma.weeklyCheckpoint.findUnique({ where: { weekNumber: w } });
  if (!c) return res.status(404).json({ error: `Week ${w} checkpoint not found` });
  res.json(localizeWeek({
    week: c.weekNumber,
    title: c.title,
    objectives: J(c.objectives),
    reviewDays: J(c.reviewDays),
    integrationAssignment: c.integrationAssignment,
    quiz: J(c.quiz),
    miniProject: c.miniProject,
    evaluationCriteria: J(c.evaluationCriteria),
    commonMistakes: J(c.commonMistakes),
    nextWeekPrep: c.nextWeekPrep,
  }, lang));
});

// --- Monthly assessment --------------------------------------------------------
app.get("/api/assessments/:atDay", async (req, res) => {
  const atDay = Number(req.params.atDay);
  const lang = parseLang(req.query.lang);
  const a = await prisma.monthlyAssessment.findUnique({ where: { atDay } });
  if (!a) return res.status(404).json({ error: `Assessment at day ${atDay} not found` });
  res.json(localizeAssessment({
    atDay: a.atDay,
    title: a.title,
    overview: a.overview,
    technicalRequirements: J(a.technicalRequirements),
    architectureRequirements: J(a.architectureRequirements),
    securityRequirements: J(a.securityRequirements),
    testingRequirements: J(a.testingRequirements),
    demoRequirements: J(a.demoRequirements),
    gradingRubric: J(a.gradingRubric),
  }, lang));
});

// --- Learner state: update status + checklist ---------------------------------
app.patch("/api/days/:n/status", async (req, res) => {
  const n = Number(req.params.n);
  const day = await prisma.day.findUnique({ where: { dayNumber: n }, include: { status: true, checklist: true } });
  if (!day) return res.status(404).json({ error: `Day ${n} not found` });

  const { status, checked } = req.body as { status?: string; checked?: number[] };
  const data: any = {};
  if (status) {
    data.status = status;
    if (status === "in_progress" && !day.status?.startedAt) data.startedAt = new Date();
    if (status === "completed") data.completedAt = new Date();
  }
  if (Array.isArray(checked)) data.checked = JSON.stringify(checked);

  const updated = await prisma.learningStatus.update({ where: { dayId: day.id }, data });
  await prisma.revisionHistory.create({
    data: { dayId: day.id, changeType: "status", detail: `status=${updated.status}, checked=${updated.checked}` },
  });
  res.json({ ...updated, checked: J(updated.checked) });
});

// --- Personal notes ------------------------------------------------------------
app.post("/api/days/:n/notes", async (req, res) => {
  const n = Number(req.params.n);
  const day = await prisma.day.findUnique({ where: { dayNumber: n } });
  if (!day) return res.status(404).json({ error: `Day ${n} not found` });
  const note = await prisma.personalNote.create({ data: { dayId: day.id, body: String(req.body?.body ?? "") } });
  await prisma.revisionHistory.create({ data: { dayId: day.id, changeType: "note", detail: `added note ${note.id}` } });
  res.json(note);
});

// --- Serve the built frontend (single-container production deploy) -------------
// In production `npm run build:client` outputs to ./dist-client. When present,
// serve it on the same origin as the API so one process/port serves everything.
// Unknown non-/api GET routes fall back to index.html for client-side routing.
const clientDir = path.resolve(process.cwd(), "dist-client");
if (fs.existsSync(clientDir)) {
  app.use(express.static(clientDir));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(path.join(clientDir, "index.html"));
    }
    next();
  });
  console.log(`Serving client from ${clientDir}`);
}

const PORT = Number(process.env.PORT ?? 3005);
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
