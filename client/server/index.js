require("dotenv").config();
const express = require("express");
const cors = require("cors");
const prioritizeRouter = require("./routes/prioritize");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "smartsprint-ai-api" });
});

app.use("/api/prioritize", prioritizeRouter);

app.listen(PORT, () => {
  console.log(`SmartSprint AI server listening on http://localhost:${PORT}`);
});
