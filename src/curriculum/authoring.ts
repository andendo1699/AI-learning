// Small authoring helpers shared by the phase files. They reduce boilerplate
// while keeping every field explicit and day-specific (no generic filler).
import type { DaySpec, Track } from "./types.js";

// Identity function that enforces the DaySpec shape at authoring time.
export function day(spec: DaySpec): DaySpec {
  return spec;
}

// Two universal, still-measurable completion criteria appended after the
// day-specific ones so every day ends with a concrete, checkable bar.
export const baseCompletion = [
  "All code written today compiles/runs with no errors and is committed to the course repo with a descriptive message.",
  "You can explain today's core concept out loud in 2–3 minutes, in English, using the correct technical terminology.",
];

export const T = {
  app: "ai-app" as Track,
  agent: "ai-agent" as Track,
  shopify: "shopify-ai" as Track,
};
