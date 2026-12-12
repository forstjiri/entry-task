.PHONY: fresh-dev composer-install

fresh-dev:
	docker compose down --volumes
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose up -d --build --force-recreate --remove-orphans --wait

composer-install:
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose run --rm --build --no-deps backend composer install --no-interaction
