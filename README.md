# TaskFlow-MERN

TaskFlow is a multi-user task management application built with MongoDB, Express, React, and Node.js. Users can organize their own tasks by due date, priority, and status, and see a live summary of their work.

## Features

- Account registration, login, logout, and protected routes.
- Passwords hashed with bcrypt; one-hour JWT sessions in HttpOnly cookies.
- User-scoped task creation, reading, editing, and deletion.
- Task title, description, optional due date, `Low`/`Medium`/`High` priority, and `Pending`/`In Progress`/`Completed` status.
- Search, status/priority filters, and paginated task lists.
- User-specific dashboard totals for all, pending, in-progress, and completed tasks.
- Responsive interface with loading, empty, validation, and error states.
- API validation, centralized safe errors, security headers, origin/CORS checks, and authentication rate limiting.

## Technologies

Versions taken directly from `package.json` files in this repository.

| Layer | Technology | Version |
| --- | --- | --- |
| Runtime | Node.js | 20 LTS |
| Frontend framework | React | ^19.0.0 |
| Frontend bundler | Vite | ^6.1.0 |
| Backend framework | Express | ^4.21.2 |
| ODM | Mongoose | 9.13.4 |
| Database | MongoDB | local or Atlas |
| Authentication | jsonwebtoken + bcryptjs | ^9.0.2 / ^2.4.3 |
| Input validation | Zod | 4.6.7 |
| HTTP client | Axios | ^1.7.9 |
| Form handling | React Hook Form | ^7.54.2 |
| Routing | React Router DOM | ^7.1.3 |
| Security headers | Helmet | ^8.0.0 |
| Rate limiting | express-rate-limit | ^7.5.0 |
| Test runner | Vitest | 5.1.2 |
| API test client | Supertest | ^7.0.0 |
| In-memory MongoDB | mongodb-memory-server | 12.0.0 |
| Component testing | @testing-library/react | ^16.1.0 |

## Architecture

```text
client/                         React 19 + Vite single-page app
  src/app/                      Route composition and protected workspace
  src/features/auth/            Auth context, login/register forms, route guard
  src/features/tasks/           Task API client, task form and workspace
  src/lib/                      Shared HTTP client and API error helper
server/src/
  config/                       Validated environment and MongoDB connection
  models/                       Mongoose User and Task schemas
  validators/                   Zod request schemas
  routes/                       Versioned Express route registration
  controllers/                  HTTP request/response handlers
  services/                     Authentication, task, and dashboard rules
  middleware/                   Auth, validation, async, and error handling
  app.js                        Testable Express app composition
  server.js                     Database connection and process startup
server/test/                    MongoDB-backed API integration tests
client/src/features/tasks/      React component tests
```

The client sends credentialed requests to the versioned Express API. Express validates request data, authenticates the session cookie, and delegates to services. MongoDB stores users and tasks; all task reads, writes, deletes, and dashboard aggregation are scoped to the authenticated user. The UI is not an authorization boundary.

## Requirements and installation

- Node.js 20 LTS or later and npm.
- MongoDB running locally or a reachable MongoDB instance.

From the repository root:

```bash
npm install
```

Create a local `.env` by copying `.env.example`, then configure the values below. Start MongoDB before launching the server.

```bash
npm run dev
```

The Vite client is available at `http://localhost:5173`; it proxies `/api` requests to the Express API at `http://localhost:5000`. The API health check is `GET /api/v1/health`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test`, or `production`; defaults to `development`. |
| `PORT` | No | Express port; defaults to `5000`. |
| `CLIENT_ORIGIN` | No | Exact allowed client origin; defaults to `http://localhost:5173`. |
| `MONGODB_URI` | Yes | MongoDB connection string for the application. |
| `JWT_SECRET` | Yes | Random signing secret of at least 32 characters. |

Never commit `.env` or real credentials. `.env.example` contains local-only placeholders; `.gitignore` excludes local environment files while allowing the example. In production, set `NODE_ENV=production`, use HTTPS so session cookies are Secure, set `CLIENT_ORIGIN` to the real client origin, and provide a strong private JWT secret.

## API overview

