.PHONY: fresh-dev composer-install

fresh-dev:
	@test -e .env || cp .env.template .env
	docker compose down --volumes
	$(MAKE) composer-install
	docker compose up --wait db
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose run --rm --no-deps backend php bin/console doctrine:schema:create --no-interaction
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose up -d --build --force-recreate --remove-orphans --wait

composer-install:
	@test -e .env || cp .env.template .env
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose run --rm --build --no-deps backend composer install --no-interaction
