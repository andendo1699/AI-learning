// Vietnamese translation overlay types.
// The English curriculum lives in the DB (seeded from the phase specs). VI text
// is kept here as an optional overlay, merged onto the serialized English record
// at request time when ?lang=vi. Every field is optional: anything missing falls
// back to English, so partial translations degrade gracefully.

export interface TheoryVI {
  heading?: string;
  body?: string;
}

export interface ExampleVI {
  title?: string;
  explanation?: string; // code is never translated
}

export interface ResourceVI {
  section?: string; // the "what to read" guidance; titles/URLs stay as-is
}

export interface ExerciseVI {
  title?: string;
  problem?: string;
  expectedOutput?: string;
  requirements?: string[];
  completionCriteria?: string[];
  hints?: string[];
}

export interface QuestionVI {
  prompt?: string;
  answer?: string; // maps to answerExplanation
}

export interface DeliverableVI {
  title?: string;
  description?: string;
}

export interface DayVI {
  topic?: string;
  summary?: string;
  prerequisites?: string[];
  objectives?: string[];
  theory?: TheoryVI[];
  examples?: ExampleVI[];
  resources?: ResourceVI[];
  exercises?: ExerciseVI[];
  questions?: QuestionVI[];
  deliverable?: DeliverableVI;
  // Day-specific completion items only, in order. The two shared baseCompletion
  // lines are translated centrally (see vi-common) and mapped by exact text.
  completion?: string[];
}

export interface WeekVI {
  title?: string;
  objectives?: string[];
  integrationAssignment?: string;
  quiz?: { prompt?: string; answer?: string }[];
  miniProject?: string;
  evaluationCriteria?: string[];
  commonMistakes?: string[];
  nextWeekPrep?: string;
}

export interface AssessmentVI {
  title?: string;
  overview?: string;
  technicalRequirements?: string[];
  architectureRequirements?: string[];
  securityRequirements?: string[];
  testingRequirements?: string[];
  demoRequirements?: string[];
  gradingRubric?: { criterion?: string; description?: string }[]; // weight is numeric
}
