# design.austral.dev

Storybook of the Austral design system. This project only hosts the stories: they are kept in
[austral/design-bundle](https://github.com/austral-project/design-bundle) (`storybook/`), and this application renders
their Twig components.

## Contents

- `.storybook/`: configuration of Storybook (`@sensiolabs/storybook-symfony-webpack5`), stories read in
  `vendor/austral/design-bundle/storybook`.
- `webpack.config.mjs`: own Encore build of the design system (`configureAustralDesign()` of design-bundle), entry `app`.
- `src/Controller/StorybookController.php`: routes called by the stories (`config/routes/storybook.yaml`):
  - `POST /storybook/render/{component}`: renders a Twig component (`Iframe`: a page in an iframe);
  - `GET /storybook/page/{pagename}`: renders `templates/storybook/pages/<pagename>.html.twig`;
  - `GET /storybook/latest/{file}`: displays a file of the build;
  - `GET /storybook/download/{file}`: downloads a file of the build, or the whole build (`zip`).
- `assets/export/*.json`: exports read by the helpers of the stories (colors, fonts, pictos, illustrations).
- `Dockerfile`: production images, built and pushed to Docker Hub by `.github/workflows/image.yml`:
  - `australproject/design-php`: PHP-FPM, the application rendering the Twig components;
  - `australproject/design-nginx`: the public folder, with the static Storybook (`npm run build-storybook`) as the
    home page (`docker/nginx/storybook.conf`).

## Commands

```bash
npm run build            # Encore build (public/build)
npm run storybook        # Storybook dev server on port 6006
npm run build-storybook  # static Storybook (storybook-static/)
```
