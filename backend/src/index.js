require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { pool, initDb } = require("./db");
const expensesRouter = require("./routes/expenses");

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// CORS: the browser blocks calls from one domain (your frontend) to another
// (your API) unless the API allows it. On AWS, set CORS_ORIGIN to your
// CloudFront URL. "*" (allow everyone) is only for local development.
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

// Health check. AWS load balancers and ECS call this to decide whether your
// app is alive. It also checks the database, so "healthy" really means working.
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "ok" });
  } catch (err) {
    res.status(503).json({ status: "error", database: "unreachable" });
  }
});

app.use("/api/expenses", expensesRouter);

// One place for unexpected errors. Log the details on the server, but send the
// user a plain message: stack traces can leak information about your system.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

initDb()
  .then(() => {
    // 0.0.0.0 = accept connections from outside the machine. Needed on EC2
    // and inside Docker; "localhost" would only accept connections from itself.
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`API listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Could not connect to the database:", err.message);
    process.exit(1);
  });
