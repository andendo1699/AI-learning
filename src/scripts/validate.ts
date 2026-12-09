// Curriculum validation. Reports missing or incomplete content and exits
// non-zero if anything fails. Run before seeding (npm run validate).
import { buildCurriculum } from "../curriculum/index.js";

const { phases, days, checkpoints, assessments } = buildCurriculum();

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);
const warn = (m: string) => warnings.push(m);

// 1. Exactly 180 unique days
const nums = days.map((d) => d.day);
const uniq = new Set(nums);
if (days.length !== 180) err(`Expected 180 days, found ${days.length}.`);
if (uniq.size !== days.length) err(`Duplicate day numbers detected (${days.length - uniq.size} duplicate(s)).`);
for (let n = 1; n <= 180; n++) if (!uniq.has(n)) err(`Missing day ${n}.`);

// 2. Each phase has exactly 30 days
for (const p of phases) {
  const count = days.filter((d) => d.day >= p.startDay && d.day <= p.endDay).length;
  if (count !== 30) err(`Phase ${p.number} (${p.title}) has ${count} days, expected 30.`);
}

// 3..8 per-day content checks
for (const d of days) {
  const tag = `Day ${d.day} (${d.topic})`;
  if (!d.topic?.trim()) err(`${tag}: empty topic.`);
  if (!d.summary?.trim()) err(`${tag}: missing summary.`);
  if (/placeholder|tbd|coming soon|lorem/i.test(JSON.stringify(d))) err(`${tag}: contains placeholder text.`);

  if (d.objectives.length < 3 || d.objectives.length > 6) err(`${tag}: ${d.objectives.length} objectives (need 3–6).`);
  d.objectives.forEach((o, i) => { if (!o.trim()) err(`${tag}: empty objective #${i + 1}.`); });

  if (d.theory.length < 1) err(`${tag}: no theory sections.`);
  d.theory.forEach((t) => { if (t.body.trim().length < 40) warn(`${tag}: theory section "${t.heading}" is very short.`); });

  if (d.resources.length < 1) err(`${tag}: no learning resource.`);
  d.resources.forEach((r, i) => {
    if (!/^https?:\/\//.test(r.url)) err(`${tag}: resource #${i + 1} has a non-http URL (${r.url}).`);
    if (!r.section?.trim()) warn(`${tag}: resource #${i + 1} has no section hint.`);
  });

  if (d.exercises.length < 2) err(`${tag}: ${d.exercises.length} exercise(s) (need ≥2).`);
  if (d.exercises.length > 4) warn(`${tag}: ${d.exercises.length} exercises (spec suggests 2–4).`);
  d.exercises.forEach((x, i) => {
    if (!x.problem?.trim()) err(`${tag}: exercise #${i + 1} missing problem statement.`);
    if (x.requirements.length < 1) err(`${tag}: exercise #${i + 1} has no requirements.`);
    if (!x.expectedOutput?.trim()) err(`${tag}: exercise #${i + 1} has no expected output.`);
    if (x.completionCriteria.length < 1) err(`${tag}: exercise #${i + 1} has no completion criteria.`);
    if (x.hints.length < 1) warn(`${tag}: exercise #${i + 1} has no hints.`);
  });

  if (d.questions.length < 3 || d.questions.length > 5) err(`${tag}: ${d.questions.length} questions (need 3–5).`);
  d.questions.forEach((q, i) => {
    if (!q.prompt?.trim()) err(`${tag}: question #${i + 1} missing prompt.`);
    if (!q.answer?.trim()) err(`${tag}: question #${i + 1} missing answer explanation.`);
  });

  if (!d.deliverable?.title?.trim()) err(`${tag}: missing daily deliverable.`);
  if (d.completion.length < 1) err(`${tag}: no completion criteria.`);

  const total = d.schedule.reduce((s, b) => s + b.minutes, 0);
  if (total !== 480) err(`${tag}: schedule totals ${total} min, expected 480 (8h).`);

  // Dependencies must point to earlier days
  for (const dep of d.dependsOn ?? []) {
    if (dep >= d.day) err(`${tag}: depends on day ${dep} which is not earlier (illogical ordering).`);
    if (dep < 1) err(`${tag}: depends on invalid day ${dep}.`);
  }
}

// 9. Weekly checkpoints present (26 weeks)
if (checkpoints.length !== 26) err(`Expected 26 weekly checkpoints, found ${checkpoints.length}.`);
const weekSet = new Set(checkpoints.map((c) => c.week));
for (let w = 1; w <= 26; w++) if (!weekSet.has(w)) err(`Missing weekly checkpoint for week ${w}.`);
for (const c of checkpoints) {
  if (c.quiz.length < 15) err(`Week ${c.week} checkpoint: quiz has ${c.quiz.length} questions (need ≥15).`);
  if (!c.integrationAssignment?.trim()) err(`Week ${c.week} checkpoint: missing integration assignment.`);
  if (!c.miniProject?.trim()) err(`Week ${c.week} checkpoint: missing mini-project.`);
  if (c.evaluationCriteria.length < 1) err(`Week ${c.week} checkpoint: no evaluation criteria.`);
}

// 10. Monthly assessments present (6)
if (assessments.length !== 6) err(`Expected 6 monthly assessments, found ${assessments.length}.`);
for (const day of [30, 60, 90, 120, 150, 180]) {
  if (!assessments.find((a) => a.atDay === day)) err(`Missing monthly assessment at day ${day}.`);
}
for (const a of assessments) {
  const need: [string, string[]][] = [
    ["technical", a.technicalRequirements],
    ["architecture", a.architectureRequirements],
    ["security", a.securityRequirements],
    ["testing", a.testingRequirements],
    ["demo", a.demoRequirements],
  ];
  for (const [name, arr] of need) if (arr.length < 1) err(`Day ${a.atDay} assessment: missing ${name} requirements.`);
  if (a.gradingRubric.length < 1) err(`Day ${a.atDay} assessment: missing grading rubric.`);
  const weight = a.gradingRubric.reduce((s, r) => s + r.weight, 0);
  if (Math.abs(weight - 100) > 0.01) warn(`Day ${a.atDay} assessment: rubric weights sum to ${weight} (expected 100).`);
}

// Report
console.log("=".repeat(72));
console.log("CURRICULUM VALIDATION REPORT");
console.log("=".repeat(72));
console.log(`Phases:               ${phases.length}`);
console.log(`Days:                 ${days.length} (unique: ${uniq.size})`);
console.log(`Weekly checkpoints:   ${checkpoints.length}`);
console.log(`Monthly assessments:  ${assessments.length}`);
const totalExercises = days.reduce((s, d) => s + d.exercises.length, 0);
const totalQuestions = days.reduce((s, d) => s + d.questions.length, 0);
const totalResources = days.reduce((s, d) => s + d.resources.length, 0);
console.log(`Total exercises:      ${totalExercises}`);
console.log(`Total questions:      ${totalQuestions}`);
console.log(`Total resources:      ${totalResources}`);
console.log("-".repeat(72));

if (warnings.length) {
  console.log(`\n⚠️  ${warnings.length} warning(s):`);
  for (const w of warnings.slice(0, 50)) console.log("  - " + w);
  if (warnings.length > 50) console.log(`  ... and ${warnings.length - 50} more`);
}

if (errors.length) {
  console.log(`\n❌ ${errors.length} error(s):`);
  for (const e of errors.slice(0, 100)) console.log("  - " + e);
  if (errors.length > 100) console.log(`  ... and ${errors.length - 100} more`);
  console.log("\nVALIDATION FAILED.");
  process.exit(1);
} else {
  console.log("\n✅ VALIDATION PASSED — all 180 days are complete and consistent.");
}
