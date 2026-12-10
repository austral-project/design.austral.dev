/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { addons } from "@storybook/manager-api";
import theme from "./theme";

addons.setConfig({
  theme
});
