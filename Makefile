.PHONY: fresh-dev

fresh-dev:
	LOCAL_UID=$$(id -u) LOCAL_GID=$$(id -g) docker compose up -d --build --force-recreate --remove-orphans
