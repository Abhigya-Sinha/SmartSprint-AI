/**
 * Sends backlog items, search query, and complexity filter to the Express REST API.
 * Accepts an AbortSignal so rapid query updates cancel stale requests.
 */
export async function fetchPrioritizedBacklog({ items, query, complexity }, signal) {
  const response = await fetch("/api/prioritize", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ items, query, complexity }),
    signal,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Prioritization failed (HTTP ${response.status}).`);
  }

  return data;
}