All application endpoints use the `/api/v1` prefix. Authentication uses the `taskflow_session` HttpOnly cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Create an account and start a session. |
| `POST` | `/auth/login` | Verify credentials and start a session. |
| `POST` | `/auth/logout` | Clear the session cookie. |
| `GET` | `/auth/me` | Return the current authenticated user. |
| `GET` | `/tasks` | List owned tasks; supports `search`, `status`, `priority`, `page`, and `limit`. |
| `POST` | `/tasks` | Create a task. |
| `GET` | `/tasks/:id` | Read one owned task. |
| `PATCH` | `/tasks/:id` | Update allowed task fields. |
| `DELETE` | `/tasks/:id` | Delete an owned task. |
| `GET` | `/dashboard/summary` | Return task counts for the current user. |

Validation errors return HTTP 400, unauthenticated requests return 401, and missing or not-owned tasks return the same 404 response.

## Tests and checks

```bash
npm run lint
npm test
npm run build
```

API integration tests use MongoDB Memory Server, so they exercise real MongoDB behavior without modifying a developer database. The test binary may be downloaded the first time the tests run. React component tests cover task rendering, status updates, creation, and empty states.


## Screenshots

The following screenshots demonstrate the main TaskFlow application workflows.

### 1. Login Page

![TaskFlow Login Page](docs/screenshots/login.jpeg)

### 2. Registration Page

![TaskFlow Registration Page](docs/screenshots/register.jpeg)

### 3. Dashboard

![TaskFlow Dashboard](docs/screenshots/dashboard.jpeg)

### 4. Create Task

![TaskFlow Create Task Form](docs/screenshots/create-task.jpeg)

### 5. Task Management

![TaskFlow Task Management](docs/screenshots/task-management.jpeg)

### 6. Search and Filters

![TaskFlow Search and Filters](docs/screenshots/search-filters.jpeg)

### 7. Delete Task

![TaskFlow Delete Task](docs/screenshots/delete.jpeg)

**Note:** Screenshots use sample application data. No real user credentials or session cookies are included.



## AI-assisted development with Code0

This project was built using Code0, an AI-assisted development environment provided as part of the Frigga Cloud Labs Software Developer Intern programme. Code0 acted as a collaborative AI coding partner throughout the project — generating architecture plans, scaffolding boilerplate, writing application code and tests, explaining design decisions, and reviewing code for security and correctness issues. Each increment was reviewed and independently verified before being accepted and marked complete.

A subsequent Kiro-assisted session (separate from Code0) performed a read-only audit of the finished project, identified five improvement areas, and applied targeted fixes. Those fixes are documented in activity 5 below.

### Code0 development activities

Six Code0 development tasks were recorded as approved and complete on this project. They are documented below as five structured activities; the planning and architecture task is captured in Activity 1, and the remaining tasks map to Activities 2 through 5.

---

#### Activity 1 — Architecture and development plan

**Task given to Code0:** Design a production-quality MERN stack task management application with multi-user support, cookie-based authentication, and a test-first approach. Produce an architecture and an incremental development plan before writing any application code.

**How Code0 assisted:** Code0 proposed the monorepo workspace layout (`client/` and `server/` as npm workspaces), the layered server structure (config → models → validators → routes → controllers → services → middleware), the React feature-folder structure, and a four-increment delivery plan progressing from scaffolding through auth, CRUD, and UI.

**Independent verification:** The architecture and plan were reviewed and approved before proceeding to implementation.

**Outcome:** An approved architecture and plan that all subsequent increments followed without structural deviation.

---

#### Activity 2 — Project scaffolding and API health endpoint

**Task given to Code0:** Establish the Vite/React client workspace, the Express/Mongoose server workspace, shared ESLint and Vitest configuration, Zod-validated environment loading, MongoDB connection helper, and a verifiable API health endpoint.

**How Code0 assisted:** Generated the full initial file tree including `server/src/config/env.js` (Zod schema for environment variables), `server/src/config/database.js`, `server/src/app.js` (Express composition), `client/vite.config.js` with `/api` proxy, root `package.json` with `concurrently` dev script, `eslint.config.js`, and `vitest.config.js`. Also created the first integration test asserting `GET /api/v1/health` returns `{ status: "ok" }`.

**Independent verification:** `npm run lint` passed with no errors. The health check test ran and passed. The Express app started and the health endpoint responded correctly.

**Outcome:** A working monorepo with validated environment loading, a running Express API, and a green baseline test.

---

#### Activity 3 — Cookie-based authentication

