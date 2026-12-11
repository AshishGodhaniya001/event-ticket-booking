# Eventide — Event Ticket Booking System

Eventide is a full-stack event ticket booking application. The repository already contained a
finished, tested Node + TypeScript API in [`backend/`](backend/); this assessment adds a complete
React frontend in [`frontend/`](frontend/) that consumes that API without changing its contract.

Attendees can create an account, sign in, browse upcoming concerts, conferences, sports and theatre
events, search and filter the line-up, book a chosen number of tickets, and manage or cancel their
bookings. Administrators get an additional console for creating, editing and deleting events and for
releasing extra seats.

## Features

- **Authentication** — register and sign in with client-side validation and clear server error
  messages. The JWT is stored in `localStorage` and attached as `Authorization: Bearer <token>` to
  every API request.
- **Event dashboard** — responsive grid of upcoming events with name, venue, category, date/time,
  price and seats left. Sold-out and started events show a badge.
- **Search and filters** — name, venue, category, date range, and min/max price, sent to
  `GET /api/events/search`.
- **Booking modal** — choose between 1 and the number of seats available, see the total update live,
  and confirm. The **Book** button is disabled when an event is sold out or has already started.
- **My bookings** — event, tickets, total price, booked date and status. A **Cancel booking** button
  appears only for confirmed bookings whose event has not started, and always asks for confirmation.
- **Admin console** — admin-only routes and UI for adding, editing and deleting events, plus adding
  seats to an event. Deleting an event that already has bookings is refused with a clear conflict so
  bookings and their event data are never silently lost.
- **App-wide polish** — protected routes, logout, route-aware navigation, loading skeletons, empty
  states, accessible dialogs, toast messages, responsive layouts and focus-visible styling.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, React Router 7, Tailwind CSS 3 |
| Frontend testing | Vitest 3, React Testing Library, `@testing-library/user-event`, jsdom, V8 coverage |
| Backend (existing) | Node.js, TypeScript, Express 4, better-sqlite3, JWT, Zod |
| Backend testing (existing) | Jest, Supertest, ts-jest |
| Tooling | npm, TypeScript compiler, Vite build |

## Project structure

```text
event-ticket-booking/
├─ backend/            existing Express + SQLite + JWT API
├─ frontend/           React + Vite + TypeScript client
│  ├─ src/api/         typed API client and endpoint helpers
│  ├─ src/auth/        authentication context and session handling
│  ├─ src/components/  layout, event, booking, admin and UI components
│  ├─ src/pages/       login, register, dashboard, bookings, admin, 404
│  ├─ src/lib/         formatting, date/booking rules, storage, categories
│  └─ src/test/        Vitest setup
├─ docs/screenshots/   screenshot placeholders (add real images here)
└─ prompts/            assessment prompts (left untouched)
```

## Setup and run

### Prerequisites

- Node.js 20 or newer (developed and verified on Node 20.20.1)
- npm 10 or newer

### 1. Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env      # macOS/Linux: cp .env.example .env
```

Edit `backend/.env` and set a long random `JWT_SECRET`, plus the admin credentials you want to use:

```dotenv
PORT=3000
DATABASE_PATH=./data/events.db
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
```

The SQLite schema is created automatically on first start. Seed the admin user and sample events
(both scripts are safe to rerun):

```powershell
npm run seed:admin
npm run seed:events
npm run dev
```

The API runs at `http://localhost:3000`. The sample events are dated in 2099, so they remain
"upcoming" for the dashboard. Sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you configured to
see the admin console; register a normal account through the UI for the attendee experience.

### 2. Frontend

In a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env      # optional
npm run dev
```

Open `http://localhost:5173`.

During development the Vite dev server proxies `/api` to `http://localhost:3000`
(see [`frontend/vite.config.ts`](frontend/vite.config.ts)), so the default frontend `.env` can stay
empty. If the backend runs on another port, either update the proxy target or set:

```dotenv
VITE_API_URL=http://localhost:3001
```

The backend does not configure CORS, so for non-proxy deployments serve the built frontend and the API
from the same origin (for example with a reverse proxy), or keep using a dev proxy.

### Production build

```powershell
cd frontend
npm run build
npm run preview
```

The build output is written to `frontend/dist/`.

## Running the tests

### Backend

```powershell
cd backend
npm test                # Jest test suites
npm run test:coverage   # Jest with V8 coverage
npm run build           # TypeScript compile check
```

### Frontend

```powershell
cd frontend
npm run test:run        # single run (CI-friendly)
npm test                # watch mode
npm run test:coverage   # Vitest with V8 coverage
npm run build           # TypeScript + production build check
```

Coverage HTML reports are generated at `backend/coverage/index.html` and
`frontend/coverage/index.html` (both ignored by git).

## Test Report

All results below are from real local runs on **11 December 2026** with Node 20.20.1 / npm 10.8.2 on
Windows.

### Backend — `npm run test:coverage`

