# Austral Design

[![Image](https://github.com/austral-project/design.austral.dev/actions/workflows/image.yml/badge.svg?branch=4.x)](https://github.com/austral-project/design.austral.dev/actions/workflows/image.yml)
[![Docker](https://img.shields.io/docker/v/australproject/design-php?label=docker&sort=semver)](https://hub.docker.com/r/australproject/design-php)
[![PHP](https://img.shields.io/badge/php-%E2%89%A5%208.4-777bb4)](https://www.php.net/releases/8.4/)
[![Symfony](https://img.shields.io/badge/symfony-7.4-black)](https://symfony.com/releases/7.4)
[![License](https://img.shields.io/github/license/austral-project/design.austral.dev)](LICENSE)

Storybook of the Austral design system, online at [design.austral.dev](https://design.austral.dev). This project only
hosts the stories: they are kept in [austral/design-bundle](https://github.com/austral-project/design-bundle)
(`storybook/`), and this application renders their Twig components.

> This project is part of [Austral](https://github.com/austral-project), a modular back office and CMS for Symfony.

## Contents

- `.storybook/`: configuration of Storybook (`@sensiolabs/storybook-symfony-webpack5`), stories read in
  `vendor/austral/design-bundle/storybook`.
- `webpack.config.mjs`: own Encore build of the design system (`configureAustralDesign()` of design-bundle), entry `app`.
- `src/Controller/StorybookController.php`: routes called by the stories (`config/routes/storybook.yaml`):
  - `POST /storybook/render/{component}`: renders a Twig component (`Iframe`: a page in an iframe);
  - `GET /storybook/page/{pagename}`: renders `templates/storybook/pages/<pagename>.html.twig`;
  - `GET /storybook/audience`: the key of Plausible, or no content (see [Audience](#audience));
  - `GET /storybook/latest/{file}`: displays a file of the build;
  - `GET /storybook/download/{file}`: downloads a file of the build, or the whole build (`zip`).
- `assets/export/*.json`: exports read by the helpers of the stories (colors, fonts, pictos, illustrations).
- `Dockerfile`: production images, built and pushed to Docker Hub by `.github/workflows/image.yml`:
  - [`australproject/design-php`](https://hub.docker.com/r/australproject/design-php): PHP-FPM, the application
    rendering the Twig components;
  - [`australproject/design-nginx`](https://hub.docker.com/r/australproject/design-nginx): the public folder, with the
    static Storybook (`npm run build-storybook`) as the home page (`docker/nginx/storybook.conf`).
  austral/design-bundle is installed from source (`preferred-install` in `composer.json`): its `storybook/` folder is
  not in the Composer archive.

## Commands

```bash
npm run build            # Encore build (public/build)
npm run storybook        # Storybook dev server on port 6006
npm run build-storybook  # static Storybook (storybook-static/)
```

## Audience

The visits are counted by [Plausible](https://plausible.io), without cookie, only with `PLAUSIBLE_KEY`: the key of its script, `pa-...`
in `https://plausible.io/js/pa-....js`. It is empty in the repository, and no script is then loaded. Set it in the environment of the
PHP container, on the production only: the Storybook is static, its interface asks PHP for the key (`.storybook/audience.js`).

A page of the Storybook is only a parameter (`?path=/docs/...`), that Plausible does not read. Each page is therefore sent with its
own address, e.g. `/docs/components-avatar--documentation`.

## Contributing

Contributions are welcome: see the [contributing guide](https://github.com/austral-project/.github/blob/master/CONTRIBUTING.md). To report a security issue, follow the [security policy](https://github.com/austral-project/.github/blob/master/SECURITY.md).

## License

MIT, see [LICENSE](LICENSE).

## Credits

Created by [Matthieu Beurel](https://www.mbeurel.com). Sponsored by [Yipikai Studio](https://yipikai.studio).
