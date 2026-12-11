import type { WeekVI } from "./types.js";

// Vietnamese overlay for weekly checkpoints, keyed by week number (1..26).
// Filled in batches; untranslated weeks fall back to English.
export const viWeeks: Record<number, WeekVI> = {};
