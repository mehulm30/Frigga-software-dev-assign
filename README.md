# ApplyTrack

**A full-stack MERN app for tracking job and internship applications, from wishlist to offer.**

![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![Tests](https://img.shields.io/badge/API%20tests-29%20passing-brightgreen)

![ApplyTrack dashboard](docs/screenshots/dashboard.png)

---

## Contents

- [The problem](#the-problem)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Testing](#testing)
- [API reference](#api-reference)
- [AI development experience: Code0](#ai-development-experience-code0)
- [Bugs found and fixed](#bugs-found-and-fixed)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)

---

## The problem

During a job hunt you apply to dozens of companies across LinkedIn, company career pages and referral emails. Soon it's hard to remember **where you applied**, **which stage each application is at**, and **when you promised to follow up**. Most people end up with a messy spreadsheet or a pile of bookmarks.

ApplyTrack replaces those with one private dashboard. You can see your whole pipeline at a glance, move applications through each stage, and get a reminder when a follow-up is due.

## Features

**Core workflow**
- **Accounts.** Register and log in with email and password. Passwords are hashed with bcrypt, and sessions use JWTs.
- **Track applications.** Create, edit and delete applications with company, role, location, job URL, status, applied date, follow-up date and notes.
- **Status pipeline.** Each application moves through Wishlist → Applied → Interviewing → Offer / Rejected. You can change the status straight from the table.
- **Applied date set for you.** Moving an application out of Wishlist with no applied date fills in today's date.
- **Dashboard stats.** See counts per status and the number of open applications with a follow-up due in the next 7 days. Click a stat card to filter the list.
- **Follow-up reminders.** Follow-up dates that are due or past get a red badge.
- **Search, filter, sort and paginate.** Search covers company, role and location (debounced and case-insensitive). You can filter by status, sort four ways, and page through results loaded from the server.

**Quality**
- **Private data.** Users can only access their own applications. Asking for another user's application returns 404, so it doesn't even confirm the application exists.
- **Validated on both sides.** The browser checks input for instant feedback, and the API validates it again with Zod. Server errors appear next to the matching form field.
- **Consistent error handling.** Every API error has the same JSON shape and the correct status code (400, 401, 404, 409 or 500).
- **Polished, responsive UI.** Colour-coded status pills, toast notifications, a confirmation dialog before deleting, and skeleton loaders. The table turns into stacked cards on phones. It's all built with plain CSS and inline SVG icons, with no UI library.

## Screenshots

### Log in and sign up
A split layout: product highlights on the left, the form on the right. Passwords have a show/hide toggle, and errors appear next to each field.

| Log in | Sign up |
| ------ | ------- |
| ![Login page](docs/screenshots/login.png) | ![Sign-up page](docs/screenshots/register.png) |

### Dashboard
Stat cards for each status (click one to filter), search and sort, and a table with inline status changes, a follow-up date column and edit/delete actions.

![Dashboard with an application](docs/screenshots/dashboard.png)

### Adding an application
A form grouped into *Position* and *Progress* sections, with hints and validation.

![New application form](docs/screenshots/add-application.png)

### First-time experience
A new account sees an empty state that points to the first action.

![Empty dashboard](docs/screenshots/dashboard-empty.png)

## Tech stack

| Layer      | Technology |
| ---------- | ---------- |
| Frontend   | React 19, React Router 7, Vite 8, plain CSS (custom design tokens) |
| Backend    | Node.js 20+, Express 5 |
| Database   | MongoDB Atlas, Mongoose 9 |
| Auth       | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Validation | Zod 4 |
| Testing    | Node's built-in test runner (`node:test`), Supertest, `mongodb-memory-server` |
| Tooling    | `concurrently` runs both apps with one command |

## Architecture

```
┌──────────────────────────┐  /api/* JSON + Bearer token  ┌────────────────────────────────┐     ┌───────────┐
│  React SPA (Vite)        │ ───────────────────────────▶ │  Express API                   │ ──▶ │  MongoDB  │
│  pages → hooks →         │                              │  routes → middleware →         │     │  (Atlas)  │
│  lib/http.js             │ ◀─────────────────────────── │  controllers → services →      │ ◀── │           │
└──────────────────────────┘   { ...data } | { error }    │  models                        │     └───────────┘
                                                          └────────────────────────────────┘
```

The repository holds two independent apps, `frontend/` and `backend/`. Each has its own `package.json`, dependencies and `.env`, and they communicate only over the REST API. A small root `package.json` runs, tests and builds both.

### Backend: layered architecture

Each layer has a single job:

| Layer | Folder | Responsibility |
| ----- | ------ | -------------- |
| Routes | `routes/` | Map a URL and method to middleware and a controller. `routes/index.js` mounts everything under `/api`. |
| Middleware | `middleware/` | `auth.middleware` verifies the JWT and loads `req.user`. `validate.middleware` parses the body or query with a Zod schema. |
| Validators | `validators/` | Zod schemas describing valid input, one file per feature. |
| Controllers | `controllers/` | HTTP only: read the validated request, call a service, send the response. |
| Services | `services/` | Business logic and database access (ownership checks, the automatic applied date, stats aggregation). They never touch `req`/`res`. |
| Models | `models/` | Mongoose schemas, indexes and JSON serialization. |
| Error middleware | `middleware/error.middleware.js` | Turns any thrown error (Zod, Mongoose, JWT, duplicate key or `AppError`) into `{ error: { message, details? } }` with the right status code. |

Express 5 sends rejected promises from async handlers to the error middleware automatically, so controllers and services need no try/catch boilerplate.

**Example: `PATCH /api/applications/:id`**

`app.js` (`cors`, `express.json`, mounted at `/api`) → `routes/index.js` (`/applications`) → `application.routes.js` → `requireAuth` (JWT → `req.user`) → `validateBody(updateApplicationSchema)` → `application.controller.update` → `application.service.updateApplication(userId, id, changes)`. The service looks the document up by **both** `_id` and `user`, so another user's id gives 404. It then applies the changes, sets `appliedDate` if the application has left Wishlist, and saves. Any error along the way is handled by `errorHandler`.

### Frontend: feature-based structure

Code is grouped by **feature** (`auth`, `applications`) rather than by file type:
- **Feature-agnostic code is shared** from `components/ui`, `hooks`, `lib` and `utils`.
- **Pages only handle layout.** Data fetching and actions live in hooks. `useApplications` handles filters, pagination, fetching, and create/update/delete, including the optimistic status change.
- **One `useForm` hook drives all three forms** (log in, sign up, application). It handles client-side validation, submit state, and showing the API's field errors.
- **`lib/http.js` is the only place that calls `fetch`.** It adds the token, turns every failure into an `ApiError`, and logs the user out on a 401.

### Folder structure

```
.
├── package.json                    Root scripts: run / test / build both apps
├── docs/screenshots/               Images used in this README
├── backend/                        Express + MongoDB REST API
│   ├── .env.example
│   ├── src/
│   │   ├── config/                 env.js (env vars), db.js (Mongo connection)
│   │   ├── constants/              application.constants.js (statuses, sort options)
│   │   ├── controllers/            auth.controller.js, application.controller.js
│   │   ├── middleware/             auth, validate, error middleware
│   │   ├── models/                 user.model.js, application.model.js
│   │   ├── routes/                 index.js, auth.routes.js, application.routes.js
│   │   ├── services/               auth.service.js, application.service.js
│   │   ├── utils/                  AppError, jwt, helpers, toJSON
│   │   ├── validators/             auth.validator.js, application.validator.js
│   │   ├── app.js                  builds the Express app (imported by tests)
│   │   └── server.js               connects to MongoDB and starts listening
│   └── tests/                      API integration tests
└── frontend/                       React (Vite) single-page app
    ├── .env.example
    └── src/
        ├── app/                    App.jsx (routes), routeGuards.jsx
        ├── components/
        │   ├── layout/             Header (logo + user menu)
        │   └── ui/                 Alert, ConfirmDialog, Field, Icon, Logo, Modal, Skeleton, Toast
        ├── features/
        │   ├── auth/               AuthContext, AuthPage, authApi, validateAuth
        │   └── applications/       DashboardPage, applicationsApi, constants, validateApplication
        │       ├── components/     ApplicationForm, ApplicationTable, StatsBar, Toolbar,
        │       │                   Pagination, EmptyState, StatusOptions
        │       └── hooks/          useApplications
        ├── hooks/                  useForm, useDebouncedValue
        ├── lib/                    http.js (fetch wrapper, ApiError, token storage)
        ├── styles/                 index.css (design tokens + components)
        └── utils/                  dates, format
```

## Getting started

### Prerequisites

- **Node.js 20 or newer**
- **A MongoDB database**, either:
  - a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or
  - a local MongoDB server (`mongodb://127.0.0.1:27017/applytrack`)

### 1. Clone and install

```bash
git clone https://github.com/mehulm30/Frigga-software-dev-assign.git
cd Frigga-software-dev-assign
npm run install:all       # installs root, backend and frontend dependencies
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

Edit `backend/.env`:

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `MONGO_URI` | yes | MongoDB connection string. Add a database name, e.g. `...mongodb.net/applytrack?retryWrites=true&w=majority` |
| `JWT_SECRET` | yes | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | no | Token lifetime (default `7d`) |
| `PORT` | no | API port (default `5000`) |
| `CLIENT_ORIGIN` | no | Frontend URL(s) allowed by CORS, comma-separated (default `http://localhost:5173`) |
| `DNS_SERVERS` | no | e.g. `8.8.8.8,1.1.1.1`. Only needed if you see `querySrv ECONNREFUSED` (see [Troubleshooting](#troubleshooting)) |

To generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**If you use Atlas:** create a database user under **Database Access**, and allow your IP under **Network Access**.

### 3. Run

From the project root:

```bash
npm run dev
```

| App | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| API | http://localhost:5000/api/health |

Open http://localhost:5173, create an account, and add your first application.

In development, Vite proxies `/api` to the backend, so the frontend needs no configuration. If you host the API elsewhere, set `VITE_API_URL` in `frontend/.env`.

### Other scripts (run from the root)

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Starts backend and frontend together |
| `npm run dev:backend` / `npm run dev:frontend` | Starts one app |
| `npm test` | Runs the API test suite |
| `npm run build` | Builds the frontend into `frontend/dist` |
| `npm start` | Starts the API in production mode |

## Testing

```bash
npm test
```

There are **29 API integration tests**. They run against a real, temporary in-memory MongoDB (`mongodb-memory-server`), so they need no setup and never touch your data. The first run downloads a MongoDB binary.

| Area | What is verified |
| ---- | ---------------- |
| Auth | Email normalized; password hashed and never returned; duplicate email → 409; field-level validation errors; login success; identical error for an unknown email and a wrong password; `/me` with valid, missing and forged tokens |
| CRUD | Create (checked in the database), defaults, automatic applied date, update, empty update rejected, delete |
| Security | Users see only their own data; another user's id → 404; a `user` field in the body is ignored; `javascript:` URLs rejected; regex characters in search escaped |
| Querying | Status filter, case-insensitive search, sorting, pagination, invalid query parameters → 400 |
| Stats | Per-status counts including zeros; 7-day follow-up window, excluding closed applications |
| Errors | Malformed JSON → 400, unknown route → 404, malformed ObjectId → 400 |

The app was also tested by hand in the browser against MongoDB Atlas (see [Screenshots](#screenshots)), and the full API flow was run end to end through the Vite proxy: register → create → validation error → status update → search → stats → delete.

## API reference

All `/api/applications` routes need an `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET    | `/api/health` | Health check, including database connectivity |
| POST   | `/api/auth/register` | `{ name, email, password }` → `{ user, token }` |
| POST   | `/api/auth/login` | `{ email, password }` → `{ user, token }` |
| GET    | `/api/auth/me` | Current user |
| GET    | `/api/applications` | List. Query: `status`, `search`, `sort` (`updated` \| `created` \| `company` \| `appliedDate`), `page`, `limit` (max 100) |
| POST   | `/api/applications` | Create |
| GET    | `/api/applications/stats` | `{ total, byStatus, upcomingFollowUps }` |
| GET    | `/api/applications/:id` | Get one |
| PATCH  | `/api/applications/:id` | Partial update |
| DELETE | `/api/applications/:id` | Delete (returns 204) |

Every error response has the same shape:

```json
{
  "error": {
    "message": "Validation failed",
    "details": [{ "field": "company", "message": "Company is required" }]
  }
}
```

## AI development experience: Code0

I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) with the OpenRouter provider (free model) and approval mode on, so it could not change code until I approved its plan.

**Setup issue first:** my first session failed because the AI provider was set to GitHub Copilot CLI, which wasn't installed (`copilot --version` returned exit 127), and Code0 offered to install it. Instead I switched the provider to OpenRouter and started a new session, so the old Copilot context was dropped. The free tier allows 50 requests a day, and these three tasks used most of them, because one turn that runs tools uses several requests.

Screenshots of each session:
[setup error](docs/code0/setup-copilot-error.png) ·
[task 1](docs/code0/task1-bug-hunter.png) ·
task 2 ([1](docs/code0/task2-security-1.png), [2](docs/code0/task2-security-2.png), [3](docs/code0/task2-security-3.png), [4](docs/code0/task2-security-4.png)) ·
task 3 ([1](docs/code0/task3-trace-1.png), [2](docs/code0/task3-trace-2.png))

| # | Task | What I asked Code0 | How it helped | What I verified myself | Outcome |
| - | ---- | ------------------ | ------------- | ---------------------- | ------- |
| 1 | Bug hunt: inconsistent `appliedDate` (Bug Hunter agent) | When an application becomes "applied" without a date, `application.service.js` sets `appliedDate` with `new Date()`, but form dates are stored as midnight UTC. Find the inconsistency and fix it using `startOfUtcDay`. | Found both places, in `createApplication` and `updateApplication`, and noticed `startOfUtcDay` was already imported, so the fix was two lines and needed no new import. | Read the diff and `utils/helpers.js`, and ran the 29 backend tests; all pass. Its explanation said `new Date()` gives "local time"; to be precise, it is the current UTC instant, including the time of day. The fix is still correct, because the stored date now has no time part, like dates from the form. | Applied (`backend/src/services/application.service.js`) |
| 2 | Security review (Security Reviewer agent) | Review `backend/src` for authentication and input-validation issues; give the file, the risk and a fix for each. | Returned 8 findings ranked by severity, each with file, line and example code. Two were useful: no rate limiting on login and register (already listed under Known limitations), and no minimum-strength check on `JWT_SECRET`. | Checked each finding against the code. **3 were false positives:** (1) "Critical: password leaked in responses": the field is `select: false`, the model's `toJSON` removes it, a test asserts it, and the stored value is a bcrypt hash, not plain text. (2) "notes XSS": React escapes text and the app never uses `dangerouslySetInnerHTML`. (3) "CORS origins not validated": `cors` matches exact strings, so a malformed entry matches nothing. Two were debatable: forcing character-class password rules goes against NIST SP 800-63B, and bcrypt cost 10 is a common default. | Reviewed, findings triaged; no code changed. Lesson: severity labels need checking, because the top "Critical" finding was wrong. |
| 3 | Request trace (Code-Zero agent) | Trace what happens when the frontend sends `PATCH /api/applications/:id`: list each file and function in `backend/src` it passes through, in order. | Gave a table of the 8 files involved, each with its function and line number, and a one-line summary of the data flow. It was a quick way to check that my layering (route → middleware → controller → service → model) holds up. | Checked each line number against the code. The function line numbers were right, but: (1) it cited the route at `application.routes.js:22`, which is the `/stats` route; PATCH is at line 27. (2) It skipped the entry path, `app.js` (`cors`, `express.json`, mount at `/api`) and `routes/index.js` (mount at `/applications`). (3) Its summary left out `requireAuth`, which runs first through `router.use`. (4) It didn't mention `errorHandler`, which handles validation and 404 errors. | Used as a starting point. I corrected it in the [PATCH walkthrough](#architecture) above. |

## Bugs found and fixed

| Bug | Cause | Fix |
| --- | ----- | --- |
| `javascript:` URLs accepted as job links | Zod's `z.url()` accepts any URL scheme, and `jobUrl` is rendered as a link | Validator allows only `http`/`https`; regression test added |
| Follow-up window off by a day | Dates are stored as midnight UTC, but the stats query used the server's local midnight | Query compares whole UTC days |
| Two API requests per filter change | Resetting the page in a separate `useEffect` triggered a second fetch | Page reset moved into the filter change handler |
| `querySrv ECONNREFUSED` connecting to Atlas on Windows | Node's DNS resolver pointed at `127.0.0.1`, although Windows itself resolved the SRV record | Optional `DNS_SERVERS` env variable, applied with `dns.setServers()` in `config/db.js` |
| `npm test` found no tests on Node 22 | `node --test tests/` treats the folder as a module path | Script uses the glob `"tests/**/*.test.js"` |
| Stat card label cut off ("Follow-ups …") | Label too long for a seven-column grid | Shorter label; full description in a tooltip |

## Known limitations

- **Token storage.** The JWT is kept in `localStorage` for simplicity. An httpOnly cookie would be safer against XSS, and there is no refresh-token flow.
- **No password reset or email verification.**
- **No rate limiting on login and register.** In production I would add `express-rate-limit`.
- **Automatic applied date.** It's stored as the current timestamp rather than midnight UTC, so near midnight it can show the neighbouring day for users far from UTC.
- **Regex search.** Fine for one person's data. A MongoDB text index would scale better.
- **No frontend unit tests.** The UI was tested by hand; backend behaviour is covered by the automated suite.
- **Status list defined twice.** `backend/src/constants/application.constants.js` and `frontend/src/features/applications/constants.js` must be kept in sync.

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| `Missing required environment variables` | Create `backend/.env` from `.env.example` and set `MONGO_URI` and `JWT_SECRET`. |
| `Could not connect to any servers in your MongoDB Atlas cluster`, or `SSL alert number 80` | Your IP isn't allowed in Atlas. Go to **Network Access → Add IP Address**, add your current IP (or `0.0.0.0/0` for development), then restart. Home IPs change often. |
| `querySrv ECONNREFUSED` | Add `DNS_SERVERS=8.8.8.8,1.1.1.1` to `backend/.env`. |
| `bad auth : authentication failed` | Check the database username and password in `MONGO_URI`. Special characters such as `@` must be URL-encoded. |
| "Cannot reach the server" in the app | The backend isn't running, or it stopped on a startup error. Check the `[backend]` lines in the terminal. |
