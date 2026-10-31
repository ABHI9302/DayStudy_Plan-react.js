import EmptyState from "./EmptyState";
import { formatDate, getTodayDay } from "../Data/Syllabus";

function DailyTasks({ plan, today, onToggle, onCreate }) {
  if (!plan) return <EmptyState title="Today's Tasks" onCreate={onCreate} />;

  const info = getTodayDay(plan, today);
  const { status, day } = info;

  const overdue = plan.days
    .filter((d) => d.date < today && d.date !== day.date)
    .flatMap((d) => d.tasks.filter((t) => !t.done).map((t) => ({ ...t, dayNo: d.day })));

  return (
    <div>
      <div className="content-card">
        <h2>Today's Tasks</h2>

        {status === "upcoming" && (
          <p className="muted">
            Your plan starts on {formatDate(plan.startDate)}. Here is Day 1:
          </p>
        )}
        {status === "finished" && (
          <p className="muted">
            Your plan has ended. Here is the last day — check the Study Plan for
            anything unfinished.
          </p>
        )}
        {status === "active" && (
          <p className="muted">
            Day {day.day} of {plan.totalDays} · {formatDate(day.date)}
          </p>
        )}

        <ul className="task-list">
          {day.tasks.map((t) => (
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
          {day.tasks.length === 0 && <li className="muted">Nothing today 🎉</li>}
        </ul>

        {day.tasks.length > 0 && day.tasks.every((t) => t.done) && (
          <div className="notice success">All done for today. Great work! 🎉</div>
        )}
      </div>

      {overdue.length > 0 && (
        <div className="content-card">
          <h2>Pending from earlier days</h2>
          <ul className="task-list">
            {overdue.map((t) => (
              <li key={t.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => onToggle(t.id)}
                  />
                  {t.topic} <span className="muted">(Day {t.dayNo})</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default DailyTasks;