```text
PASS src/bookings/bookings.test.ts
PASS src/events/events.test.ts
PASS src/services/services.test.ts
PASS src/auth/register.test.ts
PASS src/scripts/seeds.test.ts
PASS src/auth/login.test.ts

Test Suites: 6 passed, 6 total
Tests:       20 passed, 20 total
Snapshots:   0 total
Time:        16.473 s
Ran all test suites.
```

```text
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|-------------------
All files              |   95.51 |    66.66 |     100 |   99.54 |
 src                   |     100 |    57.14 |     100 |     100 |
  app.ts               |     100 |       25 |     100 |     100 | 19
  database.ts          |     100 |      100 |     100 |     100 |
  errors.ts            |     100 |      100 |     100 |     100 |
  testUtils.ts         |     100 |      100 |     100 |     100 |
 src/controllers       |     100 |      100 |     100 |     100 |
  authController.ts    |     100 |      100 |     100 |     100 |
  bookingController.ts |     100 |      100 |     100 |     100 |
  eventController.ts   |     100 |      100 |     100 |     100 |
 src/middleware        |   96.87 |       70 |     100 |   95.65 |
  asyncHandler.ts      |     100 |      100 |     100 |     100 |
  authenticate.ts      |     100 |       75 |     100 |     100 | 11
  errorHandler.ts      |    90.9 |    66.66 |     100 |      90 | 14
 src/repositories      |     100 |    83.33 |     100 |     100 |
  bookingRepository.ts |     100 |      100 |     100 |     100 |
  eventRepository.ts   |     100 |      100 |     100 |     100 |
  userRepository.ts    |     100 |        0 |     100 |     100 | 12
 src/routes            |     100 |      100 |     100 |     100 |
  authRoutes.ts        |     100 |      100 |     100 |     100 |
  bookingRoutes.ts     |     100 |      100 |     100 |     100 |
  eventRoutes.ts       |     100 |      100 |     100 |     100 |
 src/services          |   88.07 |       65 |     100 |     100 |
  authService.ts       |    90.9 |    66.66 |     100 |     100 | 13-21,27
  bookingService.ts    |   93.02 |       70 |     100 |     100 | 13,21,32
  eventService.ts      |   81.81 |    61.9 |     100 |     100 | 12,18,23-25,30,33
-----------------------|---------|----------|---------|---------|-------------------
```

### Frontend — `npm run test:coverage`

```text
✓ src/components/EventCard.test.tsx (4 tests)
✓ src/components/BookingModal.test.tsx (3 tests)
✓ src/pages/MyBookingsPage.test.tsx (3 tests)
✓ src/App.test.tsx (5 tests)
✓ src/components/SearchFilters.test.tsx (2 tests)
✓ src/pages/HomePage.test.tsx (3 tests)
✓ src/pages/RegisterPage.test.tsx (2 tests)
✓ src/pages/LoginPage.test.tsx (4 tests)
✓ src/pages/AdminPage.test.tsx (6 tests)

Test Files  9 passed (9)
     Tests  32 passed (32)
  Duration  13.23s
```

```text
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   89.29 |       83 |    75.6 |   89.29 |
 src               |     100 |      100 |     100 |     100 |
  App.tsx          |     100 |      100 |     100 |     100 |
 src/api           |    11.3 |    66.66 |      50 |    11.3 |
  client.ts        |   30.95 |      100 |   66.66 |   30.95 | 23-56
  index.ts         |       0 |        0 |       0 |       0 | 1-73
 src/auth          |   94.44 |    93.75 |   66.66 |   94.44 |
  AuthContext.tsx  |   94.44 |    93.75 |   66.66 |   94.44 | 33-35
 src/components    |   93.24 |    85.82 |   75.75 |   93.24 |
  AuthShell.tsx    |     100 |      100 |     100 |     100 |
  BookingCard.tsx  |     100 |      100 |     100 |     100 |
  BookingModal.tsx |   96.38 |    86.11 |   66.66 |   96.38 | 50-52,173-175
  EventCard.tsx    |   98.93 |     92.3 |     100 |   98.93 | 86
  Layout.tsx       |   77.03 |    71.42 |      75 |   77.03 | 121-157
  ProtectedRoute.tsx | 93.1 |    85.71 |     100 |    93.1 | 36-37
  SearchFilters.tsx | 93.62 |    84.44 |   66.66 |   93.62 | 60,66-68,82-85
 src/components/admin | 91.98 |     87.5 |   83.33 |   91.98 |
  AddSeatsModal.tsx |  85.29 |    73.33 |      75 |   85.29 | 92-95,104-109
  EventFormModal.tsx | 94.89 |    91.83 |   85.71 |   94.89 | 116-118,146-151
 src/components/ui |   90.99 |    93.67 |   83.33 |   90.99 |
  Badges.tsx       |   70.27 |      100 |   66.66 |   70.27 | 34-46
  ConfirmDialog.tsx |     100 |     87.5 |      50 |     100 | 40
  EmptyState.tsx   |      55 |       75 |     100 |      55 | 15-23
  Modal.tsx        |     100 |    94.11 |     100 |     100 | 37
  Spinner.tsx      |     100 |      100 |     100 |     100 |
  ToastProvider.tsx |  97.84 |     87.5 |   83.33 |   97.84 | 52,105
  icons.tsx        |   87.31 |      100 |   84.61 |   87.31 | 175-179,183-186
 src/lib           |    89.7 |    55.55 |      90 |    89.7 |
  categories.ts    |     100 |       50 |     100 |     100 | 40
  errors.ts        |      80 |       50 |     100 |      80 | 6
  event.ts         |   76.47 |    85.71 |      80 |   76.47 | 20-23
  format.ts        |      94 |       50 |    87.5 |      94 | 41-43
  storage.ts       |   82.85 |    45.45 |     100 |   82.85 | 10-11,24-25,34,43
 src/pages         |   92.52 |    79.31 |   60.46 |   92.52 |
  AdminPage.tsx    |   95.42 |    84.21 |   52.94 |   95.42 | 15,217,360-361
  HomePage.tsx     |   86.75 |    75.67 |   28.57 |   86.75 | 56-258,272-276
  LoginPage.tsx    |   99.34 |    91.42 |   83.33 |   99.34 | 155
  MyBookingsPage.tsx | 92.1 |    76.92 |      60 |    92.1 | 26-134,177-178
  NotFoundPage.tsx |     100 |      100 |     100 |     100 |
  RegisterPage.tsx |   88.88 |    67.56 |   85.71 |   88.88 | 97,121-124,159
-------------------|---------|----------|---------|---------|-------------------
```

