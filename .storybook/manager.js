/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { addons } from "@storybook/manager-api";
import audience from "./audience";
import { managerDark } from "./theme";

// The interface of the Storybook is always dark (the theme of the toolbar changes the docs and the stories only): its
// theme (theme.js), and the class austral-dark on the html for the dark rules of design-bundle
// (assets/styles/storybook/_manager.scss).
document.documentElement.classList.add("austral-dark");

addons.setConfig({
  theme: managerDark
});

audience();
