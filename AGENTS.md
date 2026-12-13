# Working on Zentask

See [README.md](README.md) for startup. Keep `docker compose up` working on a clean clone.

- `src/` — React UI. Compare UI changes with `prototype/index.html` and reuse `src/design_components/` and `src/theme/tokens.module.css`.
- `backend/app/` — Symfony API. Controllers and DTOs define the live OpenAPI contract.
- `src/api/` — shared client and generated types. Never edit `schema.d.ts` by hand.

## Rules

- Authenticate with the HttpOnly session cookie. Never store tokens in `localStorage`.
- Before each API write, fetch `GET /api/auth/csrf` in the same session and send `X-CSRF-Token`. Reject invalid tokens with JSON `403` before side effects, including login and logout.
- Scope every todo query to the current user. Return `404` for another user's task.
- Generate sequential keys per user in PHP. Lock the owner row and persist the counter and task together. Never reuse keys or use database sequences, triggers or auto-increment for them.
- Do not commit unless asked. Report which checks ran and any failures.

## Verification

**Frontend:** `npm run lint && npm run format:check && npm run typecheck && npm test`.
Check loading, error and success states for changed flows.

**Backend:** use a disposable checkout without a local `.env`, a unique Compose project
and unused ports. HTTP tests create users and tasks. For concurrent writes, set
`PHP_CLI_SERVER_WORKERS=4` in the disposable checkout's `.env`.

```sh
export COMPOSE_PROJECT_NAME=zentask-test-$$ BACKEND_PORT=18171 FRONTEND_PORT=15171 DB_PORT=15471
docker compose up -d --wait
docker compose exec -T backend php bin/console lint:container
docker compose exec -T backend php bin/console doctrine:schema:validate
docker compose exec -T backend composer test
API_URL=http://127.0.0.1:18171 FRONTEND_URL=http://127.0.0.1:15171 npm run test:integration
npm run openapi:check -- http://127.0.0.1:18171/api/doc.json
docker compose down --volumes
```

If the contract changed, run `npm run openapi:generate -- http://127.0.0.1:18171/api/doc.json`
before the schema check and include the regenerated types. Run both sets of checks
for cross-stack changes. Always tear down the disposable project, even after failure.
Never run `make fresh-dev` against a developer's database: it deletes the volume.
