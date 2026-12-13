# NightShift Page Zoom

Adds a percentage button beside Settings. It opens zoom out, Reset, and zoom in controls for the active website, from 50% to 200%. Browser controls keep their size. The button is disabled on the homepage and internal pages.

Each site's level is saved under this plugin's entry in `nightshift-plugin-settings`, keyed by hostname without `www.`. While session-only history is on, new levels last only until NightShift reloads; levels saved earlier remain until cleared. **Reset all sites** in the plugin's Settings panel at `nightshift://plugins` removes them all. NightShift's Clear browsing data does not.

## Limits

Zoom uses the CSS `zoom` property on the proxied page's root element, so it needs a browser that supports it (Firefox 126 or later, Chrome, Edge, or Safari). Pages with full-height layouts or their own zoom handling may look wrong. Interactive Entertainment is a separate page and is not affected.
