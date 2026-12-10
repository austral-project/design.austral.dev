/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { Config, Loader } from "@austral/design";
import "@austral/design/styles/app.scss";
import "./app.scss";

// No Mercure server here; the Storybook module only runs inside the Storybook (window.STORYBOOK, set in
// .storybook/preview.tsx and templates/bundles/StorybookBundle/preview.html.twig).
Config.disableModule("Mercure");
if (window.STORYBOOK === undefined)
{
  Config.disableModule("Storybook");
}

let isLoading = false;
window.addEventListener("DOMContentLoaded", () => {
  if (isLoading === false)
  {
    isLoading = true;
    Loader.initialize();
  }
});
