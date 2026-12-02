# Expense Tracker — an AWS learning project

A small full-stack app built to learn how to deploy to AWS, one service at a time.

| Part | Tech | Folder |
|---|---|---|
| Frontend | React + Vite | `frontend/` |
| Backend API | Node.js + Express | `backend/` |
| Database | PostgreSQL | started by `docker-compose.yml` locally, RDS on AWS |

Features: add an expense, list expenses, delete one, and see this month's total.

## How the pieces talk

```
Browser ──> React app (static files) ──HTTP/JSON──> Express API ──SQL──> PostgreSQL
            S3 + CloudFront on AWS                  EC2 / ECS on AWS     RDS on AWS
```

The frontend is just files (HTML, JS, CSS) after `npm run build`, so it needs no
server, only storage. The API is a running process, so it needs a machine. The
database stores the data. Each lives in a different AWS service.

## Run it on your laptop

You need Node.js 20+ and Docker Desktop.

**1. Start the database and API**

```bash
docker compose up --build
```

Check it: open http://localhost:4000/health — you should see `{"status":"ok","database":"ok"}`.

*(Without Docker: install Postgres yourself, copy `backend/.env.example` to
`backend/.env`, set `DATABASE_URL`, then `cd backend && npm install && npm run dev`.)*

**2. Start the frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5180.

## API

| Method | Path | What it does |
|---|---|---|
| GET | `/health` | Is the API up and can it reach the database? |
| GET | `/api/expenses` | List all expenses, newest first |
| GET | `/api/expenses/summary` | This month's total and count |
| POST | `/api/expenses` | Add one: `{ "title", "amount", "category", "spentOn" }` |
| DELETE | `/api/expenses/:id` | Delete one |

## Configuration (environment variables)

Nothing environment-specific is written in the code. The same code runs locally
and on AWS; only these values change.

| Variable | Where | Example |
|---|---|---|
| `DATABASE_URL` | backend | `postgres://user:pass@host:5432/expenses` |
| `DB_SSL` | backend | `true` on RDS |
| `CORS_ORIGIN` | backend | your CloudFront URL on AWS |
| `PORT` | backend | `4000` |
| `VITE_API_URL` | frontend, at build time | your API's public address |

## Deployment roadmap

Do these in order. Tick each one off as you finish it.

- [ ] **Stage 1 – Frontend on S3 + CloudFront.** `npm run build`, upload `frontend/dist/` to an S3 bucket, put CloudFront in front.
- [ ] **Stage 2 – Backend on EC2 by hand.** Launch a small instance, SSH in, install Node, run the API with `pm2`, put Nginx in front. Learn security groups.
- [ ] **Stage 3 – Database on RDS.** Create a small Postgres, point `DATABASE_URL` at it, set `DB_SSL=true`. Keep RDS in a private subnet.
- [ ] **Stage 4 – Domain + HTTPS.** Route 53 for DNS, a free certificate from ACM.
- [ ] **Stage 5 – Containers.** Build `backend/Dockerfile`, push to ECR, run on ECS Fargate or App Runner.
- [ ] **Stage 6 – CI/CD.** GitHub Actions builds and deploys on every push to `main`.

## Ideas to add yourself

Writing some of this yourself makes it much easier to explain in an interview.

- Edit an existing expense (`PUT /api/expenses/:id`)
- Filter by category or month
- A chart of spending by category
- User sign-up and login (later: Amazon Cognito)
- Upload a receipt photo to S3
