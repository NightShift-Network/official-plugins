# NightShift Onion Location

Adds a button beside Settings that appears only when the active website advertises a Tor `.onion` mirror. Click it to copy the onion address, then open it in Tor Browser. NightShift itself cannot load `.onion` addresses, so the plugin does not try to navigate to them.

Detection uses the standard `<meta http-equiv="onion-location" content="…">` tag in the page. The `Onion-Location` HTTP response header form cannot be read from the page, so sites that only send the header will not show the button. Only `http(s)` addresses ending in `.onion` are accepted; relative values resolve against the page address.

The plugin stores nothing and makes no network requests. It reads the active page's `<head>` and re-checks on page load and about every 500 ms.
