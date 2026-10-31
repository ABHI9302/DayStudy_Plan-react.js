import EmptyState from "./EmptyState";
import { getStats } from "../Data/Syllabus";

function Progress({ plan, today, onCreate }) {
  if (!plan) return <EmptyState title="Learning Progress" onCreate={onCreate} />;

  const { done, total, percent } = getStats(plan);

  const elapsed = plan.days.filter((d) => d.date <= today);
  const expected = elapsed.flatMap((d) => d.tasks).length;
  const expectedPct = total ? Math.round((expected / total) * 100) : 0;
  const status =
    percent >= expectedPct ? "On track ✅" : "Behind schedule ⚠️ — try Rebalance";

  return (
    <div className="content-card">
      <h2>Learning Progress</h2>

      <div className="bar">
        <div className="bar-fill" style={{ width: `${percent}%` }} />
      </div>
      <p>
        <b>{percent}%</b> complete ({done} of {total} topics)
      </p>
      <p className="muted">
        You should be at about {expectedPct}% by today. Status: {status}
      </p>

      <h3 className="sub">Day by day</h3>
      <div className="mini-bars">
        {plan.days.map((d) => {
          const dd = d.tasks.filter((t) => t.done).length;
          const pct = d.tasks.length ? (dd / d.tasks.length) * 100 : 0;
          return (
            <div key={d.day} className="mini-row" title={`Day ${d.day}: ${dd}/${d.tasks.length}`}>
              <span>Day {d.day}</span>
              <div className="bar small">
                <div className="bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="muted">
                {dd}/{d.tasks.length}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Progress;
