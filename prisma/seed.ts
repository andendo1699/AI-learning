import { PrismaClient } from "@prisma/client";
import { buildCurriculum } from "../src/curriculum/index.js";
import { databaseUrl } from "../src/database-url.js";

const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });

async function main() {
  const { phases, days, checkpoints, assessments } = buildCurriculum();

  console.log(`Seeding ${phases.length} phases, ${days.length} days, ${checkpoints.length} weekly checkpoints, ${assessments.length} monthly assessments...`);

  // Clean slate (idempotent reseed). Order respects FKs via cascade, but we
  // delete explicitly for clarity.
  await prisma.$transaction([
    prisma.revisionHistory.deleteMany(),
    prisma.personalNote.deleteMany(),
    prisma.learningStatus.deleteMany(),
    prisma.dependency.deleteMany(),
    prisma.scheduleBlock.deleteMany(),
    prisma.completionCriterion.deleteMany(),
    prisma.deliverable.deleteMany(),
    prisma.question.deleteMany(),
    prisma.exercise.deleteMany(),
    prisma.resource.deleteMany(),
    prisma.codeExample.deleteMany(),
    prisma.theorySection.deleteMany(),
    prisma.learningObjective.deleteMany(),
    prisma.weeklyCheckpoint.deleteMany(),
    prisma.monthlyAssessment.deleteMany(),
    prisma.day.deleteMany(),
    prisma.phase.deleteMany(),
  ]);

  // Phases
  const phaseIdByNumber = new Map<number, number>();
  for (const p of phases) {
    const created = await prisma.phase.create({
      data: {
        number: p.number,
        title: p.title,
        description: p.description,
        startDay: p.startDay,
        endDay: p.endDay,
      },
    });
    phaseIdByNumber.set(p.number, created.id);
  }

  // Days + nested content
  const dayIdByNumber = new Map<number, number>();
  for (const d of days) {
    const created = await prisma.day.create({
      data: {
        dayNumber: d.day,
        phaseId: phaseIdByNumber.get(d.phase)!,
        week: d.week,
        topic: d.topic,
        summary: d.summary,
        careerTracks: JSON.stringify(d.tracks),
        estimatedHours: 8,
        difficulty: d.difficulty,
        prerequisites: JSON.stringify(d.prerequisites),
        isRevisionDay: d.isRevisionDay ?? false,
        objectives: {
          create: d.objectives.map((text, i) => ({ order: i + 1, text, verifiable: true })),
        },
        theory: {
          create: d.theory.map((t, i) => ({ order: i + 1, kind: t.kind, heading: t.heading, body: t.body })),
        },
        examples: {
          create: d.examples.map((e, i) => ({ order: i + 1, title: e.title, language: e.language ?? "typescript", code: e.code, explanation: e.explanation })),
        },
        resources: {
          create: d.resources.map((r, i) => ({ order: i + 1, title: r.title, url: r.url, section: r.section, readingOrder: i + 1, type: r.type ?? "official" })),
        },
        exercises: {
          create: d.exercises.map((x, i) => ({ order: i + 1, title: x.title, problem: x.problem, requirements: JSON.stringify(x.requirements), expectedOutput: x.expectedOutput, difficulty: x.difficulty, completionCriteria: JSON.stringify(x.completionCriteria), hints: JSON.stringify(x.hints) })),
        },
        questions: {
          create: d.questions.map((q, i) => ({ order: i + 1, type: q.type, prompt: q.prompt, answerExplanation: q.answer })),
        },
        deliverable: {
          create: { type: d.deliverable.type, title: d.deliverable.title, description: d.deliverable.description },
        },
        checklist: {
          create: d.completion.map((text, i) => ({ order: i + 1, text })),
        },
        schedule: {
          create: d.schedule.map((s, i) => ({ order: i + 1, minutes: s.minutes, activity: s.activity, label: s.label })),
        },
        status: {
          create: { status: "not_started", checked: "[]" },
        },
      },
    });
    dayIdByNumber.set(d.day, created.id);
  }

  // Dependencies (second pass — needs all day ids)
  for (const d of days) {
    const deps = d.dependsOn ?? [];
    for (const depDay of deps) {
      const dayId = dayIdByNumber.get(d.day);
      const prereqId = dayIdByNumber.get(depDay);
      if (dayId && prereqId) {
        await prisma.dependency.create({ data: { dayId, dependsOnDay: prereqId } });
      }
    }
  }

  // Weekly checkpoints
  for (const c of checkpoints) {
    const phaseNumber = Math.min(6, Math.floor((c.reviewDays[0] - 1) / 30) + 1);
    await prisma.weeklyCheckpoint.create({
      data: {
        weekNumber: c.week,
        phaseId: phaseIdByNumber.get(phaseNumber)!,
        title: c.title,
        objectives: JSON.stringify(c.objectives),
        reviewDays: JSON.stringify(c.reviewDays),
        integrationAssignment: c.integrationAssignment,
        quiz: JSON.stringify(c.quiz),
        miniProject: c.miniProject,
        evaluationCriteria: JSON.stringify(c.evaluationCriteria),
        commonMistakes: JSON.stringify(c.commonMistakes),
        nextWeekPrep: c.nextWeekPrep,
      },
    });
  }

  // Monthly assessments
  for (const a of assessments) {
    const phaseNumber = a.atDay / 30;
    await prisma.monthlyAssessment.create({
      data: {
        atDay: a.atDay,
        phaseId: phaseIdByNumber.get(phaseNumber)!,
        title: a.title,
        overview: a.overview,
        technicalRequirements: JSON.stringify(a.technicalRequirements),
        architectureRequirements: JSON.stringify(a.architectureRequirements),
        securityRequirements: JSON.stringify(a.securityRequirements),
        testingRequirements: JSON.stringify(a.testingRequirements),
        demoRequirements: JSON.stringify(a.demoRequirements),
        gradingRubric: JSON.stringify(a.gradingRubric),
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
