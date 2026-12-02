// All calls to the backend live here, so the API address is set in one place.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

export const api = {
  list: () => request("/api/expenses"),
  summary: () => request("/api/expenses/summary"),
  create: (expense) => request("/api/expenses", { method: "POST", body: JSON.stringify(expense) }),
  remove: (id) => request(`/api/expenses/${id}`, { method: "DELETE" }),
};
