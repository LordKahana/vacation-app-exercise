# Vacation Management App

Take-home assignment. Requesters ask for vacations, validators approve or reject them, everyone sees a team calendar.
Full requirements: `project_requirements.md`. Read it before starting a new step.

The owner must explain this code and change it live in a 45-minute interview, and is new to Vue. Keep code minimal and explain new ideas simply.

## How we work

- One roadmap step at a time: build, test, explain, then wait for the go-ahead. Tick the step below when it's done.
- The owner reviews and commits. Suggest a commit message; never commit or push.

## Hard constraints

- Backend: Node.js with the `commoneventframework` npm package (CEF), TypeORM, PostgreSQL. Frontend: Vue 3, Vue Router, **Vuex** (not Pinia), Axios, shadcn-vue, Tailwind.
- No Express, no Docker, no Command pattern.
- `/backend` and `/frontend` each have their own `package.json` and run on their own.
- Business rules are enforced in the backend, each with a test for the allowed and the refused case.

## Backend

`src/root.yaml` (route) -> `src/index.ts` (token check, errors) -> `src/handlers/` (input, role) -> `src/services/` (rules) -> `src/entities/` (tables)

- New route: add it to `root.yaml`, then write the handler it names. Fixed paths go above `/:id` paths, because the first match wins.
- Every route needs a token unless it's in `PUBLIC_PATHS` in `index.ts`.
- To refuse a request, throw `ApiError(status, message)`: 400 input, 401 login, 403 role or owner, 404 missing, 409 overlap or no longer pending.
- Use PUT and POST, not PATCH: the framework's local server blocks PATCH from browsers.
- Dates are `YYYY-MM-DD` text. "Today" comes from `today()` in `dates.ts`.
- PostgreSQL blocks overlaps through a constraint in `VacationRequest.ts`; the service turns its error into a 409. Only pending and approved requests block dates.
- The overlap warning uses `GET /calendar` for the chosen dates, minus the requester. It has no route of its own.
- `GET /balance/preview` says what new dates would cost, so the form never counts working days itself.
- `GET /requests/:id/cost` tells the validator what a request leaves its requester.
- A request needs at least one working day. In tests, don't create a one- or two-day request on a date relative to today: it may be a weekend.
- Working days come from `countWorkingDays()` in `dates.ts`; the weekend is `WEEKEND_DAYS` in `.env`, Friday and Saturday by default. The calendars in the frontend start on Sunday to match.
- Cancelled is our own fourth status. Who decided and when is stored only in `request_events`.
- Changed an entity? Run `npm run db:generate -- src/migrations/Name` and add the new class to `database.ts`.
- Column types must be written out (`{ type: "int" }`), because esbuild doesn't pass types to TypeORM.

Commands, in `backend`: `npm run dev`, `npm test`, `npm run typecheck`, `npm run build`, `npm run db:migrate`, `npm run db:seed` (deletes all data first).
Tests use `vacation_app_test`. If Vitest "failed to find the runner", the folder was opened as `c:` instead of `C:`.

## Frontend

`src/pages/` (screens) -> `src/store/` (Vuex actions) -> `src/api/client.ts` (Axios) -> Vite proxy `/api` -> backend

- `src/router/index.ts`: every page needs a login; `meta.role` limits a page to one role.
- `src/session.ts` keeps the token. `logOut()` leads to a clean login page; `endSession()`, for an expired login, brings the user back to the same page. Both reload, which empties the store.
- Import `store` directly instead of `useStore()`, so TypeScript knows the state.
- `src/components/ui/` is generated: `npx shadcn-vue@latest add <name>`, then delete what we don't use.
- Colors live in `src/style.css`. Approved is solid (`bg-approved`), pending is striped (`bg-pending-stripes`), everywhere.
- The store holds data that several screens use. A component that is the only user of some data loads it itself (`BalanceSummary`).
- Load data with `useLoad()`, and show `Skeleton`, `LoadError` or `Empty`. Confirm a success with `toast`.
- To load again when something changes, change the component's `:key` (the filters in `AllRequestsPage`, the dates in the form).
- `DecisionButtons` approves and rejects. Its parent reloads on `@decided`.
- Filters, the page, and the calendar's view and date live in the address. The validator's list shows pending requests unless `status` says otherwise.
- Team calendar: `calendar.ts` picks the days, `TeamCalendar` loads and draws the weeks, `CalendarWeek` places the bars with CSS grid.
- Write dates with `formatDate()` and `formatDates()` from `src/dates.ts`, and exact moments such as `createdAt` with `formatTime()`.
- `NotificationBell` asks for news every minute, and marks everything as read when it opens.
- A plain `<button>` inside a form submits it. Give it `type="button"`.
- Show failures with `getErrorMessage(error)`. Light theme only.

Commands, in `frontend`: `npm run dev` (needs the backend running), `npm run build` (also checks types).

## Five extra features

1. Vacation balance: working days used, pending and left this year. Warns, never blocks.
2. Team overlap warning: who else is off, while choosing dates and before approving.
3. In-app notifications: a bell for new requests and decisions.
4. Request history: a timeline on the details screen.
5. Add to my calendar: an approved vacation as an `.ics` file.

## Roadmap

- [x] Backend base, database, login, creating and viewing requests
- [x] 1. Remaining rules: edit, cancel, validator's list (filter by status and user, pages), approve, reject
- [x] 2. Calendar endpoint (by date range), balance, overlaps, notifications
- [x] 3. Frontend base, look and login
- [x] 4. My requests and the request form (date picker)
- [x] 5. Validator screen
- [x] 6. Team calendar: month and week
- [x] 7. Bell, history timeline, `.ics` download
- [ ] 8. Polish, screenshots, README

## Easy to forget at the end

- **Look and feel is high priority:** consistent, responsive, with loading, empty, error and success states.
- **Screenshots** of every screen and state, for both roles, in `/screenshots` and in a README gallery.
- **README:** setup, run, migrations, seed, tests, the five features (what, why, how to try), technical decisions, known limitations, how AI was used.
- **AI suggestions the owner corrected, for the README:**
  - The first `index.ts` followed the framework's template and was hard to read. The owner pushed back, and it became two small functions.
  - The vacation balance had arrows that went back through past years without end. The owner found that odd, and it became one button that switches between this year and next year.
- **Known limitations so far:** token kept in localStorage, public holidays not counted, validators can't request vacations, a validator can approve dates edited after their screen loaded, or a request whose dates have passed, approving has no undo, `npm audit` warnings come from the framework's own dependencies.
- Email the company at the start and the end, and share repository access.
