/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import fs from "node:fs";
import path from "node:path";
import Encore from "@symfony/webpack-encore";
// Own build of the design system for the Storybook: no admin here, only configureAustralDesign() of design-bundle.
import configureAustralDesign from "./vendor/austral/design-bundle/encore.mjs";

if (!Encore.isRuntimeEnvironmentConfigured())
{
  Encore.configureRuntimeEnvironment(process.env.NODE_ENV || "dev");
}

// Images of design-bundle (public/images) shown in Guidelines/Illustrations, after the logo of the Storybook. The
// collections of flags and mime types are not listed here. category: title of the group in the Storybook, background
// "dark" for a light image.
const IMAGES = "/bundles/australdesign/images";
const illustrations = [
  { url: `${IMAGES}/logo.svg`, category: "Logos" },
  { url: `${IMAGES}/logo.png`, category: "Logos" },
  { url: `${IMAGES}/logo-app.svg`, category: "Logos" },
  { url: `${IMAGES}/logo-app.png`, category: "Logos" },
  { url: `${IMAGES}/logo-with-text.svg`, category: "Logos" },
  { url: `${IMAGES}/logo-with-text.png`, category: "Logos" },
  { url: `${IMAGES}/avatar.svg`, category: "Avatars" },
  { url: `${IMAGES}/avatar.png`, category: "Avatars" },
  { url: `${IMAGES}/austral.jpg`, category: "Pictures" },
  { url: `${IMAGES}/admin/img-file.svg`, category: "Administration", background: "dark" },
  { url: `${IMAGES}/admin/img-folder.svg`, category: "Administration", background: "dark" },
  { url: `${IMAGES}/admin/picto/delete.svg`, category: "Administration", background: "dark" },
  { url: `${IMAGES}/admin/picto/success.svg`, category: "Administration", background: "dark" },
  ...tilePictos()
];

/**
 * tilePictos
 * The tile pictos of design-bundle (public/images/tile-picto/<color>/*.svg), a category per color, on a dark
 * background: their white parts would not show on a light one.
 *
 * @return {Array<{url: string, category: string, background: string}>}
 */
function tilePictos()
{
  const folder = path.resolve("vendor/austral/design-bundle/public/images/tile-picto");
  return fs.readdirSync(folder).sort().flatMap((color) =>
    fs.readdirSync(path.join(folder, color))
      .filter((file) => file.endsWith(".svg"))
      .sort()
      .map((file) => ({ url: `${IMAGES}/tile-picto/${color}/${file}`, category: `Tile picto – ${color}`, background: "dark" }))
  );
}

configureAustralDesign(Encore, { exports: true, illustrations: illustrations })
  .setOutputPath("public/build/")
  .setPublicPath("/build")
  // Entry "app" read by templates/bundles/StorybookBundle/preview.html.twig and templates/storybook/page.html.twig
  .addEntry("app", "./assets/app.js")
  // Entry "storybook-manager": the interface of the Storybook (sidebar, brand, font), linked by .storybook/main.ts
  .addStyleEntry("storybook-manager", "./assets/storybook-manager.scss")
  .splitEntryChunks()
  .enableSingleRuntimeChunk()
  .cleanupOutputBeforeBuild()
  .enableSourceMaps(!Encore.isProduction())
  .enableVersioning();

const config = await Encore.getWebpackConfig();

// The packages imported by the design system are installed in the node_modules of the project: look there first,
// also when the bundles are symlinked (Composer "path" repository).
config.resolve.modules = [path.resolve("node_modules"), "node_modules"];
config.output.uniqueName = "austral-design";
config.output.chunkLoadingGlobal = "webpackChunkAustralDesign";

export default config;
