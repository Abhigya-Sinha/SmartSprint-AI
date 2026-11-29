const COMPLEXITY_KEYWORDS = {
  high: ["auth", "oauth", "migration", "distributed", "security", "payment", "architecture", "sync", "realtime"],
  medium: ["api", "integration", "dashboard", "filter", "search", "validation", "export", "report"],
};

const URGENCY_KEYWORDS = {
  critical: ["blocker", "crash", "bug", "security", "outage", "urgent", "deadline", "hotfix"],
  high: ["login", "checkout", "api", "sprint", "release", "client"],
};

/**
 * Scores and categorizes backlog items heuristically when external LLM credentials
 * are not configured or when the external LLM request times out/fails.
 */
function heuristicPrioritize(items) {
  return items
    .map((item, idx) => {
      const text = `${item.title} ${item.description || ""}`.toLowerCase();

      let complexity = "Low";
      if (COMPLEXITY_KEYWORDS.high.some((kw) => text.includes(kw))) {
        complexity = "High";
      } else if (COMPLEXITY_KEYWORDS.medium.some((kw) => text.includes(kw))) {
        complexity = "Medium";
      }

      let priorityScore = 50;
      if (URGENCY_KEYWORDS.critical.some((kw) => text.includes(kw))) {
        priorityScore += 35;
      } else if (URGENCY_KEYWORDS.high.some((kw) => text.includes(kw))) {
        priorityScore += 20;
      }

      if (complexity === "High") priorityScore += 10;
      else if (complexity === "Medium") priorityScore += 5;

      priorityScore = Math.min(99, priorityScore);

      const category =
        text.includes("bug") || text.includes("fix") || text.includes("crash")
          ? "Bug / Reliability"
          : text.includes("test") || text.includes("doc") || text.includes("refactor")
          ? "Engineering & QA"
          : "Feature Delivery";

      return {
        id: item.id || `task-${idx + 1}`,
        title: item.title.trim(),
        description: (item.description || "").trim(),
        category,
        complexity,
        storyPoints: complexity === "High" ? 8 : complexity === "Medium" ? 5 : 2,
        priorityScore,
        rationale: `Scored ${priorityScore}/100 (${complexity} complexity) based on impact and technical scope.`,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

/**
 * Calls a chat-completions-compatible LLM REST API if configured,
 * falling back cleanly to heuristic scoring.
 */
async function prioritizeBacklogItems(items, signal) {
  const apiUrl = process.env.LLM_API_URL;
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL || "gpt-4o-mini";

  if (!apiUrl || !apiKey) {
    return {
      source: "heuristic-engine",
      tasks: heuristicPrioritize(items),
    };
  }

  const prompt = [
    "You are an agile engineering planner. Return ONLY valid JSON with key 'tasks' (array).",
    "Each task must have: id, title, description, category, complexity ('Low'|'Medium'|'High'), storyPoints (number), priorityScore (0-100), rationale (short string).",
    "Sort tasks descending by priorityScore.",
    `Input backlog: ${JSON.stringify(items)}`,
  ].join("\n");

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [{ role: "user", content: prompt }],
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Upstream LLM API error (HTTP ${response.status}).`);
  }

  const payload = await response.json();
  const rawContent = payload?.choices?.[0]?.message?.content;

  if (!rawContent) {
    return {
      source: "heuristic-fallback",
      tasks: heuristicPrioritize(items),
    };
  }

  const cleanedJson = rawContent.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleanedJson);

  if (!Array.isArray(parsed.tasks)) {
    throw new Error("Malformed LLM JSON response.");
  }

  return {
    source: "llm-rest-api",
    tasks: parsed.tasks.sort((a, b) => b.priorityScore - a.priorityScore),
  };
}

module.exports = { prioritizeBacklogItems };
