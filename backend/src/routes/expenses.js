const express = require("express");
const { pool } = require("../db");

const router = express.Router();

// Turns a database row into the JSON shape the frontend expects.
// pg returns NUMERIC as a string on purpose (to keep it exact), so we keep it
// as a string here too and let the frontend only display it.
function toJson(row) {
  return {
    id: row.id,
    title: row.title,
    amount: row.amount,
    category: row.category,
    spentOn: row.spent_on, // already "YYYY-MM-DD", see db.js
  };
}

// GET /api/expenses — newest first
router.get("/", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM expenses ORDER BY spent_on DESC, id DESC"
    );
    res.json(rows.map(toJson));
  } catch (err) {
    next(err);
  }
});

// GET /api/expenses/summary — total for the current month
router.get("/summary", async (req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT COALESCE(SUM(amount), 0)::NUMERIC(12, 2) AS total, COUNT(*)::INT AS count
      FROM expenses
      WHERE date_trunc('month', spent_on) = date_trunc('month', CURRENT_DATE)
    `);
    res.json({ monthTotal: rows[0].total, count: rows[0].count });
  } catch (err) {
    next(err);
  }
});

// POST /api/expenses — body: { title, amount, category?, spentOn? }
router.post("/", async (req, res, next) => {
  try {
    const { title, amount, category, spentOn } = req.body || {};

    // Validate on the server. The frontend checks too, but anyone can call
    // an API directly, so the server must never trust what it receives.
    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "title is required" });
    }
    if (!/^\d+(\.\d{1,2})?$/.test(String(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ error: "amount must be a positive number with up to 2 decimals" });
    }
    if (spentOn && !/^\d{4}-\d{2}-\d{2}$/.test(spentOn)) {
      return res.status(400).json({ error: "spentOn must be YYYY-MM-DD" });
    }

    // $1, $2 ... placeholders: never build SQL by joining strings with user
    // input. That is how SQL injection happens.
    const { rows } = await pool.query(
      `INSERT INTO expenses (title, amount, category, spent_on)
       VALUES ($1, $2, $3, COALESCE($4::DATE, CURRENT_DATE))
       RETURNING *`,
      [title.trim().slice(0, 200), String(amount), (category || "Other").slice(0, 50), spentOn || null]
    );
    res.status(201).json(toJson(rows[0]));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/expenses/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "invalid id" });

    const { rowCount } = await pool.query("DELETE FROM expenses WHERE id = $1", [id]);
    if (rowCount === 0) return res.status(404).json({ error: "not found" });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
