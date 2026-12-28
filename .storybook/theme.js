/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { create } from "@storybook/theming";

// Themes of the Storybook, close to doc.austral.dev: the colors of the light and dark themes of the design system
// (design-bundle assets/styles/theme/colors), its font Poppins (loaded in the manager by the entry storybook-manager,
// in the docs by the design system). The manager has no CSS variable of the design system: the values are copied here,
// change them with the colors of the design system.
const FONT = "\"Poppins\", sans-serif";
const FONT_CODE = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const BRAND = "<span class=\"austral-brand\"><img src=\"/bundles/australdesign/images/logo-with-text.svg\" alt=\"Austral\"><span class=\"austral-brand-name\">Design</span><span class=\"austral-brand-version\">4.0</span></span>";

// Interface of the Storybook (sidebar, toolbar) in the light theme of the toolbar, as the documentation (the dark one:
// managerDark below, chosen by manager.js). The rules that the theme cannot give
// (titles of the groups, current item, brand) are in design-bundle assets/styles/storybook/_manager.scss.
export default create({
  base: "light",
  brandTitle: BRAND,
  // No image: the title (HTML) is the brand
  brandImage: null,
  brandUrl: "https://austral.dev",
  brandTarget: "_blank",
  fontBase: FONT,
  fontCode: FONT_CODE,
  colorPrimary: "#000000",
  colorSecondary: "#264B80",
  appBg: "#FFFFFF",
  appContentBg: "#FFFFFF",
  appPreviewBg: "#FFFFFF",
  appBorderColor: "#EBEBEB",
  appBorderRadius: 6,
  textColor: "#000000",
  textInverseColor: "#FFFFFF",
  textMutedColor: "#6B6B6B",
  barBg: "#FFFFFF",
  barTextColor: "#545454",
  barHoverColor: "#264B80",
  barSelectedColor: "#264B80",
  buttonBg: "#FFFFFF",
  buttonBorder: "#D6D6D6",
  booleanBg: "#E9EDF3",
  booleanSelectedBg: "#FFFFFF",
  inputBg: "#FFFFFF",
  inputBorder: "#D6D6D6",
  inputTextColor: "#000000",
  inputBorderRadius: 6
});

// Docs pages in the theme of the toolbar (preview.tsx): the font and the colors of the design system
export const docsLight = create({
  base: "light",
  fontBase: FONT,
  fontCode: FONT_CODE,
  colorPrimary: "#000000",
  colorSecondary: "#264B80",
  appContentBg: "#FFFFFF",
  appBorderColor: "#EBEBEB",
  appBorderRadius: 6,
  textColor: "#000000",
  textMutedColor: "#6B6B6B"
});

export const docsDark = create({
  base: "dark",
  fontBase: FONT,
  fontCode: FONT_CODE,
  colorPrimary: "#F0F6FC",
  colorSecondary: "#79B8FF",
  appContentBg: "#0F1419",
  appBorderColor: "#30363D",
  appBorderRadius: 6,
  textColor: "#F0F6FC",
  textMutedColor: "#9198A1"
});

// Interface of the Storybook in the dark theme of the toolbar (manager.js): the dark colors of the design system
export const managerDark = create({
  base: "dark",
  brandTitle: BRAND,
  // No image: the title (HTML) is the brand
  brandImage: null,
  brandUrl: "https://austral.dev",
  brandTarget: "_blank",
  fontBase: FONT,
  fontCode: FONT_CODE,
  colorPrimary: "#F0F6FC",
  colorSecondary: "#79B8FF",
  appBg: "#0F1419",
  appContentBg: "#0F1419",
  appPreviewBg: "#0F1419",
  appBorderColor: "#30363D",
  appBorderRadius: 6,
  textColor: "#F0F6FC",
  textInverseColor: "#0F1419",
  textMutedColor: "#9198A1",
  barBg: "#0F1419",
  barTextColor: "#B7BDC8",
  barHoverColor: "#79B8FF",
  barSelectedColor: "#79B8FF",
  buttonBg: "#151B23",
  buttonBorder: "#30363D",
  booleanBg: "#151B23",
  booleanSelectedBg: "#212830",
  inputBg: "#151B23",
  inputBorder: "#30363D",
  inputTextColor: "#F0F6FC",
  inputBorderRadius: 6
});
