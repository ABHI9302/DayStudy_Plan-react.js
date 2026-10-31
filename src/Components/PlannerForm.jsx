import { useMemo, useState } from "react";
import { parseSyllabus, SAMPLE_SYLLABUS, toDateKey } from "../Data/Syllabus";

function PlannerForm({ onCreate, hasPlan }) {
  const [title, setTitle] = useState("");
  const [syllabus, setSyllabus] = useState("");
  const [days, setDays] = useState(14);
  const [startDate, setStartDate] = useState(toDateKey(new Date()));
  const [revisionDay, setRevisionDay] = useState(true);
  const [error, setError] = useState("");

  const topics = useMemo(() => parseSyllabus(syllabus), [syllabus]);
  const daysNum = Number(days) || 0;
  const perDay = daysNum > 0 ? (topics.length / daysNum).toFixed(1) : "–";

  const handleSubmit = (e) => {
    e.preventDefault();

    if (topics.length === 0) return setError("Please add at least one topic.");
    if (daysNum < 1 || daysNum > 365)
      return setError("Days must be between 1 and 365.");
    if (hasPlan && !window.confirm("This will replace your current plan. Continue?"))
      return;

    setError("");
    onCreate(topics, {
      totalDays: daysNum,
      startDate,
      revisionDay,
      title: title.trim() || "My Study Plan",
    });
  };

  return (
    <form className="planner-form" onSubmit={handleSubmit}>
      <h2>Create Your Study Plan</h2>
      <p className="muted">
        Paste your syllabus (one topic per line) and choose how many days you
        have. We’ll split it into a daily plan.
      </p>

      <label>
        Plan name (optional)
        <input
          type="text"
          placeholder="e.g. Web Development"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>

      <label>
        Syllabus
        <textarea
          placeholder={"HTML basics\nCSS Flexbox\nJavaScript functions\n..."}
          value={syllabus}
          onChange={(e) => setSyllabus(e.target.value)}
        />
      </label>

      <button
        type="button"
        className="btn btn-link"
        onClick={() => setSyllabus(SAMPLE_SYLLABUS)}
      >
        Use a sample syllabus
      </button>

      <div className="form-row">
        <label>
          Number of days
          <input
            type="number"
            min="1"
            max="365"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          />
        </label>
        <label>
          Start date
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
      </div>

      <label className="checkbox">
        <input
          type="checkbox"
          checked={revisionDay}
          onChange={(e) => setRevisionDay(e.target.checked)}
        />
        Keep the last day for revision
      </label>

      <div className="preview">
        <strong>{topics.length}</strong> topics detected · about{" "}
        <strong>{perDay}</strong> per day
      </div>

      {error && <div className="error">{error}</div>}

      <button type="submit" className="btn btn-primary">
        Generate Study Plan
      </button>
    </form>
  );
}

export default PlannerForm;