The complete raw output of both coverage runs is saved in
[`docs/test-report.txt`](docs/test-report.txt).

### Test highlights

- **Login/register validation** — empty, malformed and short fields produce specific messages; server
  errors are surfaced without losing the form state.
- **Book button states** — enabled for an upcoming, in-stock event; disabled with a `Sold out` or
  `Started` badge when booking is not allowed.
- **Cancellation rules** — `Cancel booking` is rendered only for confirmed, not-yet-started bookings;
  cancelling requires confirmation before the API is called.
- **Dashboard and admin flows** — event rendering, search parameters, empty states, event creation,
  editing, deletion confirmation, deleting an event that still has bookings (a clear `409` conflict
  instead of a server error) and adding seats are covered.
- **Route guards** — unauthenticated visitors are redirected to login; non-admins cannot reach the
  admin console; logout returns to login.

The component tests mock the API module to keep UI behaviour deterministic. The typed API layer was
also exercised end-to-end against a seeded local backend (register → login → list/search → book →
list bookings → cancel → add seats → create/update/delete event); all responses matched the contract
in [`backend/README.md`](backend/README.md).

## Screenshots

Real screenshots will live in [`docs/screenshots/`](docs/screenshots/). Drop the images in with the
filenames below; see the [screenshot guide](docs/screenshots/README.md) for capture tips.

| # | File | What it should show |
| --- | --- | --- |
| 1 | `01-login.png` | Login page on desktop, with the split brand panel |
| 2 | `02-register.png` | Registration form, including validation or password hint |
| 3 | `03-dashboard.png` | Hero plus the upcoming-event card grid |
| 4 | `04-search-filters.png` | Search form with active filters and filtered results |
| 5 | `05-booking-modal.png` | Booking modal with ticket count and total price |
| 6 | `06-my-bookings.png` | Bookings list with status badges and a cancel action |
| 7 | `07-admin-events.png` | Admin console with stats, event table and actions |
| 8 | `08-mobile-dashboard.png` | Mobile view of the dashboard and navigation |

<!--
Once the files exist, replace this comment with image embeds, for example:

![Login](docs/screenshots/01-login.png)
![Dashboard](docs/screenshots/03-dashboard.png)
![My bookings](docs/screenshots/06-my-bookings.png)
-->

## My AI Usage

### AI tools used

| Tool | How it was used |
| --- | --- |
| Codex | **TODO:** Describe what you used Codex for in this project. |
| OpenCode | Used in this workspace to implement the React frontend, component tests, styling and documentation. |
| Claude | **TODO:** Describe what you used Claude for in this project. |

### How I used each one

#### Codex

<!-- TODO: Replace this line with your own description of how you used Codex. -->

**TODO:** Write your Codex usage here.

#### OpenCode

OpenCode was used in this workspace to scaffold the Vite + React + TypeScript + Tailwind app,
implement the typed API client and auth/session handling, build the dashboard, search, booking, my
bookings, admin and auth pages, add accessible UI primitives and responsive styling, and write the
Vitest + React Testing Library suite. It also ran the backend and frontend test/coverage suites and a
live API smoke test against a seeded local backend.

**TODO:** Add what you personally found most and least useful about working with OpenCode here.

#### Claude

<!-- TODO: Replace this line with your own description of how you used Claude. -->

**TODO:** Write your Claude usage here.

### Reflection on how AI impacted my workflow

<!-- TODO: Replace the placeholder bullets below with your personal reflection, in your own words. -->

- **TODO:** How did using AI change the way you planned or approached this assessment?
- **TODO:** What did you verify, rewrite or reject yourself, and why?
- **TODO:** What would you do differently next time you use AI on a task like this?
- **TODO:** Overall, what was the impact on your speed, quality and confidence?
