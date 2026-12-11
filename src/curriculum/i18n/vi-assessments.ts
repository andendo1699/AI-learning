import type { AssessmentVI } from "./types.js";

// Vietnamese overlay for monthly assessments, keyed by atDay (30,60,90,120,150,180).
// Filled in batches; untranslated assessments fall back to English.
export const viAssessments: Record<number, AssessmentVI> = {};
