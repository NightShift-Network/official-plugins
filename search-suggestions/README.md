# NightShift Search Suggestions

Suggests searches as you type in the address bar or the home page search box. For example, "is there wa" can suggest "is there water on mars".

## Using it

- Up to 8 suggestions appear under the box.
- Up and Down arrows move through them, Enter searches the highlighted one, and Escape closes the list. Clicking also works.
- Picks are searched with the search engine chosen in NightShift Settings. Suggestions always come from DuckDuckGo.

## Requirements

The NightShift server must provide `POST /api/suggest` (see `server.js` in NightShift-source). On a server without it, no list appears. Restart the server after updating it.

## Privacy

- What you type as a search is sent to your NightShift server, and from there to DuckDuckGo, before you press Enter.
- DuckDuckGo sees the server's IP address, not your browser's. If the server runs on your own computer, these are usually the same public address.
- The server's request to DuckDuckGo goes out directly. It does not use the browser transport or Tor.
- Nothing is sent while the text looks like an address: it starts with `http://`, `https://`, `about:` or `nightshift:`, is a host name or IP, or is a single word containing `.`, `/`, `:` or `@`.
- To stop sending, disable the plugin at `nightshift://plugins` and reload.

## Limits

- Suggestions that look like addresses (such as `node.js`) are left out, because NightShift would open them instead of searching.
- Suggestions are limited to 200 characters of input.
