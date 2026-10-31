import EmptyState from "./EmptyState";
import { formatDate, getStats } from "../Data/Syllabus";

function StudyPlan({ plan, today, onToggle, onRebalance, onReset, onCreate }) {
  if (!plan) return <EmptyState title="My Study Plan" onCreate={onCreate} />;

  const { done, total, percent } = getStats(plan);

  // Any past day that still has unfinished tasks?
  const behind = plan.days.some(
    (d) => d.date < today && d.tasks.some((t) => !t.done)
  );

  return (
    <div>
      <div className="plan-header">
        <div>
          <h1>{plan.title}</h1>
          <p className="muted">
            {total} topics · {plan.totalDays} days · {done}/{total} done ({percent}%)
          </p>
        </div>
        <div className="plan-actions">
          <button className="btn btn-secondary" onClick={onRebalance}>
            Rebalance remaining
          </button>
          <button className="btn btn-danger" onClick={onReset}>
            Reset
          </button>
        </div>
      </div>

      {behind && (
        <div className="notice">
          You have unfinished topics from earlier days. Click{" "}
          <b>Rebalance remaining</b> to spread them over the days you have left.
        </div>
      )}

      <div className="day-list">
        {plan.days.map((d) => {
          const complete = d.tasks.length > 0 && d.tasks.every((t) => t.done);
          const isToday = d.date === today;
          const missed = d.date < today && !complete;
          return (
            <div
              key={d.day}
              className={`day-card ${isToday ? "today" : ""} ${complete ? "complete" : ""} ${missed ? "missed" : ""}`}
            >
              <div className="day-title">
                <span>
                  Day {d.day} · {formatDate(d.date)}
                </span>
                {isToday && <span className="tag tag-blue">Today</span>}
                {complete && <span className="tag tag-green">Done</span>}
                {missed && <span className="tag tag-red">Missed</span>}
                {d.type === "revision" && <span className="tag">Revision</span>}
              </div>
              <ul>
                {d.tasks.map((t) => (
                  <li key={t.id}>
                    <label className={t.done ? "done" : ""}>
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() => onToggle(t.id)}
                      />
                      {t.topic}
                    </label>
                  </li>
                ))}
                {d.tasks.length === 0 && <li className="muted">Free day</li>}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default StudyPlan;
