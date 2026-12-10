# australproject/design-nginx

Nginx image of **[design.austral.dev](https://design.austral.dev)**, the Storybook of the Austral design system. It serves the **static Storybook** as the home page, the built design system (`/build`) and the assets of the bundles, and sends the other requests (rendering of the Twig components) to the PHP-FPM container.

- Source: [austral-project/design.austral.dev](https://github.com/austral-project/design.austral.dev) (`Dockerfile`, target `nginx`)
- Base image: [australproject/nginx:1.28](https://hub.docker.com/r/australproject/nginx)
- Paired with: [australproject/design-php](https://hub.docker.com/r/australproject/design-php), same tag
- Stories: kept in [austral/design-bundle](https://github.com/austral-project/design-bundle) (`storybook/`)

No Node.js runs in production: the Storybook is built when the image is built (`npm run build-storybook`). Its calls to `/_storybook/render` and `/storybook/*` reach the same nginx, which passes them to PHP.

## Tags

| Tag | Built from |
|-----|------------|
| `4.x-dev` | Every push on the `4.x` branch |
| `4.0.0`, `4.0`, `latest` | Release tags (`v4.0.0`) |
| `4.0.0-beta.1`… | Pre-release tags, no `latest` |

Always use the same tag for `design-nginx` and `design-php`.

## Configuration

The settings are those of [australproject/nginx](https://github.com/austral-project/docker-nginx). The main ones:

| Variable | Default | Purpose |
|----------|---------|---------|
| `FASTCGI_PASS` | `php:9900` | PHP-FPM service, `host` or `host:port` |
| `HTTPS` | `on` | Behind a TLS proxy (Traefik…) |
| `X_FRAME_OPTIONS` | `SAMEORIGIN` | Set by this image (`DENY` in australproject/nginx): the stories are shown in an iframe of the same site |

The home page of the Storybook is set by `/overrides/server.d/storybook.conf` (from `docker/nginx/storybook.conf` of the source repository).

See [australproject/design-php](https://hub.docker.com/r/australproject/design-php) for a Docker Compose example.

## License

MIT. Austral is sponsored by [Yipikai Studio](https://yipikai.studio).
