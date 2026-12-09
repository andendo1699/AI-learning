import type {
  DaySpec,
  PhaseSpec,
  WeeklyCheckpointSpec,
  MonthlyAssessmentSpec,
  ScheduleBlockSpec,
} from "./types.js";
import { defaultSchedule, implementationHeavySchedule } from "./types.js";

import { phase1Days } from "./phase1.js";
import { phase2Days } from "./phase2.js";
import { phase3Days } from "./phase3.js";
import { phase4Days } from "./phase4.js";
import { phase5Days } from "./phase5.js";
import { phase6Days } from "./phase6.js";
import { weeklyCheckpoints } from "./checkpoints.js";
import { monthlyAssessments } from "./assessments.js";

export const phases: PhaseSpec[] = [
  { number: 1, title: "Backend, Auth, Security & LLM Fundamentals", description: "Backend Engineering, Authentication, Security, and LLM Fundamentals. Build the professional foundation every AI system stands on.", startDay: 1, endDay: 30 },
  { number: 2, title: "Function Calling, Tools & the Agent Loop", description: "Function Calling, Tool Execution, and the Agent Loop. Turn a model into something that can act.", startDay: 31, endDay: 60 },
  { number: 3, title: "Embeddings, Vector Databases, RAG & Evaluation", description: "Embeddings, Vector Databases, Retrieval-Augmented Generation, and rigorous Evaluation.", startDay: 61, endDay: 90 },
  { number: 4, title: "Agent Architecture, Memory, MCP & Multi-step Workflows", description: "Agent Architecture, Memory, the Model Context Protocol, and Multi-step Workflows with human approval.", startDay: 91, endDay: 120 },
  { number: 5, title: "Shopify App Development & AI Integration", description: "Shopify App Development, Shopify APIs, and AI Integration on a real commerce platform.", startDay: 121, endDay: 150 },
  { number: 6, title: "Production Engineering, Observability, Deployment & Portfolio", description: "Production Engineering, AI Observability, Deployment, Portfolio, and Interview Preparation.", startDay: 151, endDay: 180 },
];

export function phaseForDay(day: number): number {
  return Math.min(6, Math.floor((day - 1) / 30) + 1);
}

export function weekForDay(day: number): number {
  return Math.floor((day - 1) / 7) + 1; // global week 1..26
}

// Days that are implementation-heavy get the alternate schedule.
function scheduleFor(spec: DaySpec): ScheduleBlockSpec[] {
  const heavy = spec.deliverable.type === "code" || spec.deliverable.type === "feature" || spec.deliverable.type === "api-endpoint" || spec.deliverable.type === "tests";
  return heavy && !spec.isRevisionDay ? implementationHeavySchedule(spec.topic) : defaultSchedule(spec.topic);
}

export interface BuiltDay extends DaySpec {
  phase: number;
  week: number;
  schedule: ScheduleBlockSpec[];
}

export function allDaySpecs(): DaySpec[] {
  return [
    ...phase1Days,
    ...phase2Days,
    ...phase3Days,
    ...phase4Days,
    ...phase5Days,
    ...phase6Days,
  ];
}

export function buildCurriculum(): {
  phases: PhaseSpec[];
  days: BuiltDay[];
  checkpoints: WeeklyCheckpointSpec[];
  assessments: MonthlyAssessmentSpec[];
} {
  const days = allDaySpecs()
    .slice()
    .sort((a, b) => a.day - b.day)
    .map((spec) => ({
      ...spec,
      phase: phaseForDay(spec.day),
      week: weekForDay(spec.day),
      schedule: scheduleFor(spec),
    }));

  return {
    phases,
    days,
    checkpoints: weeklyCheckpoints,
    assessments: monthlyAssessments,
  };
}
