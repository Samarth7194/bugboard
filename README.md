# BugBoard

BugBoard is a small bug tracker for small teams. Bugs usually end up scattered across chats and notes, and nobody is sure which ones are still open. BugBoard keeps them in one place where you can search them, and every bug has a clear status.

It is a MERN app (MongoDB, Express, React, Node) built as an internship assessment for Frigga Cloud.

![BugBoard on desktop](docs/screenshot-desktop.png)

## What it does

- Create, view, edit and delete issues. An issue has a title, description, priority (low / medium / high), status (open / in progress / done), an optional assignee and timestamps.
- Change the status straight from the issue card, without opening the edit form.
- Search by title, filter by status and priority, and sort by newest, oldest or priority.
- Show how many issues are open, in progress and done.
- Validate input in the form and again on the API, and show clear error messages.
- Show loading, empty and error states, and work on small screens.

There is no login. That was left out on purpose to keep the scope small.

## Built with

- **Frontend:** React 19, Vite, plain CSS
- **Backend:** Node.js, Express 5, Mongoose, zod
- **Database:** MongoDB
- **Tests:** Jest, Supertest, mongodb-memory-server

I kept the dependency list short:

- `zod` checks request data on the API.
- `mongoose` handles the schema and queries.
- The three test packages let the API tests run against a temporary in-memory MongoDB, so they never touch real data.
- I did not add `cors`, because Vite proxies `/api` during development.
- I did not add `dotenv`, because Node can read a `.env` file itself.

## How it is organised

```
server/
  app.js                 builds the Express app (no listen, so tests can import it)
  server.js              connects to MongoDB and starts listening
  models/Issue.js        Mongoose schema
  validators/issue.js    zod schemas for create, update and the list query
  controllers/issues.js  one function per endpoint
  routes/issues.js       maps URLs to controllers and checks the id format
  middleware/errors.js   404 handler and the single error handler
  tests/                 Jest + Supertest tests

client/src/
  api/issues.js          the only file that calls fetch
  components/            StatsBar, Filters, IssueForm, IssueList, IssueCard
  App.jsx                holds the state (filters, issues, counts, issue being edited)
  styles.css
```

A request goes through the route, then the controller, where zod validates the input, then Mongoose, and the result is sent back as JSON. Any error thrown along the way ends up in one handler in `middleware/errors.js`, so every error has the same shape:

```json
{ "error": { "message": "Validation failed", "details": { "title": "Title is required" } } }
```

`details` only appears for validation errors. A bad input gives 400, a missing issue or route gives 404, and anything unexpected gives 500. Invalid ids and malformed JSON are handled as 400s.

### API

| Method | Path | Notes |
|---|---|---|
| GET | `/api/issues` | query: `q`, `status`, `priority`, `sort` (`newest`, `oldest`, `priority`) |
| GET | `/api/issues/stats` | returns `{ open, in_progress, done }` |
| GET | `/api/issues/:id` | |
| POST | `/api/issues` | `title` is required |
| PATCH | `/api/issues/:id` | any of the fields, at least one |
| DELETE | `/api/issues/:id` | returns 204 |

## Setup

You need Node 22 or newer and a MongoDB instance (a local install or an Atlas connection string).

```bash
git clone <repo-url>
cd <repo-folder>

cd server
npm install

cd ../client
npm install
```

The server connects to `mongodb://127.0.0.1:27017/bugboard` on port 5000 by default. To change that, copy `server/.env.example` to `server/.env` and edit it.

## Running it

Start the API and the client in two terminals.

```bash
# terminal 1
cd server
npm run dev

# terminal 2
cd client
npm run dev
```

Then open http://localhost:5173.

## Tests

```bash
cd server
npm test
```

There are 26 API tests. They cover validation errors, create, list, filter, search, sort, update, delete, 404s, invalid ids, malformed JSON and the stats endpoint. A few of them check edge cases, such as a whitespace-only title, regex characters in the search box and deleting the same issue twice.

Two things to know:

- The first run downloads a MongoDB binary, so it needs internet and takes a minute.
- The test script runs Node with `--experimental-vm-modules`. Without it every test fails with a "Missing required sub-document 'driver'" error, because the MongoDB driver loads a module in a way Jest blocks by default.

I did not write frontend tests. I checked the UI by hand in a browser: form validation, debounced search, changing status, the error state and the mobile layout.

## Screenshots

| Mobile | API unreachable |
|---|---|
| ![Mobile layout](docs/screenshot-mobile.png) | ![Error state](docs/screenshot-error.png) |

Demo link: _add link here_

## AI development experience

> Fill this in before submitting. Describe how you used Code0 in your own words.

**Overall:** _Two or three sentences on how Code0 fitted into your workflow._

### 1. _Task name_
- **What I asked Code0:**
- **How it helped:**
- **What I checked myself:**
- **Outcome:**

### 2. _Task name_
- **What I asked Code0:**
- **How it helped:**
- **What I checked myself:**
- **Outcome:**

### 3. _Task name_
- **What I asked Code0:**
- **How it helped:**
- **What I checked myself:**
- **Outcome:**

_(Add a fourth and fifth if you have them. Remove any placeholder you don't use.)_

## Known limitations

- There is no authentication. Anyone who can reach the API can change any issue, and the assignee is free text rather than a real user.
- The list is not paginated. It returns every matching issue, which is fine for a small team but not for thousands of issues.
- Sorting by priority is done in JavaScript after the query, because MongoDB would sort the priority words alphabetically.
- Search only looks at titles, and it uses a regular expression, so it scans the collection instead of using an index.
- If two people edit the same issue, the last save wins and there is no warning.
- After every change the client reloads the whole list and the counts instead of updating local state. It is simple and always correct, but it makes more requests than necessary.
- Deleting uses the browser's `confirm` box and cannot be undone.
- There are no frontend tests, no end-to-end tests and no CI.
- There is no production setup. The client builds to static files, but nothing serves them together with the API.
