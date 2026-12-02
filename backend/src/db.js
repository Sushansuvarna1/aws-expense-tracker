// Database connection.
//
// All settings come from environment variables, never from the code. That is
// what lets the same code run on your laptop, on EC2 and on ECS: only the
// environment changes. On AWS, DATABASE_URL will point at your RDS instance.
const { Pool, types } = require("pg");

// Return DATE columns as plain "YYYY-MM-DD" strings. By default pg turns them
// into JavaScript Dates at midnight in the server's timezone, and converting
// that back can shift the day (in India, +5:30, you would see yesterday).
types.setTypeParser(1082, (value) => value);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // RDS accepts encrypted connections. Turn this on with DB_SSL=true on AWS;
  // a local Postgres usually has no SSL, so it stays off by default.
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

// Creates the table on startup if it is missing. Fine for a learning project;
// real projects use migration tools so schema changes are tracked.
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id          SERIAL PRIMARY KEY,
      title       VARCHAR(200)   NOT NULL,
      -- NUMERIC, not FLOAT: floats cannot store money exactly (0.1 + 0.2 != 0.3).
      amount      NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
      category    VARCHAR(50)    NOT NULL DEFAULT 'Other',
      spent_on    DATE           NOT NULL DEFAULT CURRENT_DATE,
      created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
    )
  `);
}

module.exports = { pool, initDb };
