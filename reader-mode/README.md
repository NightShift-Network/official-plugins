# NightShift Reader Mode

Adds a book button beside Settings that shows the active website's main article in a clean reading view: one column of text in a serif font, using the current NightShift theme colors. Press the button again, choose **Close reader**, or press Escape inside the view to return to the page. The button is disabled on the homepage and internal pages, and is highlighted while the reader view is open.

## How it works

The plugin finds the element holding the most paragraph text, preferring a surrounding `<article>`, and copies it into an overlay inside the page. Scripts, forms, embedded frames, navigation, sidebars, and elements named like share buttons, related links, comments, newsletter boxes, or ads are left out, and the page's own styling is removed. The page title is added when the article has no main heading. The page underneath is unchanged and keeps its scroll position.

The reader view covers only the website area. Browser controls stay in place. It stores nothing; following a link or reloading closes it. When Night Pages is on, the reader view uses its own dark colors instead of the Night Pages filter.

## Limits

- Pages without enough paragraph text, such as home pages, search results, and web apps, show "No article found on this page".
- Detection is a heuristic. It can include extra page sections or miss parts of an article split across several containers.
- Lazy-loaded images that have not loaded yet, embedded videos and tweets, interactive charts, and SVG graphics are not shown.
- Paywalled or collapsed text that the page has not loaded is not revealed.
- Interactive Entertainment is a separate page and is not affected.
