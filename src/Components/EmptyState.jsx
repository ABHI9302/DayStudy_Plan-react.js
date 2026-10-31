
function EmptyState({ title, onCreate }) {
  return (
    <div className="content-card">
      <h2>{title}</h2>
      <p>You don’t have a study plan yet.</p>
      <button className="btn btn-primary" onClick={onCreate}>
        Create a plan
      </button>
    </div>
  );
}

export default EmptyState;
