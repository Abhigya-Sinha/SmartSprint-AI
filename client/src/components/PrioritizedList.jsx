import React from "react";

export default function PrioritizedList({ tasks, onRemoveTask }) {
  if (!tasks || tasks.length === 0) {
    return (
      <p className="empty-state">
        No backlog items match your current search or complexity filter.
      </p>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className="task-card">
          <div className="task-card__top">
            <div>
              <h2 className="task-card__title">{task.title}</h2>
              {task.description && (
                <p className="task-card__desc">{task.description}</p>
              )}
            </div>
            <span className="score-pill">Score: {task.priorityScore}/100</span>
          </div>

          <div className="task-card__meta">
            <span className="badge">{task.category}</span>
            <span className="badge badge--secondary">
              Complexity: {task.complexity} ({task.storyPoints} pts)
            </span>
          </div>

          <p className="task-card__rationale">{task.rationale}</p>

          <div className="task-card__actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onRemoveTask(task.id)}
            >
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
