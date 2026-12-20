# BugBoard

A small bug tracker for small teams. Bugs get lost in chats and notes, so BugBoard keeps them in one searchable place, each with a status. Built with MongoDB, Express, React and Node for the Frigga Cloud internship assessment.

![BugBoard](docs/screenshot-desktop.png)

## Features

- Create, view, edit and delete issues (title, description, priority, status, optional assignee)
- Change status directly from the issue card
- Search by title, filter by status and priority, sort by newest / oldest / priority
- Counts of open, in progress and done issues
- Validation in the form and on the API
- Loading, empty and error states, works on mobile
- No login (kept out to keep the scope small)

## Tech

React (Vite) with plain CSS, Node, Express 5, Mongoose, zod, MongoDB. Tests use Jest, Supertest and mongodb-memory-server.

## Structure

```
server/
  app.js          Express app (no listen, so tests can import it)
  server.js       connects to MongoDB and starts the server
  models/         Mongoose schema
  validators/     zod schemas
  controllers/    endpoint logic
  routes/         URL -> controller
  middleware/     404 and error handler
  tests/
client/src/
  api/            all fetch calls
  components/     form, list, card, filters, stats
  App.jsx         state and data loading
```

Every error from the API has the same shape, and the codes are 400 (bad input, bad id, bad JSON), 404 and 500:

```json
{ "error": { "message": "Validation failed", "details": { "title": "Title is required" } } }
```

Endpoints: `GET /api/issues` (`q`, `status`, `priority`, `sort`), `GET /api/issues/stats`, `GET/PATCH/DELETE /api/issues/:id`, `POST /api/issues`.

## Setup

Needs Node 22+ and a running MongoDB.

```bash
cd server && npm install
cd ../client && npm install
```

The API uses `mongodb://127.0.0.1:27017/bugboard` on port 5000. To change it, copy `server/.env.example` to `server/.env`.

## Run

```bash
cd server && npm run dev    # terminal 1
cd client && npm run dev    # terminal 2
```

Open http://localhost:5173.

## Tests

```bash
cd server && npm test
```

26 API tests: validation, create, list, filter, search, sort, update, delete, 404s, invalid ids, bad JSON and stats. The first run downloads a MongoDB binary. The test script needs `--experimental-vm-modules`, otherwise the MongoDB driver fails to connect inside Jest.

There are no frontend tests. I tested the UI by hand.

## Screenshots

![Mobile](docs/screenshot-mobile.png) ![API down](docs/screenshot-error.png)

Demo: _add link_

## AI development experience

_Write this in your own words: how you used Code0, then 3-5 tasks, each with what you asked, what it did, what you checked yourself, and the result._

## Known limitations

- No authentication. Assignee is just text.
- No pagination, so the list returns everything that matches.
- Priority sort runs in JavaScript, since MongoDB would sort the words alphabetically.
- Search only covers titles and uses a regex, so it can't use an index.
- Two people editing one issue: last save wins.
- The client refetches the whole list after every change.
- Delete asks with `confirm()` and can't be undone.
- No frontend or end-to-end tests, no CI, no production setup.
