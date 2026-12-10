# Production images of design.austral.dev, on the Austral images (https://github.com/austral-project/docker-php,
# https://github.com/austral-project/docker-nginx), same model as austral/skeleton:
#
#   docker build --target php   -t australproject/design-php   .
#   docker build --target nginx -t australproject/design-nginx .
#
# The Storybook is built as static files (storybook-static/) and copied in public/: nginx serves it, PHP only renders
# the Twig components called by the stories (/storybook/*, /_storybook/*). No Node.js in production.
# Built and pushed by .github/workflows/image.yml. No secret in the images: they are given at runtime.

ARG PHP_IMAGE=australproject/php:8.4
ARG NGINX_IMAGE=australproject/nginx:1.28

# ---------- PHP dependencies (no dev) ----------
FROM ${PHP_IMAGE} AS vendor
ENV APP_ENV=prod APP_DEBUG=0 COMPOSER_ALLOW_SUPERUSER=1
WORKDIR /home/www-data/website
# git: austral/design-bundle is installed from source ("preferred-install" of composer.json), its stories
# (storybook/) being excluded from the Composer archive by its .gitattributes
RUN apk add --no-cache git
# Dependencies first, for the Docker cache: they change less often than the code
COPY composer.json composer.lock symfony.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-interaction --no-progress \
  && rm -rf vendor/austral/design-bundle/.git
COPY . .
RUN composer dump-autoload --no-dev --classmap-authoritative \
  && php bin/console assets:install public --no-debug

# ---------- Design system and static Storybook ----------
# PHP and Node.js in the same stage: the Storybook framework of sensiolabs/storybook-bundle runs bin/console
# (storybook:generate-preview), and the stories are read in vendor/austral/design-bundle.
FROM vendor AS assets
ENV STORYBOOK_DISABLE_TELEMETRY=1
RUN apk add --no-cache nodejs npm
RUN npm ci \
  && npm run build \
  && npm run build-storybook -- --output-dir storybook-static

# ---------- PHP-FPM ----------
FROM ${PHP_IMAGE} AS php
ENV APP_ENV=prod APP_DEBUG=0
WORKDIR /home/www-data/website
COPY --from=vendor --chown=www-data:www-data /home/www-data/website ./
COPY --from=assets --chown=www-data:www-data /home/www-data/website/public/build ./public/build
COPY --from=assets --chown=www-data:www-data /home/www-data/website/storybook-static/ ./public/
RUN mkdir -p var && chown -R www-data:www-data var
# Build metadata (not secret), given by the Image workflow; defaults for a plain local "docker build". At the end of
# the stage: a new value only rebuilds this layer.
ARG BUILD_DATE="unknown"
ARG BUILD_VERSION="local"
ARG BUILD_BRANCH="local"
ARG BUILD_COMMIT="local"
ENV BUILD_DATE=${BUILD_DATE} \
    BUILD_VERSION=${BUILD_VERSION} \
    BUILD_BRANCH=${BUILD_BRANCH} \
    BUILD_COMMIT=${BUILD_COMMIT}
CMD ["php-fpm"]

# ---------- Nginx: the public folder only ----------
FROM ${NGINX_IMAGE} AS nginx
WORKDIR /home/www-data/website
COPY --from=php /home/www-data/website/public ./public
# "/" serves the index.html of the Storybook instead of the front controller of Symfony
COPY docker/nginx/storybook.conf /overrides/server.d/storybook.conf
# The Storybook shows the stories in an iframe of the same site (iframe.html): australproject/nginx sends
# X-Frame-Options: DENY by default, SAMEORIGIN still refuses any other site
ENV X_FRAME_OPTIONS=SAMEORIGIN
# Build metadata (not secret), given by the Image workflow; defaults for a plain local "docker build". At the end of
# the stage: a new value only rebuilds this layer.
ARG BUILD_DATE="unknown"
ARG BUILD_VERSION="local"
ARG BUILD_BRANCH="local"
ARG BUILD_COMMIT="local"
ENV BUILD_DATE=${BUILD_DATE} \
    BUILD_VERSION=${BUILD_VERSION} \
    BUILD_BRANCH=${BUILD_BRANCH} \
    BUILD_COMMIT=${BUILD_COMMIT}
