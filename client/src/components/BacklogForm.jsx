import React, { useState } from "react";

export default function BacklogForm({ onAddTask }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onAddTask({
      id: `task-${Date.now()}`,
      title: trimmedTitle,
      description: description.trim(),
    });

    setTitle("");
    setDescription("");
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} aria-label="Add backlog item">
      <div className="form-row">
        <input
          type="text"
          className="input-field"
          placeholder="Task title (e.g., Fix checkout token refresh bug)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Task title"
        />
        <input
          type="text"
          className="input-field"
          placeholder="Optional context or acceptance criteria"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-label="Task description"
        />
        <button type="submit" className="btn-primary">
          Add Item
        </button>
      </div>
    </form>
  );
}
