FROM php:8.6.0-cli-alpine3.25

COPY --from=ghcr.io/mlocati/php-extension-installer:2.13.4 /usr/bin/install-php-extensions /usr/local/bin/

RUN install-php-extensions pdo_pgsql mbstring
RUN apk add --no-cache su-exec

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
