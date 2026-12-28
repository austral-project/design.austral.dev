/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

// @ts-ignore
import fs from "node:fs";
// @ts-ignore
import path from "node:path";
// @ts-ignore
import webpack from "webpack";
import type { StorybookConfig } from "@sensiolabs/storybook-symfony-webpack5";

// The stories are kept in design-bundle (storybook/): this project only hosts them.
const DESIGN_BUNDLE = path.resolve(__dirname, "../vendor/austral/design-bundle");
const DESIGN_ASSETS = path.join(DESIGN_BUNDLE, "assets");
const PROJECT_ROOT = path.resolve(__dirname, "..");

/**
 * The CSS files of the entry "storybook-manager" of the Encore build (public/build/entrypoints.json, the names are
 * versioned), read when the Storybook starts or is built: build the assets before. None without build.
 */
function managerStyles(): string[] {
  try {
    const entrypoints = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, "public/build/entrypoints.json"), "utf8"));
    return entrypoints.entrypoints?.["storybook-manager"]?.css ?? [];
  }
  catch (error) {
    return [];
  }
}

const config: StorybookConfig = {
  stories: [
    "../vendor/austral/design-bundle/storybook/**/*.mdx",
    "../vendor/austral/design-bundle/storybook/**/*.stories.@(js|ts)"
  ],
  addons: [
    "@storybook/addon-webpack5-compiler-swc",
    "@storybook/addon-links",
    "@storybook/addon-a11y",
    "@storybook/addon-essentials"
  ],
  docs: {
    defaultName: "Documentation"
  },
  webpackFinal: async (config) => {
    config.resolve = config.resolve ?? {};

    // Same aliases as configureAustralDesign() (encore.mjs of design-bundle): the theme of the project first.
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      "@austral/design/styles/theme": [path.join(PROJECT_ROOT, "assets/theme"), path.join(DESIGN_ASSETS, "styles/theme")],
      "@austral/design": DESIGN_ASSETS
    };

    // Keep the vendor/ paths of the symlinked bundles: the helpers of the stories read the exports of the project
    // (assets/export/*.json) by a path relative to vendor/austral/design-bundle/storybook.
    config.resolve.symlinks = false;

    // The packages imported by the design system are installed in the node_modules of the project.
    config.resolve.modules = [path.join(PROJECT_ROOT, "node_modules"), "node_modules"];

    // Constants of the design system, defined by configureAustralDesign() for the Encore build.
    config.plugins = config.plugins ?? [];
    config.plugins.push(new webpack.DefinePlugin({
      __DEBUG__: JSON.stringify(process.env.NODE_ENV !== "production"),
      __DEBUG_CONTEXT__: JSON.stringify(false)
    }));

    config.output = {
      ...config.output,
      uniqueName: "austral-storybook",
      chunkLoadingGlobal: "webpackChunkAustralStorybook"
    };

    return config;
  },
  managerHead: (head) => `
    ${head}
    <link rel="icon" type="image/png" href="/bundles/australdesign/images/logo.png">
    ${managerStyles().map((href) => `<link rel="stylesheet" href="${href}">`).join("\n    ")}
  `,
  framework: {
    name: "@sensiolabs/storybook-symfony-webpack5",
    options: {
      symfony: {
        // Service nginx of the stack (deploy/docker-compose.yml)
        server: "http://nginx",
        proxyPaths: [
          "/build",
          "/bundles",
          "/images",
          '/storybook-austral',
          "/storybook",
          "/_wdt",
          "/_profiler"
        ],
        additionalWatchPaths: [
          "public/build/manifest.json"
        ]
      }
    }
  }
};

export default config;
