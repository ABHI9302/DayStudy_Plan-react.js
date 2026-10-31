import { getStats, getTodayDay } from "../Data/Syllabus";

function Dashboard({ plan, today }) {
  const { total, done, percent } = getStats(plan);
  const todayInfo = getTodayDay(plan, today);

  return (
    <div className="dashboard">
      <div className="welcome">
        <h1>Welcome to CodeTrack 👋</h1>
        <p>Plan your learning journey and achieve your goals.</p>
      </div>

      <div className="stats">
        <div className="stat-card">
          <h3>{total}</h3>
          <p>Total Topics</p>
        </div>
        <div className="stat-card">
          <h3>{done}</h3>
          <p>Completed Tasks</p>
        </div>
        <div className="stat-card">
          <h3>{percent}%</h3>
          <p>Overall Progress</p>
        </div>
        <div className="stat-card">
          <h3>{plan ? plan.totalDays : 0}</h3>
          <p>Plan Days</p>
        </div>
      </div>

      {todayInfo && todayInfo.status === "active" && (
        <div className="content-card">
          <h2>Today — Day {todayInfo.day.day}</h2>
          <p>
            {todayInfo.day.tasks.filter((t) => !t.done).length} topic(s) left
            for today. Open “Daily Tasks” to tick them off.
          </p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
