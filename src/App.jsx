import { useState } from "react";

import Navbar from "./Components/Navbar";
import Sidebar from "./Components/Sidebar";
import Dashboard from "./Components/Dashboard";
import PlannerForm from "./Components/PlannerForm";
import StudyPlan from "./Components/StudyPlan";
import DailyTasks from "./Components/DailyTasks";
import Progress from "./Components/Progress";

import useLocalStorage from "./Data/useLocalStorage";
import { generatePlan, rebalancePlan, toDateKey } from "./Data/Syllabus";

import "./App.css";

function App() {
  const [plan, setPlan] = useLocalStorage("codetrack-plan", null);
  const [view, setView] = useState("dashboard");

  const today = toDateKey(new Date());

  const handleCreatePlan = (topics, options) => {
    setPlan(generatePlan(topics, options));
    setView("plan");
  };

  const handleToggleTask = (taskId) => {
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((d) => ({
        ...d,
        tasks: d.tasks.map((t) =>
          t.id === taskId ? { ...t, done: !t.done } : t
        ),
      })),
    }));
  };

  const handleRebalance = () => setPlan((prev) => rebalancePlan(prev, today));

  const handleReset = () => {
    if (window.confirm("Delete your current plan and start again?")) {
      setPlan(null);
      setView("dashboard");
    }
  };

  const renderView = () => {
    switch (view) {
      case "plan":
        return (
          <StudyPlan
            plan={plan}
            today={today}
            onToggle={handleToggleTask}
            onRebalance={handleRebalance}
            onReset={handleReset}
            onCreate={() => setView("dashboard")}
          />
        );
      case "tasks":
        return (
          <DailyTasks
            plan={plan}
            today={today}
            onToggle={handleToggleTask}
            onCreate={() => setView("dashboard")}
          />
        );
      case "progress":
        return <Progress plan={plan} today={today} onCreate={() => setView("dashboard")} />;
      case "settings":
        return (
          <div className="content-card">
            <h2>Settings</h2>
            <p>Delete your saved plan and start from scratch.</p>
            <button className="btn btn-danger" onClick={handleReset} disabled={!plan}>
              Reset plan
            </button>
          </div>
        );
      default:
        return (
          <>
            <Dashboard plan={plan} today={today} />
            <PlannerForm onCreate={handleCreatePlan} hasPlan={!!plan} />
          </>
        );
    }
  };

  return (
    <div>
      <Navbar />
      <div className="main-layout">
        <Sidebar view={view} onChange={setView} />
        <main className="main-content">{renderView()}</main>
      </div>
    </div>
  );
}

export default App;
