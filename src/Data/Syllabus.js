// ---------- Syllabus parsing ----------

// Turns pasted text into a clean list of topics.
// Handles bullets (-, *, •), numbering (1. 2) ), extra spaces and duplicates.
export const parseSyllabus = (syllabusText) => {
  const seen = new Set();

  return syllabusText
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^\s*(?:[-*•–]+|\d+\s*[.)\-:])\s*/, "") // bullets / numbering
        .trim()
    )
    .filter((topic) => {
      if (!topic) return false;
      const key = topic.toLowerCase();
      if (seen.has(key)) return false; // remove duplicates
      seen.add(key);
      return true;
    });
};

// ---------- Date helpers ----------

export const toDateKey = (date) => {
  const d = new Date(date);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

const fromDateKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (key, n) => {
  const d = fromDateKey(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
};

export const diffDays = (fromKey, toKey) =>
  Math.round((fromDateKey(toKey) - fromDateKey(fromKey)) / 86400000);

export const formatDate = (key) =>
  fromDateKey(key).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

// ---------- Plan generation ----------

let idCounter = 0;
const makeId = () => `t${Date.now().toString(36)}${idCounter++}`;

// Splits `count` items across `slots` as evenly as possible.
// 7 topics over 3 days -> [3, 2, 2]
const evenSplit = (count, slots) => {
  const base = Math.floor(count / slots);
  const extra = count % slots;
  return Array.from({ length: slots }, (_, i) => base + (i < extra ? 1 : 0));
};

// Builds the day-by-day plan.
//  topics:   string[]
//  options:  { totalDays, startDate (YYYY-MM-DD), revisionDay (bool), title }
export const generatePlan = (topics, options) => {
  const { totalDays, startDate, revisionDay = true, title = "My Study Plan" } =
    options;

  // Keep the last day for revision only if there are enough days.
  const useRevision = revisionDay && totalDays >= 3;
  const studyDays = useRevision ? totalDays - 1 : totalDays;

  // If there are fewer topics than days, don't create empty days.
  const activeDays = Math.min(studyDays, topics.length);
  const counts = evenSplit(topics.length, activeDays);

  const days = [];
  let cursor = 0;

  counts.forEach((count, i) => {
    days.push({
      day: i + 1,
      date: addDays(startDate, i),
      type: "study",
      tasks: topics.slice(cursor, cursor + count).map((topic) => ({
        id: makeId(),
        topic,
        done: false,
      })),
    });
    cursor += count;
  });

  // Spare days (more days than topics) become revision / buffer days.
  while (days.length < totalDays) {
    const i = days.length;
    days.push({
      day: i + 1,
      date: addDays(startDate, i),
      type: "revision",
      tasks: [
        {
          id: makeId(),
          topic:
            i === totalDays - 1
              ? "Final revision & practice"
              : "Revision / catch-up",
          done: false,
        },
      ],
    });
  }

  return { title, startDate, totalDays, topics, createdAt: Date.now(), days };
};

// Re-spreads all NOT-completed study topics over the remaining days
// (from today to the last day). Useful when the user falls behind.
export const rebalancePlan = (plan, todayKey) => {
  const lastDate = plan.days[plan.days.length - 1].date;
  const from = todayKey > plan.startDate ? todayKey : plan.startDate;
  if (from > lastDate) return plan;

  const pending = [];
  plan.days.forEach((d) => {
    if (d.type !== "study") return;
    d.tasks.forEach((t) => {
      if (!t.done) pending.push(t);
    });
  });

  // Days that can still receive work (today or later).
  const open = plan.days.filter((d) => d.date >= from);
  const openStudy = open.filter((d) => d.type === "study");
  const targets = openStudy.length > 0 ? openStudy : open;
  const counts = evenSplit(pending.length, targets.length);

  // Keep completed tasks where they are; remove pending ones, then re-add.
  const pendingIds = new Set(pending.map((t) => t.id));
  const days = plan.days.map((d) => ({
    ...d,
    tasks: d.tasks.filter((t) => !pendingIds.has(t.id)),
  }));

  let cursor = 0;
  targets.forEach((target, i) => {
    const slice = pending.slice(cursor, cursor + counts[i]);
    cursor += counts[i];
    const idx = days.findIndex((d) => d.day === target.day);
    days[idx] = { ...days[idx], tasks: [...days[idx].tasks, ...slice] };
  });

  return { ...plan, days };
};

// ---------- Stats ----------

export const getStats = (plan) => {
  if (!plan) return { total: 0, done: 0, percent: 0 };
  const all = plan.days.flatMap((d) => d.tasks);
  const done = all.filter((t) => t.done).length;
  return {
    total: all.length,
    done,
    percent: all.length ? Math.round((done / all.length) * 100) : 0,
  };
};

// Which day of the plan is "today"? Clamped to the plan's range.
export const getTodayDay = (plan, todayKey) => {
  if (!plan) return null;
  const idx = diffDays(plan.startDate, todayKey);
  if (idx < 0) return { status: "upcoming", day: plan.days[0] };
  if (idx >= plan.days.length)
    return { status: "finished", day: plan.days[plan.days.length - 1] };
  return { status: "active", day: plan.days[idx] };
};

// ---------- Sample syllabus ----------

export const SAMPLE_SYLLABUS = `HTML basics & semantic tags
CSS selectors & box model
Flexbox
CSS Grid
Responsive design
JavaScript variables & data types
Functions & scope
Arrays & objects
DOM manipulation
Events
Fetch API & async/await
React components & props
React state & hooks
React Router
Final project`;
