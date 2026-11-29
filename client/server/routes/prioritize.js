const express = require("express");
const router = express.Router();
const { prioritizeBacklogItems } = require("../services/llmPlannerService");

// POST /api/prioritize
router.post("/", async (req, res) => {
  const controller = new AbortController();
  req.on("close", () => controller.abort());

  try {
    const { items, query = "", complexity = "ALL" } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: "Request body must include a non-empty 'items' array.",
      });
    }

    const validItems = items.filter(
      (item) => item && typeof item.title === "string" && item.title.trim().length > 0
    );

    if (validItems.length === 0) {
      return res.status(400).json({
        error: "Each backlog item must have a non-empty 'title'.",
      });
    }

    const result = await prioritizeBacklogItems(validItems, controller.signal);

    const normalizedQuery = String(query).trim().toLowerCase();
    const filteredTasks = result.tasks.filter((task) => {
      const matchesComplexity =
        complexity === "ALL" ||
        String(task.complexity).toUpperCase() === String(complexity).toUpperCase();

      const matchesQuery =
        !normalizedQuery ||
        task.title.toLowerCase().includes(normalizedQuery) ||
        task.category.toLowerCase().includes(normalizedQuery) ||
        task.rationale.toLowerCase().includes(normalizedQuery);

      return matchesComplexity && matchesQuery;
    });

    return res.status(200).json({
      source: result.source,
      totalRanked: result.tasks.length,
      count: filteredTasks.length,
      tasks: filteredTasks,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      return res.status(499).json({ error: "Request cancelled by client." });
    }
    console.error("Prioritization error:", err);
    return res.status(502).json({
      error: err.message || "Failed to prioritize backlog items.",
    });
  }
});

module.exports = router;
