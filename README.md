# Zentask - entry task for a job application

A todo app built with React, TypeScript and Vite. The PHP API uses Symfony, Doctrine ORM and PostgreSQL.

## Run with Docker Compose

To run the whole stack on Docker Compose, including the frontend:

```sh
docker compose up
```

Compose installs dependencies and prepares the database.

- [Zentask](http://localhost:5173)
- [Swagger UI](http://127.0.0.1:8080/api/doc)
- [OpenAPI JSON](http://127.0.0.1:8080/api/doc.json) (also published as a [GitHub prerelease](https://github.com/forstjiri/entry-task/releases) after frontend checks pass on pushes to `main`)

If you would rather run frontend with Node.js 24 and npm separately, use these commands instead:

```sh
# Start backend
docker compose up -d --wait backend db
# Start frontend locally
npm install && npm start # http://localhost:5173
```

## Security

The app and Swagger UI use an HttpOnly session cookie.
To prevent CSRF, API writes require
a matching `Origin` and, when present, `Sec-Fetch-Site: same-origin`. Browsers
send these headers automatically; command-line clients must set `Origin` to
the API's scheme, host and port.

## Data structure

The database has two tables:

- `users` stores accounts and each user's `last_todo_number` counter.
- `todos` stores tasks. Each task has an owner and a key unique to that owner.

When creating a task, the API locks its owner's `users` row, increments that
user's counter, and saves the counter and task in one transaction. This avoids
duplicate keys during concurrent requests. Tasks are soft-deleted and keys are never reused.

Each user's first key defaults to `ZEN00001`. Override `TASK_PREFIX` and `TASK_DIGITS` in the
root `.env` file to change the format of new keys. Existing keys and counters stay unchanged.
If the next number no longer fits, the API returns `409`.

## Tests

With the full Compose stack running, run the frontend and backend checks, unit tests and OpenAPI type check:

```sh
make run-all-validations
```

HTTP integration tests run separately because they create users and tasks.
See [AGENTS.md](AGENTS.md#verification) for individual checks and the isolated test setup.

## AI workflow

I fed Astra the original repo contents and described my rough idea of how to build the stack and proceed.
With detailed Markdown plan containing steps, database structure etc. I created these checkpoints:

- Created the frontend to mirror the prototype, including the login form
- Switched to the Symfony backend, added security components and designed OpenAPI on a sample controller
- Connected the frontend to the backend skeleton to get a fully working login form
- Implemented the rest of the features with minimal changes to the original design

For whole chapters, firstly I discussed with @grill-me skill and then send to Zeroshot graph for implementation with a feedback loop.
I used OpenAI and Claude models.

## Satisfied requests

- [x] `docker compose up` starts your backend — PHP or Node — together with its database
  - Symfony 8.2 on PHP 8.6
- [x] ## `npm install`, then `npm start` runs the frontend (on `http://localhost:5173`) against it
- [x] All tests pass: `npm test`
- [x] Lint, formatting and types are clean: `npm run lint && npm run format:check && npm run typecheck`
- [x] Your README explains the setup and where the OpenAPI schema lives

## Some decisions along the way

- There's a hidden comment in `prototype/index.html` that suggests using Chakra UI and Emotion. Noticed it too late, so kept:
  - Custom core components as requested in the original README (`Component system: basic building blocks (Button, Checkbox, Card…).`)
  - A simple page to develop those components: http://localhost:5173/components
  - CSS Modules instead of Emotion. CSS variables replaced the tokens in TS and are re-exported for use in TS.
- One source of truth for OpenAPI: Swagger PHP attributes (`#[OA\Post]` etc.) and DTOs.
  - The backend serves the OpenAPI JSON at `http://127.0.0.1:8080/api/doc.json`. Frontend types are generated from it into `src/api/schema.d.ts` and used by `openapi-fetch` for compile-time type safety.
- Database schema is generated from Doctrine ORM entities. For a preview app it's easier to update the schema on startup than to use migrations.
- Completing/reopening a todo is pessimistic: wait for the PATCH, then refetch.
  On failure, keep the old state and show an error. This avoids rollback logic.
- React state: Zustand was considered. As the task logic is pretty straightforward, we skipped Context for tasks too and just used hooks.
- Tests and validations
  - Backend is covered by PHPUnit unit tests and Jest integration tests
  - Frontend is unit-tested (not exhaustively) with Jest
  - Jest FE tests run in GitHub Actions
  - Playwright was also considered for E2E regression tests. Skipped due to extra overhead.
  - PHP static analysis would be a nice addition in the future.
