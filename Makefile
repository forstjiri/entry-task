.PHONY: fresh-dev composer-install run-all-validations

fresh-dev:
	docker compose down --volumes
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose up -d --build --force-recreate --remove-orphans --wait

composer-install:
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose run --rm --build --no-deps backend composer install --no-interaction

run-all-validations:
	docker compose exec -T frontend npm run lint
	docker compose exec -T frontend npm run format:check
	docker compose exec -T frontend npm run typecheck
	docker compose exec -T frontend npm test
	docker compose exec -T backend php bin/console lint:container
	docker compose exec -T backend php bin/console doctrine:schema:validate
	docker compose exec -T backend composer test
	docker compose exec -T frontend npm run openapi:check -- http://backend:8080/api/doc.json
