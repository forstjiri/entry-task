FROM php:8.6.0-cli-alpine3.25

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

CMD ["php", "-S", "0.0.0.0:8080", "-t", "public", "public/index.php"]
