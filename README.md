# Official NightShift Plugin Store

This store uses an indexed layout. The root `plugin.json` names the store and lists each plugin directory in its `plugins` array. Each listed directory contains its own `plugin.json` and the assets declared by that manifest.

## Plugins

- **NightShift Ad Blocker** — `ad-blocker/`
- **NightShift Interface Customization** — `interface-customization/`
- **NightShift Page Zoom** — `page-zoom/`
- **NightShift Night Pages** — `night-pages/`
- **NightShift Quick Notes** — `quick-notes/`
- **NightShift Reader Mode** — `reader-mode/`
- **NightShift Cookie Banner Hider** — `cookie-banner-hider/`
- **NightShift Clean Link Copy** — `clean-link-copy/`
- **NightShift Onion Location** — `onion-location/`
- **NightShift Search Suggestions** — `search-suggestions/`
- **NightShift Browser Look** — `browser-look/`

Interface Customization adds a compact layout toggle and a color theme selector in the plugin's Settings panel at `nightshift://plugins`. The selected theme also applies to the sidebar, homepage, internal pages, and Interactive Entertainment page. See [interface-customization/README.md](interface-customization/README.md) for instructions on developing and checking themes.

Page Zoom resizes website content and remembers a level for each site. Night Pages darkens light websites with a color filter. Quick Notes adds a scratchpad saved on the current device. Each adds a button beside Settings; see [page-zoom/README.md](page-zoom/README.md), [night-pages/README.md](night-pages/README.md), and [quick-notes/README.md](quick-notes/README.md) for storage details and limits.

Reader Mode adds a button beside Settings that shows the active article in a clean, themed reading view. Clean Link Copy adds a button that copies the active address without common tracking parameters. Onion Location adds a button only on pages that advertise a Tor `.onion` mirror and copies that address. Cookie Banner Hider adds no button; it hides banners from common consent platforms without answering them, and its Settings panel lists sites to leave alone. See [reader-mode/README.md](reader-mode/README.md), [clean-link-copy/README.md](clean-link-copy/README.md), [cookie-banner-hider/README.md](cookie-banner-hider/README.md), and [onion-location/README.md](onion-location/README.md).

Search Suggestions completes searches as you type in the address bar or home page search box. It sends that text through your NightShift server to DuckDuckGo and needs a server with `/api/suggest`; see [search-suggestions/README.md](search-suggestions/README.md).

Browser Look can restyle NightShift to look like Firefox or Chromium, and is off until you choose a style; see [browser-look/README.md](browser-look/README.md).

Find in page is built into NightShift (Ctrl/Command+F) and does not need a plugin.

## Adding a plugin

Create a direct child directory with a safe, descriptive name, then place the plugin's `plugin.json`, script, stylesheet, and any other assets inside it. Add that directory name to the root index's `plugins` array. Keep manifest asset paths relative to the plugin directory. Do not add hidden directories, nested paths, or folders that do not contain plugins to the index.

## Directory Structure & Architecture

Our extension store is organized into modular plugin directories managed by a central index:

* **`plugin.json`** — The master store index containing the array of all available child plugins.
* **`README.md`** — The main user-facing store overview, explaining how the catalog is indexed and how to contribute new plugins.
* **`ad-blocker/`** — Contains the NightShift Ad Blocker implementation, including its manifest, script, stylesheet, and `AD-BLOCKER.md` notes.
* **`interface-customization/`** — Defines the NightShift Interface Customization tool via `plugin.json`, `plugin.js`, `plugin.css`, and a dedicated `README.md` detailing its compact-layout toggle.
* **`page-zoom/`**, **`night-pages/`**, **`quick-notes/`**, **`reader-mode/`**, **`clean-link-copy/`**, **`onion-location/`**, **`search-suggestions/`**, **`browser-look/`** — Each contains a manifest, script, stylesheet, and `README.md` for that plugin.
* **`cookie-banner-hider/`** — Contains a manifest, script, and `README.md`; it injects its page rules from the script and has no stylesheet.
* **`.gitignore`** — Excludes local environment files, logs, machine-specific files, and optional tool output.
* **`.gitattributes`** — Ensures consistent text file normalization using LF line endings.


### Plugin Authoring Guidelines

Every individual plugin is powered by a `plugin.json` manifest utilizing the following structure:

* **Required fields:** A unique, stable **`id`** (adhering to the loader's character and length constraints) and a human-readable **`name`**.
* **Optional metadata:** **`description`** and **`version`**.
* **Optional assets:** **`script`** and **`styles`** file paths, which are resolved relative to the directory containing that specific plugin's manifest.

## Ad blocker behavior and limits

The ad blocker applies conservative cosmetic filtering in accessible proxied pages. It hides embedded frames from a short list of common advertising networks and elements with explicit ad labels or common Google ad markup. It watches accessible documents for newly inserted matching elements.

It does not cancel requests or filter scripts, and matching content may have downloaded before being hidden. It cannot reliably inspect cross-origin frames. First-party ads, video ads, sponsored search results, and ads without recognizable markup may remain. Narrow selectors can still hide ordinary content if a site uses one of those ad labels. Disable the ad blocker at `nightshift://plugins` if a page layout is affected; reload to apply the change.

See [ad-blocker/AD-BLOCKER.md](ad-blocker/AD-BLOCKER.md) and [interface-customization/README.md](interface-customization/README.md) for plugin details.
