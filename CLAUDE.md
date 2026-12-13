# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

This repository is the official NightShift plugin store. It is installed into `NightShift-data/plugins/<store>/` and served read-only by NightShift. The NightShift source checkout lives at `../../NightShift-source`; read it for loader behavior, but don't edit it from this store (see AGENTS.md).

## Checks

There is no build, lint, or test suite. Run these checks after changes. They match what the loader accepts.

```sh
# Index + manifests: valid IDs, unique IDs, declared assets exist
node -e 'const fs=require("fs"),p=require("path");const ids=new Set();for(const d of JSON.parse(fs.readFileSync("plugin.json")).plugins){const m=JSON.parse(fs.readFileSync(p.join(d,"plugin.json")));if(!/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(m.id)||ids.has(m.id))throw "bad id "+m.id;ids.add(m.id);for(const f of [m.script,...(m.styles||[])].filter(Boolean))if(!fs.existsSync(p.join(d,f)))throw "missing "+d+"/"+f;console.log("ok",d)}'

node --check <plugin>/plugin.js
```

Runtime behavior can only be verified by loading the store in a running NightShift (`npm start` in the source checkout, then `nightshift://plugins`).

## How the loader runs plugins

These details come from the NightShift source (`server.js` `/api/plugins`, `public/app.js` `loadEnabledPlugins`):

- The server drops a manifest **silently** if its `id` fails `/^[a-z0-9][a-z0-9._-]{0,63}$/i` or `name` isn't a string. It also drops any asset path that isn't plain relative `[A-Za-z0-9._/-]` with no `.`/`..` segments. A broken plugin just doesn't appear.
- `name` is truncated to 100 chars, `description` to 300, and `version` to 40. `styles` is optional; a script-only plugin is fine (see `cookie-banner-hider/`).
- Scripts load as classic `defer` scripts in the NightShift app page, not as modules. Every plugin is a single IIFE that runs `start()` on `DOMContentLoaded`.
- Plugins disabled at `nightshift://plugins` are skipped at load time, so enabling or disabling one takes effect after a reload.

## Shared plugin conventions

These patterns appear across the plugins and depend on NightShift app internals. Reuse them rather than inventing new ones:

- **Settings API:** `window.NightShiftPlugins` provides `getSettings(id)`, `saveSettings(id, obj)`, and `registerSettings(id, ({ container }) => …)`. Panels appear only when the manifest has `"settings": true`. Settings are stored per plugin ID inside `nightshift-plugin-settings`; always spread the existing settings when saving (`{ ...api.getSettings(id), key }`).
- **Header buttons:** insert with `settingsButton.before(button)` using classes `icon-button nightshift-plugin-action`. Each plugin's CSS repeats the same two `.topbar:has(.nightshift-plugin-action)` rules so the group stays right-aligned when only one plugin is enabled. Keep that duplication.
- **Proxied pages:** tabs are `#frames iframe.browser-frame`, and the active one has `.active`. Frame documents are same-origin and can be read or written directly. Decode the real URL from the frame's `/sj/<controller>/<frame>/<encoded>` path with `window.$scramjetController.config.codec.decode(...)`; each plugin carries its own copy of this helper.
- **Keeping frames in sync:** listen for `load` on `#frames` with capture (frame load events don't bubble), plus a 400–500 ms `setInterval` gated on `!document.hidden` for tab switches and slow pages.
- **Injecting into pages:** add a `<style id=…>` or element with a plugin-prefixed ID to the frame document, and check for that ID before adding it again.
- **Feedback:** reuse NightShift's `#toast` element by setting `textContent`, adding `show`, and removing it after about 2.3 s.
- **Theme colors:** use the app's CSS variables (`--bg`, `--panel`, `--panel-2`, `--line`, `--text`, `--soft`, `--lime`, `--font`) with hard-coded fallbacks. Interface Customization themes change these variables.
- **Plugin interactions:** Night Pages applies a filter to the page's root element. Reader Mode overrides it with `html.nightshift-reader-open:has(#nightshift-reader-root)`. Check for interactions like this when adding page-modifying plugins.
