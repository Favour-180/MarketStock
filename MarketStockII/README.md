# MarketStock

A small web app that replaces the exercise book of a market vendor: products, sales, credit book and a daily report.

## Team

| Name | Matricule | Role | GitHub username |
| ---- | --------- | ---- | --------------- |
|      |           |      |                 |

## Requirements

- Node.js 22.13 or newer (LTS recommended). Check with `node -v`.
- Git

## Install and run

```bash
git clone <this-repository-url>
cd marketstock
npm install
cp .env.example .env     # on Windows Command Prompt: copy .env.example .env
npm run seed             # creates demo users and products
npm run dev              # starts http://localhost:3000
```

Demo logins (created by `npm run seed`):

| Role      | Phone     | Password       |
| --------- | --------- | -------------- |
| Owner     | 670000000 | demo-owner     |
| Assistant | 671000000 | demo-assistant |

Node prints an "ExperimentalWarning" about `node:sqlite`. That is expected.

## Scripts

| Command          | What it does                                  |
| ---------------- | --------------------------------------------- |
| `npm run dev`    | Start the server, restart when files change   |
| `npm run seed`   | Create demo users and products                |
| `npm run lint`   | Check the code with ESLint (must be 0 issues) |
| `npm run format` | Format the code with Prettier                 |
| `npm test`       | Run the Jest tests                            |

## Folder structure

```
src/routes/        URL + method -> controller
src/controllers/   request in, response out
src/services/      business rules
src/repositories/  all SQL
src/middleware/    login check, role check
public/            HTML pages and browser JavaScript
tests/             Jest tests
requests/          REST Client .http files
docs/              SRS, design, plan, decisions
schema.sql         database tables
```

## API (so far)

| Method | Path               | Who       | Success | Main errors         |
| ------ | ------------------ | --------- | ------- | ------------------- |
| POST   | /api/auth/login    | anyone    | 200     | 401 wrong password  |
| GET    | /api/products      | logged in | 200     |                     |
| GET    | /api/products/:id  | logged in | 200     | 404                 |
| POST   | /api/products      | owner     | 201     | 400, 403            |
| POST   | /api/sales         | logged in | 201     | 400, 404, 409 stock |
| GET    | /api/customers     | logged in | 200     | credit book (owing) |
| GET    | /api/reports/daily | owner     | 200     | 403                 |

Errors always look like `{ "error": "INSUFFICIENT_STOCK", "message": "Only 3 Sugar (1 kg) in stock" }`.
