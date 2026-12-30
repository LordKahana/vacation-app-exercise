# Vacation planner

A web app for vacation requests. **Requesters** ask for time off and follow their requests. **Validators** approve or reject them. Everyone sees a shared team calendar.

![The team calendar](screenshots/requester/16-calendar-month.png)

- **Backend:** Node.js, Common Event Framework (CEF), TypeORM, PostgreSQL
- **Frontend:** Vue 3, Vue Router, Vuex, Axios, shadcn-vue, Tailwind CSS
- Both are written in TypeScript.

**Contents:** [Setup](#setup) · [Tests](#tests) · [Five additional features](#five-additional-features) · [Architecture and decisions](#architecture-and-technical-decisions) · [Known limitations](#known-limitations) · [How I used AI](#how-i-used-ai) · [Screenshots](#screenshots)

## Setup

You need **Node.js 24** (24.11 or newer) and **PostgreSQL** (built with version 18).

### 1. Create the databases

One for the app, and a separate one for the tests, because the tests empty their tables. In `psql` or pgAdmin:

```sql
CREATE DATABASE vacation_app;
CREATE DATABASE vacation_app_test;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:

| Setting | Meaning |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME` | Where the database is. The defaults fit a normal local PostgreSQL. |
| `DB_PASSWORD` | **Required.** Your PostgreSQL password. |
| `JWT_SECRET` | **Required.** Signs the login tokens. Any long random text. |
| `COMPANY_TIME_ZONE` | Decides which date is "today", for example `Asia/Jerusalem`. |
| `WEEKEND_DAYS` | Days that don't cost vacation days. `5,6` is Friday and Saturday. |

Create the tables, add the demo data and start:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

The API runs on http://localhost:8888, and its documentation is at http://localhost:8888/doc.

`db:seed` **deletes everything in the database first**, so you can also run it to get a clean start.

### 3. Frontend

In a second terminal, with the backend running:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### Demo users

The password is `demo1234` for everyone.

| Name | Email | Role |
| --- | --- | --- |
| Emma Wilson | `emma@demo.com` | Requester |
| Liam Carter | `liam@demo.com` | Requester |
| Noah Bennett | `noah@demo.com` | Requester |
| Olivia Reed | `olivia@demo.com` | Requester |
| Sofia Martin | `sofia@demo.com` | Validator |

### Other commands

| Folder | Command | What it does |
| --- | --- | --- |
| `backend` | `npm run build`, then `npm start` | Builds the API and runs the built version |
| `backend` | `npm run typecheck` | Checks the types |
| `backend` | `npm run db:generate -- src/migrations/Name` | Writes a migration after an entity changes |
| `frontend` | `npm run build` | Checks the types and builds the app |

## Tests

```bash
cd backend
npm test
```

The tests use `vacation_app_test` and create its tables themselves. They send requests through the real entry point, so routing, login, roles, rules and the database are all tested together.

| Rule | Tested in |
| --- | --- |
| The end date is on or after the start date, and one day is allowed | `createRequest`, `changeOwnRequest` |
| No overlapping requests for the same user, also when two arrive at the same moment | `createRequest`, `changeOwnRequest` |
| No vacation in the past | `createRequest`, `changeOwnRequest` |
| Only the owner can edit or cancel, and only while pending | `changeOwnRequest` |
| A rejection needs a comment | `validator` |
| Only validators approve or reject | `validator` |
| Nothing is open without a valid login | `access`, `login` |

The calendar, balance and notifications have their own tests too.

> On Windows, if Vitest says it "failed to find the runner", the terminal opened the folder as `c:\` instead of `C:\`. Run `cd` with a capital `C:` and try again.

## Five additional features

### 1. Vacation balance

- **What:** shows how many working days are approved, pending and left, for this year and the next. The request form says what the chosen dates cost, and the validator sees what a request leaves its requester. Weekends don't count, and a vacation over New Year is split between the two years.
- **Why:** "how many days do I have left?" is the first question before asking for time off. Going over the allowance warns and doesn't block, because that decision belongs to the validator.
- **Try it:** log in as Emma. The balance is at the top, and **Show** switches the year. Then choose **Request vacation** and pick a few weeks to see the warning.

### 2. Team overlap warning

- **What:** lists teammates who are away on the same dates, both while choosing dates and before approving.
- **Why:** it prevents the most common reason for a rejection before the request is even sent, and saves the validator from checking the calendar.
- **Try it:** as Emma, request days about 12 days from today. Noah is away then. As Sofia, open his request to see the same list above **Approve**.

### 3. Notifications

- **What:** a bell in the header. Validators hear about new requests, and requesters hear about decisions. A click opens the request.
- **Why:** without it, people have to keep opening the app to see if something happened.
- **Try it:** log in as Emma and open the bell. Then approve one of her requests as Sofia in a private window. Emma's bell gets a dot within a minute.

### 4. Request history

- **What:** a timeline on each request: who sent, changed, approved, rejected or cancelled it, and when.
- **Why:** it answers "who decided this?" without asking around, and shows a validator that the dates were changed.
- **Try it:** open any request. As Emma, edit a pending one and see the new line.

### 5. Add to my calendar

- **What:** downloads an approved vacation as an `.ics` file, the format that Google Calendar, Outlook and Apple Calendar import.
- **Why:** people plan their life in their own calendar, not in this app.
- **Try it:** as Emma, open the approved "Hiking trip" and choose **Add to my calendar**.

## Architecture and technical decisions

A request travels in one direction, and each layer has one job:

```
Vue page -> Vuex action -> Axios -> root.yaml -> index.ts -> handler -> service -> TypeORM -> PostgreSQL
```

| Backend (`backend/src`) | Job |
| --- | --- |
| `root.yaml` | Every route, and the handler it leads to. CEF also makes the `/doc` page from it. |
| `index.ts` | The entry point: checks the login, runs the handler, turns errors into HTTP answers |
| `handlers/` | Check the input and the role |
| `services/` | The business rules |
| `entities/`, `migrations/` | The tables |

| Frontend (`frontend/src`) | Job |
| --- | --- |
| `pages/` | One file per screen |
| `components/` | Shared parts. `components/ui/` comes from shadcn-vue. |
| `store/` | Vuex: the logged-in user and their requests |
| `router/` | The pages, and who may open them |
| `api/client.ts` | Axios: adds the token and handles an expired login |

**Decisions worth explaining**

- **Overlaps are blocked by the database.** A check in the code can miss two requests that arrive at the same moment. A PostgreSQL exclusion constraint can't, and the service turns its error into a clear message.
- **Rows are locked while they change**, so a request can't be edited and approved at the same time.
- **Every route needs a login unless it is on a short public list.** Forgetting to protect a new route is then impossible.
- **Dates are plain `YYYY-MM-DD` text**, not moments in time, so a time zone can't move a vacation by a day.
- **Cancelled is a fourth status** instead of deleting the row, so the history survives. Cancelling frees the dates.
- **The calendar never sends the reason.** Teammates see who is away, not why.
- **Filters, pages and the calendar's month live in the address**, so refresh and the back button work.
- **The browser talks only to Vite**, which passes `/api` on to the backend. This avoids CORS in development.
- **Vuex holds only what several screens share.** Data that one component uses is loaded there.
- **"Common Event Framework" is the npm package `commoneventframework`.** The framework is only used at the edge (`root.yaml`, `index.ts` and the handlers), so the business rules don't depend on it.

**Design:** the idea is a paper planner. Approved days are solid and pending days are hatched, in the calendar, the balance and the lists, so status never depends on color alone. White surfaces mark the places where you do something, and everything else sits on plain paper.

## Known limitations

- The login token is kept in `localStorage`, which a script injected into the page could read. An HttpOnly cookie would be safer in production.
- Public holidays count as working days.
- Validators can't request vacations themselves.
- There are no screens for managing users, passwords or allowances. They come from the seed.
- A decision is final: there is no undo, and an approved vacation can't be cancelled in the app.
- If a requester edits the dates while a validator has the request open, the validator can approve without seeing the change.
- A pending request whose dates have passed can still be approved.
- Notifications arrive by asking every minute, not instantly, and there are no emails.
- Only the backend has automated tests. The frontend was checked by hand and with browser scripts that are not in this repository.
- `npm audit` reports warnings in the backend that come from the framework's own dependencies.

## How I used AI

I built the app with Claude Code, in small steps: agree on a plan, build one part, test it, read it, commit it. I asked for explanations of anything I didn't fully understand, and had the project's rules written down in [CLAUDE.md](CLAUDE.md) so that each session followed the same conventions.

AI wrote most of the code. The scope, the choice of features, the review and the commits were mine. These are suggestions I challenged:

- **The entry point was hard to read.** The first `index.ts` followed the framework's template and used many unfamiliar pieces at once. I pushed back, and it became two small functions that read from top to bottom.
- **The balance went back forever.** The AI added arrows that moved through every past year. That made no sense for planning a vacation, so it became one button that switches between this year and the next.
- **The weekend was wrong for my team.** The AI assumed Saturday and Sunday. I changed the work week to Sunday to Thursday, which affects the balance, the calendars and the tests.

## Screenshots

All of them show the running app with the demo data, and are stored in [`/screenshots`](screenshots).

### Login

| | |
| --- | --- |
| ![Login](screenshots/login/01-login.png) **Login** | ![Wrong password](screenshots/login/02-wrong-password.png) **Wrong email or password** |
| ![Server unreachable](screenshots/login/03-server-unreachable.png) **The backend is not running** | |

### Requester

| | |
| --- | --- |
| ![My vacations](screenshots/requester/01-my-vacations.png) **My vacations:** the balance, what's coming up, and the rest | ![Next year](screenshots/requester/02-balance-next-year.png) **Balance for next year,** with a pending day |
| ![Loading](screenshots/requester/03-loading.png) **Loading** | ![Empty](screenshots/requester/04-no-vacations-yet.png) **No vacations yet** |
| ![Form](screenshots/requester/05-request-form.png) **New request:** past days are off, taken days are crossed out | ![Dates chosen](screenshots/requester/06-dates-chosen.png) **Dates chosen:** what it costs and who else is away |
| ![Weekend only](screenshots/requester/07-only-weekend-days.png) **Refused:** only weekend days | ![Over the allowance](screenshots/requester/08-over-the-allowance.png) **Warning:** more days than are left |
| ![Sent](screenshots/requester/09-request-sent.png) **Request sent** | ![Pending](screenshots/requester/10-pending-request.png) **Pending request:** can be edited or cancelled |
| ![Edit](screenshots/requester/11-edit-request.png) **Edit a request** | ![Cancel](screenshots/requester/12-cancel-confirmation.png) **Confirm before cancelling** |
| ![Cancelled](screenshots/requester/13-cancelled-request.png) **Cancelled request,** with its full history | ![Approved](screenshots/requester/14-approved-request.png) **Approved request,** with "Add to my calendar" |
| ![Rejected](screenshots/requester/15-rejected-request.png) **Rejected request,** with the validator's comment | ![Notifications](screenshots/requester/19-notifications.png) **Notifications** about decisions |
| ![Month](screenshots/requester/16-calendar-month.png) **Team calendar, month** | ![Week](screenshots/requester/17-calendar-week.png) **Team calendar, week** |
| ![Details](screenshots/requester/18-calendar-vacation-details.png) **Vacation details from the calendar,** without decision buttons | |

### Validator

| | |
| --- | --- |
| ![Pending](screenshots/validator/01-pending-requests.png) **Requests:** opens on what is waiting for a decision | ![All](screenshots/validator/02-all-requests-with-pages.png) **All requests,** in pages of ten |
| ![Filters](screenshots/validator/03-filter-by-status-and-person.png) **Filters** by status and person | ![Nothing found](screenshots/validator/04-nothing-found.png) **Nothing matches the filters** |
| ![Loading error](screenshots/validator/05-loading-error.png) **Loading failed,** with a way to try again | ![Decide](screenshots/validator/06-request-to-decide.png) **Request to decide:** who else is away and what it leaves |
| ![Approved](screenshots/validator/07-approved.png) **Approved** | ![No comment](screenshots/validator/08-reject-without-a-comment.png) **Rejecting without a comment is refused** |
| ![Comment](screenshots/validator/09-reject-with-a-comment.png) **Rejecting with a comment** | ![Rejected](screenshots/validator/10-rejected.png) **Rejected** |
| ![From the calendar](screenshots/validator/11-decide-from-the-calendar.png) **Approve or reject from the calendar** | ![Notifications](screenshots/validator/12-notifications.png) **Notifications** about new requests |
| ![Caught up](screenshots/validator/13-all-caught-up.png) **Nothing left to decide** | |

### On a phone

| | | |
| --- | --- | --- |
| ![Login](screenshots/mobile/01-login.png) **Login** | ![My vacations](screenshots/mobile/02-my-vacations.png) **My vacations** | ![Form](screenshots/mobile/03-request-form.png) **New request** |
| ![Calendar](screenshots/mobile/04-calendar.png) **Team calendar** | ![Requests](screenshots/mobile/05-pending-requests.png) **Requests** | ![Decide](screenshots/mobile/06-request-to-decide.png) **Request to decide** |
