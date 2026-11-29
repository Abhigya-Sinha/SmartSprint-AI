# SmartSprint AI – Intelligent Backlog Prioritization & Planner

A full-stack sprint planning and backlog prioritization web application built with **React.js**, **Node.js**, **Express.js**, and **REST/JSON** APIs. It ranks backlog items by priority and complexity, supports rapid query filtering with `AbortController` request cancellation, and integrates an LLM REST endpoint with a fallback scoring engine.

## Features

- **LLM-Assisted Backlog Ranking:** Sends sprint backlog items to a Node.js/Express REST endpoint (`/api/prioritize`) that queries an LLM API (or uses deterministic complexity/priority scoring when no API key is configured).
- **Rapid Query & Filter Updates with `AbortController`:** Automatically cancels in-flight HTTP requests in the React frontend when queries or filter parameters change rapidly.
- **Responsive Sprint View:** Clean, mobile-friendly UI built with semantic HTML5, CSS3 Grid/Flexbox, and accessible status/error banners.

## Quick Start

### 1. Backend Setup (`server/`)

```bash
cd server
npm install
cp .env.example .env
npm run dev
