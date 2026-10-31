
const ITEMS = [
  { id: "dashboard", label: "🏠 Dashboard" },
  { id: "plan", label: "📅 My Study Plan" },
  { id: "tasks", label: "📝 Daily Tasks" },
  { id: "progress", label: "📊 Progress" },
  { id: "settings", label: "⚙️ Settings" },
];

function Sidebar({ view, onChange }) {
  return (
    <aside className="sidebar">
      <h3>MENU</h3>
      <ul>
        {ITEMS.map((item) => (
          <li
            key={item.id}
            className={view === item.id ? "active" : ""}
            onClick={() => onChange(item.id)}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default Sidebar;
