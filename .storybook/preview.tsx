/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import React from "react";
import type { Preview } from "@sensiolabs/storybook-symfony-webpack5";
import type { LoaderFunction } from "@storybook/types";
import { Title, Subtitle, Description, Primary, Controls, Stories, DocsContainer } from "@storybook/blocks";
import type { DocsContainerProps } from "@storybook/blocks";
import { addons } from "@storybook/preview-api";
import { fetchTwigComponentHtml } from "../vendor/austral/design-bundle/storybook/_helper/renderTwig";
import { docsDark, docsLight } from "./theme";

if (typeof window !== "undefined")
{
  // @ts-ignore Read by the design system (assets/app.js, Storybook module, Select field...)
  window.STORYBOOK = true;

  // The forms of the stories are never sent (the iframe would load the action of the form): out of their markup, so
  // that the code shown in the docs stays the one to copy.
  document.addEventListener("submit", (event) => event.preventDefault(), true);
}

// After a story is rendered or its args change, the Storybook module of the design system initialises the
// components again ("storybook::refresh").
let refreshTimeout: ReturnType<typeof setTimeout> | undefined;
const refresh = () => {
  clearTimeout(refreshTimeout);
  refreshTimeout = setTimeout(() => {
    document.dispatchEvent(new CustomEvent("storybook::refresh", {}));
  }, 500);
};
const channel = addons.getChannel();
channel.on("setCurrentStory", refresh);
channel.on("storyArgsUpdated", refresh);
channel.on("globalsUpdated", refresh);

// Docs pages in the theme of the toolbar (light or dark): the theme of the docs (theme.js: the font and the colors of
// the design system) for the page, the class dark on the body for the design system. The globals are read at the opening of the page, then followed by the channel.
const ThemedDocsContainer = (props: React.PropsWithChildren<DocsContainerProps>) => {
  // @ts-ignore userGlobals: Storybook 8.2+
  const globals = props.context.store?.userGlobals?.globals ?? {};
  const [theme, setTheme] = React.useState<string>(globals.theme ?? "light");
  React.useEffect(() => {
    const onGlobals = ({ globals }: { globals: Record<string, any> }) => setTheme(globals.theme ?? "light");
    channel.on("globalsUpdated", onGlobals);
    return () => channel.off("globalsUpdated", onGlobals);
  }, []);
  React.useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <DocsContainer {...props} theme={theme === "dark" ? docsDark : docsLight}>
      {props.children}
    </DocsContainer>
  );
};

// Source of the docs: the HTML rendered by Symfony (route /storybook/render/{component}) for the stories that set
// parameters.twigTemplate.
export const loaders: LoaderFunction[] = [
  async (context) => {
    const template = context.parameters?.twigTemplate;
    if (!template)
    {
      return {};
    }
    const renderedHtml = await fetchTwigComponentHtml(template, context.args);
    context.parameters.docs = {
      ...(context.parameters.docs || {}),
      source: {
        ...(context.parameters.docs?.source || {}),
        code: renderedHtml,
        language: "html",
        type: "dynamic"
      }
    };
    return { renderedHtml };
  }
];

const preview: Preview = {
  tags: ["autodocs"],
  // Theme switch of the toolbar: the class dark on the body, as the theme of the user does in the admin.
  globalTypes: {
    theme: {
      description: "Color theme of the design system",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" }
        ],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: {
    theme: "light"
  },
  decorators: [
    (story, context) => {
      document.body.classList.toggle("dark", context.globals.theme === "dark");
      return story();
    }
  ],
  parameters: {
    viewMode: "docs",
    options: {
      storySort: {
        order: ["Introduction", "Guides", "Guidelines", "Components", "*"]
      }
    },
    a11y: {
      element: "body",
      config: {
        rules: [
          {
            id: "autocomplete-valid",
            selector: "*:not([autocomplete=\"nope\"])"
          }
        ]
      },
      options: {}
    },
    controls: {
      expanded: true,
      disableSaveFromUI: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    },
    docs: {
      container: ThemedDocsContainer,
      page: () => (
        <>
          <Title />
          <Subtitle />
          <Description />
          <Primary />
          <Controls />
          <Stories />
        </>
      )
    }
  }
};

export default preview;
