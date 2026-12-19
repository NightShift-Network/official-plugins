# Search Suggestions: design (approved 2026-12-19)

## Intent
Typing "is there wa" shows completions such as "is there water on mars", as search engines do.

## Goals
- Dropdown under the address bar and the home page search box, up to 8 suggestions.
- Arrows + Enter or click to pick; Esc closes. A pick is searched with the chosen search engine.

## Non-goals
- History or bookmark suggestions. Other suggestion providers.

## Constraints
- Nothing is sent while the input looks like a web address.
- Typed search text goes to DuckDuckGo (via the NightShift server) before Enter. Disabling the plugin stops it.
- Local changes only: nothing is pushed.

## Approaches
1. **Chosen:** server endpoint in NightShift-source plus a plugin. The browser never contacts DuckDuckGo.
2. Plugin only, loading the reply as a script: third-party code would run in the app page. Rejected.
3. Local history/bookmarks only: does not give web completions. Rejected.
