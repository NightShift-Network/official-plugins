# NightShift Cookie Banner Hider

Hides cookie consent banners on websites. It is on for every website while the plugin is enabled and adds no button. To show banners on a site again, add its hostname under **Sites to leave alone** in the plugin's Settings panel at `nightshift://plugins`. Subdomains are included. The list is saved under this plugin's entry in `nightshift-plugin-settings`.

## How it works

The plugin adds a stylesheet to each accessible proxied page that hides the root elements of common consent platforms: OneTrust, Cookiebot, Quantcast Choice, Didomi, Usercentrics, TrustArc, Sourcepoint, Google Funding Choices (consent only), CookieYes, Complianz, Osano, iubenda, GDPR Cookie Compliance, Borlabs Cookie, CookieScript, HubSpot, Axeptio, tarteaucitron, Cookie Notice for WordPress, and Termly. The exact selectors are listed in `plugin.js`. It also restores scrolling when Sourcepoint or Didomi lock the page behind a banner.

It only hides banners. It never clicks Accept or Reject, sets consent cookies, or blocks consent scripts.

## Limits

- A hidden banner is unanswered. Most sites then treat non-essential cookies as declined, but some keep videos, maps, comments, or other embeds blocked until you answer. Add the site to the list, reload, and answer the banner if something is missing.
- Banners built by the site itself, or by platforms not on the list, still appear. Banners inside cross-origin frames cannot be reached.
- Some sites lock scrolling in other ways and may still not scroll while their hidden banner is waiting.
- A banner can briefly appear before the stylesheet is added. Changes to the list apply to open pages within a moment.

When adding selectors, use only IDs or classes that belong to a consent platform, and note the platform in `plugin.js` and here. Generic names such as `.cookie` or `.consent` can hide ordinary page content.
