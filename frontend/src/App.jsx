import { useEffect, useState } from "react";
import { api } from "./api.js";

const CATEGORIES = ["Food", "Travel", "Bills", "Shopping", "Health", "Other"];

// Amounts arrive as strings like "250.00" (see the backend). We only format
// them for display; adding money up happens in the database, not here.
const formatINR = (value) =>
  Number(value).toLocaleString("en-IN", { style: "currency", currency: "INR" });

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ monthTotal: "0", count: 0 });
  const [form, setForm] = useState({ title: "", amount: "", category: "Food", spentOn: today() });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [list, sum] = await Promise.all([api.list(), api.summary()]);
      setExpenses(list);
      setSummary(sum);
      setError("");
    } catch (err) {
      setError(`Cannot reach the API: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await api.create(form);
      setForm({ ...form, title: "", amount: "" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.remove(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <main className="container">
      <h1>Expense Tracker</h1>

      <section className="card total">
        <span>This month</span>
        <strong>{formatINR(summary.monthTotal)}</strong>
        <small>{summary.count} expense(s)</small>
      </section>

      <form className="card form" onSubmit={handleSubmit}>
        <input placeholder="What did you spend on?" value={form.title} onChange={update("title")} required />
        <input
          placeholder="Amount"
          type="number"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={update("amount")}
          required
        />
        <select value={form.category} onChange={update("category")}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input type="date" value={form.spentOn} onChange={update("spentOn")} required />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      <section className="card">
        {loading ? (
          <p>Loading…</p>
        ) : expenses.length === 0 ? (
          <p className="muted">No expenses yet. Add your first one above.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th className="right">Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((x) => (
                <tr key={x.id}>
                  <td>{x.spentOn}</td>
                  <td>{x.title}</td>
                  <td>{x.category}</td>
                  <td className="right">{formatINR(x.amount)}</td>
                  <td className="right">
                    <button className="link" onClick={() => handleDelete(x.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
