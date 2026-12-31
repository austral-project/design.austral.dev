/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

import { addons } from "@storybook/manager-api";

/**
 * script
 * The script of Plausible, with its waiting list: the pages shown before it is loaded are kept.
 *
 * @param {string} key the key of the script (pa-...)
 *
 * @return {void}
 */
function script(key)
{
  window.plausible = window.plausible || function() { (window.plausible.q = window.plausible.q || []).push(arguments); };
  window.plausible.init = window.plausible.init || function(options) { window.plausible.o = options || {}; };
  window.plausible.init({ autoCapturePageviews: false, formSubmissions: false });

  const element = document.createElement("script");
  element.async = true;
  element.src = `https://plausible.io/js/${encodeURIComponent(key)}.js`;
  document.head.append(element);
}

/**
 * campaign
 *
 * @return {string} the parameters of the address that give the source of the visit
 */
function campaign()
{
  const parameters = [...new URLSearchParams(window.location.search)].filter(([name]) => /^(ref|source|utm_\w+)$/.test(name));

  return parameters.length > 0 ? `?${new URLSearchParams(parameters)}` : "";
}

/**
 * audience
 * Counts the pages of the Storybook with Plausible, without cookie. The address of a page is only a parameter (?path=/docs/...),
 * that Plausible does not read: each page is sent with its own address (/docs/components-avatar--documentation).
 * The key is the environment variable PLAUSIBLE_KEY of PHP; without it, nothing is loaded.
 *
 * @return {void}
 */
export default function audience()
{
  let isEnabled = false;
  let search = campaign();
  let current = null;
  let sent = null;
  const send = () => {
    if (isEnabled && current !== null && current !== sent)
    {
      window.plausible("pageview", { url: `${window.location.origin}${current}${search}` });
      sent = current;
      search = "";
    }
  };

  addons.register("austral/audience", (api) => {
    api.on("currentStoryWasSet", ({ storyId, viewMode }) => {
      current = `/${viewMode}/${storyId}`;
      send();
    });
  });
  fetch("/storybook/audience")
    .then((response) => (response.status === 200 ? response.json() : null))
    .then((data) => {
      if (data?.key)
      {
        script(data.key);
        isEnabled = true;
        send();
      }
    })
    .catch(() => {});
}
