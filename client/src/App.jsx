import React, { useState, useEffect } from "react";
import BacklogForm from "./components/BacklogForm";
import PrioritizedList from "./components/PrioritizedList";
import { fetchPrioritizedBacklog } from "./services/plannerApi";
import "./styles/sprint.css";

const INITIAL_BACKLOG = [
  {
    id: "t-1",
    title: "Resolve session token refresh crash on mobile login",
    description: "Urgent auth bug affecting active sessions before release.",
  },
  {
    id: "t-2",
    title: "Build sprint burndown filter and search API integration",
    description: "Expose filtered sprint analytics to the dashboard.",
  },
  {
    id: "t-3",
    title: "Design distributed webhook retry queue architecture",
    description: "High-complexity reliability improvement for event delivery.",
  },
  {
    id: "t-4",
    title: "Update README setup steps and API payload examples",
    description: "Documentation cleanup for onboarding contributors.",
  },
];

export default function App() {
  const [backlog, setBacklog] = useState(INITIAL_BACKLOG);
  const [tasks, setTasks] = useState([]);
  const [engineSource, setEngineSource] = useState("");
  const [query, setQuery] = useState("");
  const [complexity, setComplexity] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function runPrioritization() {
      if (backlog.length === 0) {
        setTasks([]);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await fetchPrioritizedBacklog(
          { items: backlog, query, complexity },
          controller.signal
        );
        setTasks(result.tasks || []);
        setEngineSource(result.source || "");
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to prioritize backlog.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    runPrioritization();
    return () => controller.abort();
  }, [backlog, query, complexity]);

  const handleAddTask = (newTask) => {
    setBacklog((prev) => [newTask, ...prev]);
  };

  const handleRemoveTask = (taskId) => {
    setBacklog((prev) => prev.filter((item) => item.id !== taskId));
  };

  return (
    <main className="sprint-app">
      <header className="sprint-header">
        <h1>SmartSprint AI</h1>
        <p>
          Backlog prioritization powered by React, Node.js/Express, and LLM REST APIs.
        </p>
      </header>

      <BacklogForm onAddTask={handleAddTask} />

      <section className="toolbar" aria-label="Filter and search backlog">
        <input
          type="search"
          className="input-field"
          placeholder="Filter rapidly by keyword, category, or rationale..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter backlog"
        />

        <select
          className="select-field"
          value={complexity}
          onChange={(e) => setComplexity(e.target.value)}
          aria-label="Filter by complexity"
        >
          <option value="ALL">All Complexities</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
      </section>

      {engineSource && !error && (
        <p className="engine-meta">
          Scoring Engine: <strong>{engineSource}</strong> &bull; Showing{" "}
          <strong>{tasks.length}</strong> item(s)
        </p>
      )}

      {loading && (
        <div className="banner" role="status">
          Ranking backlog items...
        </div>
      )}

      {!loading && error && (
        <div className="banner banner--error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && (
        <PrioritizedList tasks={tasks} onRemoveTask={handleRemoveTask} />
      )}
    </main>
  );
}
