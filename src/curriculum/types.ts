// Authoring types for the 180-day curriculum.
// Phase files author `DaySpec`s; the builder expands them into full records
// (adding the fixed 8-hour schedule, week index, phase linkage, difficulty defaults).

export type Track = "ai-app" | "ai-agent" | "shopify-ai";

export type Difficulty = "beginner" | "intermediate" | "advanced" | "expert";

export type TheoryKind =
  | "concept"
  | "terminology"
  | "internals"
  | "architecture"
  | "applications"
  | "mistakes"
  | "tradeoffs";

export interface TheorySpec {
  kind: TheoryKind;
  heading: string;
  body: string;
}

export interface ExampleSpec {
  title: string;
  language?: string; // default "typescript"
  code: string;
  explanation: string;
}

export interface ResourceSpec {
  title: string;
  url: string; // must be a real, official/reputable URL — never invented
  section: string;
  type?: "official" | "reference" | "tutorial" | "spec";
}

export interface ExerciseSpec {
  title: string;
  problem: string;
  requirements: string[];
  expectedOutput: string;
  difficulty: "easy" | "medium" | "hard" | "stretch";
  completionCriteria: string[];
  hints: string[];
}

export interface QuestionSpec {
  type: "conceptual" | "technical" | "scenario";
  prompt: string;
  answer: string; // stored as answerExplanation, hidden by default in the UI
}

export interface DeliverableSpec {
  type:
    | "code"
    | "api-endpoint"
    | "db-schema"
    | "documentation"
    | "feature"
    | "diagram"
    | "tests"
    | "milestone";
  title: string;
  description: string;
}

export interface DaySpec {
  day: number; // 1..180
  topic: string;
  summary: string;
  tracks: Track[];
  difficulty: Difficulty;
  prerequisites: string[];
  isRevisionDay?: boolean;
  objectives: string[]; // 3..6
  theory: TheorySpec[];
  examples: ExampleSpec[];
  resources: ResourceSpec[]; // >=1
  exercises: ExerciseSpec[]; // 2..4
  questions: QuestionSpec[]; // 3..5
  deliverable: DeliverableSpec;
  completion: string[]; // measurable criteria
  dependsOn?: number[]; // day numbers this lesson depends on
}

export interface WeeklyCheckpointSpec {
  week: number; // 1..26
  title: string;
  objectives: string[];
  reviewDays: number[];
  integrationAssignment: string;
  quiz: { prompt: string; answer: string }[]; // >=15
  miniProject: string;
  evaluationCriteria: string[];
  commonMistakes: string[];
  nextWeekPrep: string;
}

export interface MonthlyAssessmentSpec {
  atDay: 30 | 60 | 90 | 120 | 150 | 180;
  title: string;
  overview: string;
  technicalRequirements: string[];
  architectureRequirements: string[];
  securityRequirements: string[];
  testingRequirements: string[];
  demoRequirements: string[];
  gradingRubric: { criterion: string; weight: number; description: string }[];
}

export interface PhaseSpec {
  number: number;
  title: string;
  description: string;
  startDay: number;
  endDay: number;
}

// The standard 8-hour day structure (minutes). Adapted per-day where needed by
// the builder when a day is implementation-heavy.
export interface ScheduleBlockSpec {
  minutes: number;
  activity: "theory" | "docs" | "guided" | "independent" | "review";
  label: string;
}

export function defaultSchedule(topic: string): ScheduleBlockSpec[] {
  return [
    { minutes: 90, activity: "theory", label: `Theory & concepts: ${topic}` },
    { minutes: 120, activity: "docs", label: "Official documentation and worked examples" },
    { minutes: 120, activity: "guided", label: "Guided coding exercises" },
    { minutes: 90, activity: "independent", label: "Independent implementation (daily deliverable)" },
    { minutes: 60, activity: "review", label: "Review, knowledge assessment and technical English" },
  ];
}

export function implementationHeavySchedule(topic: string): ScheduleBlockSpec[] {
  return [
    { minutes: 60, activity: "theory", label: `Theory & concepts: ${topic}` },
    { minutes: 90, activity: "docs", label: "Official documentation and worked examples" },
    { minutes: 150, activity: "guided", label: "Guided coding exercises" },
    { minutes: 150, activity: "independent", label: "Independent implementation (daily deliverable)" },
    { minutes: 30, activity: "review", label: "Review and knowledge assessment" },
  ];
}
