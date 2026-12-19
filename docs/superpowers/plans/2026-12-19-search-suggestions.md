# Search Suggestions Implementation Plan

**Goal:** Web search autocomplete under NightShift's address bar and home search box.
**Architecture:** `POST /api/suggest` in NightShift-source `server.js` asks DuckDuckGo; the `search-suggestions` plugin draws the dropdown.
**Spec:** ../specs/2026-12-19-search-suggestions-design.md

## Global Constraints
- Nothing is sent while the input looks like a web address. Up to 8 suggestions. Local changes only, no commits or pushes.

## Review Focus
Partial addresses; a slow old reply arriving late; DuckDuckGo down; suggestion that looks like an address; Escape also triggering app shortcuts.

## Task 1: endpoint
- [ ] `POST /api/suggest` `{q}` -> `{suggestions: string[]}`; empty/over 200 chars/upstream failure -> `[]`; 3 s timeout. POST so reverse-proxy logs do not record typing.
- [ ] Document in NightShift-source README.md and AGENTS.md.

## Task 2: plugin
- [ ] `search-suggestions/{plugin.json,plugin.js,plugin.css,README.md}`, listed in root `plugin.json`, store README.md and AGENTS.md.
- [ ] Arrows, Enter, click, Escape; 150 ms debounce; stale replies ignored.

## Verification
Headless Chromium against a local server covering every Review Focus line; store manifest check; `node --check`.
