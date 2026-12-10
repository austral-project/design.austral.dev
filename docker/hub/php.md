# australproject/design-php

PHP-FPM image of **[design.austral.dev](https://design.austral.dev)**, the Storybook of the Austral design system: a small Symfony application that renders the Twig components of [austral/design-bundle](https://github.com/austral-project/design-bundle) for the stories.

- Source: [austral-project/design.austral.dev](https://github.com/austral-project/design.austral.dev) (`Dockerfile`, target `php`)
- Base image: [australproject/php:8.4](https://hub.docker.com/r/australproject/php)
- Paired with: [australproject/design-nginx](https://hub.docker.com/r/australproject/design-nginx), same tag

The image answers the requests sent by the stories (`/_storybook/render`, `/storybook/render/{component}`, `/storybook/page/{page}`) and the downloads of the build of the design system (`/storybook/latest/{file}`, `/storybook/download/{file}`). It has no database and no worker, and contains no secret.

## Tags

| Tag | Built from |
|-----|------------|
| `4.x-dev` | Every push on the `4.x` branch |
| `4.0.0`, `4.0`, `latest` | Release tags (`v4.0.0`) |
| `4.0.0-beta.1`… | Pre-release tags, no `latest` |

Always use the same tag for `design-php` and `design-nginx`: both are built from the same commit.

## Configuration

Mount a `.env.local` file on `/home/www-data/website/.env.local` (or set the same environment variables):

```dotenv
APP_ENV=prod
APP_DEBUG=0
APP_SECRET=…                          # openssl rand -hex 16
DEFAULT_URI=https://design.example.com
```

## Example

```yaml
services:
  php:
    image: australproject/design-php:4.x-dev
    volumes:
      - ./env.local:/home/www-data/website/.env.local:ro
  nginx:
    image: australproject/design-nginx:4.x-dev
    ports: ["8080:80"]
```

Then open http://localhost:8080.

## License

MIT. Austral is sponsored by [Yipikai Studio](https://yipikai.studio).