**Task given to Code0:** Implement full cookie-based authentication — registration, login, logout, and a protected identity endpoint — using HttpOnly JWTs, bcrypt password hashing, Zod request validation, and authentication rate limiting. Add MongoDB-backed integration tests for all auth flows.

**How Code0 assisted:** Generated the User Mongoose model (`passwordHash` field with `select: false`), Zod `registerSchema` and `loginSchema` with a 72-byte bcrypt limit guard, `authService.js` (bcrypt hash/compare, JWT sign with issuer and audience claims), `authController.js` (cookie set/clear logic), `authRoutes.js` (rate limiter, validate middleware, asyncHandler), and `requireAuth.js` middleware. Wrote five integration tests covering: session lifecycle (register → identify → logout → verify 401 → login), input validation and duplicate-account rejection, unauthenticated access, malformed JSON and blocked origins, and the bcrypt byte-length edge case.

**Independent verification:** All five authentication integration tests passed. The `passwordHash` field was confirmed absent from every API response. The `HttpOnly` flag was confirmed present on the session cookie in test output.

**Outcome:** A complete, tested authentication system. `npm test` passed for all auth test cases.

---

#### Activity 4 — Task CRUD, dashboard, and React UI

**Task given to Code0:** Add owner-scoped task CRUD with search, filters, and pagination; a dashboard aggregation endpoint; and a full responsive React interface covering all task workflows, loading states, empty states, and error states. Add API integration tests and React component tests.

**How Code0 assisted:** Generated the Task Mongoose model (user ref, title, description, dueDate, priority, status, compound index), Zod task schemas with `.strict()` to block mass assignment, task service functions (`listTasks` with escaped regex search, `createTask`, `findTask`, `updateTask`, `removeTask`), dashboard aggregation service, all task and dashboard routes/controllers, and the full React implementation (`AuthContext`, `ProtectedRoute`, `AuthPage`, `TaskWorkspace`, `TaskForm`, `taskApi.js`, `lib/api.js`). Added three API integration test suites (task CRUD, cross-user isolation, dashboard scoping) and three React component tests (task display and status update, new task submission, empty state).

**Independent verification:** All 13 tests passed (`npm test`): 3 component tests and 10 API integration tests covering auth, CRUD, cross-user isolation, validation, and dashboard. `npm run lint` passed. `npm run build` completed successfully. Cross-user task isolation was confirmed: a task owned by one user returns 404 to any other authenticated user.

**Outcome:** A fully functional, tested MERN application. Final test run: **13/13 passing**. MongoDB Atlas connection was attempted during local testing but failed due to an IP allowlist restriction; all test coverage instead used MongoDB Memory Server, which exercises real MongoDB query behaviour.

---

#### Activity 5 — Pre-publication audit and targeted improvements

**Task given to Code0 / Kiro:** Perform a read-only audit of the completed project for security, code quality, test configuration, bundle size, and GitHub readiness. Then apply only the specific improvements identified.

**How Code0 / Kiro assisted:** Conducted a full static inspection of every source file. Identified five issues: (1) `authController.js` read `process.env.NODE_ENV` directly instead of using the validated `env` object; (2) the Vitest config relied on a file-level comment to set the jsdom environment for React tests rather than an explicit project config; (3) the production JS bundle was a single 705.96 kB chunk; (4) the README Screenshots section contained only capture instructions; (5) all project files were untracked in git. Applied targeted fixes for each: imported `env` into `authController.js`, replaced the flat Vitest config with two named projects (`server`/node and `client`/jsdom), applied `React.lazy()` and `Suspense` to `TaskWorkspace` to split it into a separate chunk, updated the README, and staged all project files.

**Independent verification:** After fixes — `npm run lint` passed (exit 0, no errors). `npm test` passed (13/13, both project environments running correctly). `npm run build` passed: main chunk reduced from 705.96 kB to 669.35 kB; `TaskWorkspace` extracted to a separate 38.18 kB chunk. `git diff --cached --name-only` confirmed `.env` was not staged. `git diff --cached --check` reported no whitespace errors.

**Outcome:** 46 files staged and ready to commit. No secrets in git history or staging area. All checks green.

## Current scope

Email verification, password reset, refresh-token rotation, sharing/collaboration, notifications, and deployment configuration are not included. Task data requires a running MongoDB instance; the application does not replace persistence with mock data.
