# Zentask

A todo app built with React, TypeScript and Vite. The PHP API uses Symfony,
Doctrine ORM and PostgreSQL.

## Run with Docker Compose

From the repository root, run:

```sh
docker compose up
```

Compose installs dependencies and prepares the database. No `.env` file is required.

- [Zentask](http://localhost:5173)
- [Swagger UI](http://127.0.0.1:8080/api/doc)
- [OpenAPI JSON](http://127.0.0.1:8080/api/doc.json)

## How it works

The app and Swagger UI use a session cookie and fetch a CSRF token before each write.

Each user has a separate task counter. The API locks the user's row and saves the
new counter and task in one transaction. Deleting a task never frees its key.
To change the format of new keys (`ZEN00001` by default), override `TASK_PREFIX`
and `TASK_DIGITS` from `.env.template` in a root `.env` file.

## Tests

```sh
docker compose exec frontend npm test
docker compose exec backend composer test
```

See [AGENTS.md](AGENTS.md) for integration tests and API schema checks.

## Workflow

I used OpenCode and Zeroshot for implementation and review, then verified the main flows against the prototype in a browser.
