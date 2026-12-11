// Merge the Vietnamese overlay onto the serialized English records at request
// time. Everything falls back to English when a translation is absent.

import type { DayVI, WeekVI, AssessmentVI } from "./types.js";
import { viPhases, viBaseCompletion, viScheduleLabel } from "./vi-common.js";
import { viDays } from "./vi-days.js";
import { viWeeks } from "./vi-weeks.js";
import { viAssessments } from "./vi-assessments.js";

export type Lang = "en" | "vi";
export function parseLang(v: unknown): Lang {
  return v === "vi" ? "vi" : "en";
}

function pick<T>(vi: T | undefined | null, en: T): T {
  return vi === undefined || vi === null || (vi as unknown) === "" ? en : vi;
}

// Replace EN array items by VI where present (by index); keep EN otherwise.
function mergeStrArr(en: string[], vi?: string[]): string[] {
  if (!Array.isArray(vi)) return en;
  return en.map((e, i) => pick(vi[i], e));
}

// --- Day ---------------------------------------------------------------------
export function localizeDay(d: any, lang: Lang): any {
  if (lang !== "vi") return d;
  const vi: DayVI | undefined = viDays[d.day];
  const topicVi = pick(vi?.topic, d.topic);

  let k = 0; // counter over non-base checklist items
  const checklist = (d.checklist ?? []).map((item: any) => {
    const base = viBaseCompletion[item.text];
    if (base) return { ...item, text: base };
    const t = vi?.completion?.[k++];
    return { ...item, text: pick(t, item.text) };
  });

  return {
    ...d,
    topic: topicVi,
    summary: pick(vi?.summary, d.summary),
    prerequisites: mergeStrArr(d.prerequisites ?? [], vi?.prerequisites),
    objectives: (d.objectives ?? []).map((o: any, i: number) => ({
      ...o,
      text: pick(vi?.objectives?.[i], o.text),
    })),
    theory: (d.theory ?? []).map((t: any, i: number) => ({
      ...t,
      heading: pick(vi?.theory?.[i]?.heading, t.heading),
      body: pick(vi?.theory?.[i]?.body, t.body),
    })),
    examples: (d.examples ?? []).map((e: any, i: number) => ({
      ...e,
      title: pick(vi?.examples?.[i]?.title, e.title),
      explanation: pick(vi?.examples?.[i]?.explanation, e.explanation),
    })),
    resources: (d.resources ?? []).map((r: any, i: number) => ({
      ...r,
      section: pick(vi?.resources?.[i]?.section, r.section),
    })),
    exercises: (d.exercises ?? []).map((x: any, i: number) => {
      const xv = vi?.exercises?.[i];
      return {
        ...x,
        title: pick(xv?.title, x.title),
        problem: pick(xv?.problem, x.problem),
        expectedOutput: pick(xv?.expectedOutput, x.expectedOutput),
        requirements: mergeStrArr(x.requirements ?? [], xv?.requirements),
        completionCriteria: mergeStrArr(x.completionCriteria ?? [], xv?.completionCriteria),
        hints: mergeStrArr(x.hints ?? [], xv?.hints),
      };
    }),
    questions: (d.questions ?? []).map((q: any, i: number) => ({
      ...q,
      prompt: pick(vi?.questions?.[i]?.prompt, q.prompt),
      answerExplanation: pick(vi?.questions?.[i]?.answer, q.answerExplanation),
    })),
    deliverable: d.deliverable
      ? {
          ...d.deliverable,
          title: pick(vi?.deliverable?.title, d.deliverable.title),
          description: pick(vi?.deliverable?.description, d.deliverable.description),
        }
      : d.deliverable,
    checklist,
    schedule: (d.schedule ?? []).map((s: any) => ({
      ...s,
      label: viScheduleLabel(s.label, s.activity, topicVi),
    })),
  };
}

// Lightweight localization for the overview list (topic + summary only).
export function localizeOverviewDay(d: any, lang: Lang): any {
  if (lang !== "vi") return d;
  const vi = viDays[d.day];
  return { ...d, topic: pick(vi?.topic, d.topic), summary: pick(vi?.summary, d.summary) };
}

export function localizePhase(p: any, lang: Lang): any {
  if (lang !== "vi") return p;
  const vi = viPhases[p.number];
  return { ...p, title: pick(vi?.title, p.title), description: pick(vi?.description, p.description) };
}

// --- Week --------------------------------------------------------------------
export function localizeWeek(c: any, lang: Lang): any {
  if (lang !== "vi") return c;
  const vi: WeekVI | undefined = viWeeks[c.week];
  return {
    ...c,
    title: pick(vi?.title, c.title),
    objectives: mergeStrArr(c.objectives ?? [], vi?.objectives),
    integrationAssignment: pick(vi?.integrationAssignment, c.integrationAssignment),
    quiz: (c.quiz ?? []).map((q: any, i: number) => ({
      prompt: pick(vi?.quiz?.[i]?.prompt, q.prompt),
      answer: pick(vi?.quiz?.[i]?.answer, q.answer),
    })),
    miniProject: pick(vi?.miniProject, c.miniProject),
    evaluationCriteria: mergeStrArr(c.evaluationCriteria ?? [], vi?.evaluationCriteria),
    commonMistakes: mergeStrArr(c.commonMistakes ?? [], vi?.commonMistakes),
    nextWeekPrep: pick(vi?.nextWeekPrep, c.nextWeekPrep),
  };
}

// --- Assessment --------------------------------------------------------------
export function localizeAssessment(a: any, lang: Lang): any {
  if (lang !== "vi") return a;
  const vi: AssessmentVI | undefined = viAssessments[a.atDay];
  return {
    ...a,
    title: pick(vi?.title, a.title),
    overview: pick(vi?.overview, a.overview),
    technicalRequirements: mergeStrArr(a.technicalRequirements ?? [], vi?.technicalRequirements),
    architectureRequirements: mergeStrArr(a.architectureRequirements ?? [], vi?.architectureRequirements),
    securityRequirements: mergeStrArr(a.securityRequirements ?? [], vi?.securityRequirements),
    testingRequirements: mergeStrArr(a.testingRequirements ?? [], vi?.testingRequirements),
    demoRequirements: mergeStrArr(a.demoRequirements ?? [], vi?.demoRequirements),
    gradingRubric: (a.gradingRubric ?? []).map((r: any, i: number) => ({
      ...r,
      criterion: pick(vi?.gradingRubric?.[i]?.criterion, r.criterion),
      description: pick(vi?.gradingRubric?.[i]?.description, r.description),
    })),
  };
}
