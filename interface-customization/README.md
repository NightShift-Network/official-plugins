# NightShift Interface Customization

Adds an `Aa` button beside Settings in the NightShift header. The button toggles a compact layout with shorter browser bars, a narrower sidebar, and less padding on internal pages. The choice is saved in local storage on the current device. Press the button again to restore the comfortable spacing.

The plugin's **Settings** panel at `nightshift://plugins` also offers four color themes: Night Lime (default), Ocean, Violet, and Ember. A selection applies immediately across the browser shell, sidebar, homepage, internal pages, and the separate Interactive Entertainment page. The selection is saved with NightShift's plugin settings in this browser.

The layout toggle is additive and leaves the address field, navigation buttons, tabs, and Settings control in place. Manage or disable the plugin at `nightshift://plugins`. Theme changes apply immediately; the compact layout preference applies after reload.

## Theme development

Themes are named presets. The `default` preset is Night Lime and uses NightShift's base styles. Other presets set palette variables and themed surface overrides in `plugin.css`. Keep each preset dark and maintain readable contrast for body text, muted text, borders, focus states, and the lime accent.

### Add a theme

1. Choose a short, lowercase ID using letters, numbers, and hyphens. Keep `default` reserved for Night Lime.
2. Add the ID and its display label to the `themes` list in `plugin.js`. The settings menu and saved selection validation both use this list.
3. In `plugin.css`, add a `body[data-nightshift-theme="<id>"]` palette block. Set `--bg`, `--panel`, `--panel-2`, `--line`, `--muted`, `--text`, `--soft`, and `--lime`, plus the shared surface tokens `--theme-base`, `--theme-shell`, `--theme-surface`, `--theme-raised`, `--theme-hover`, `--theme-border`, and `--theme-muted`.
4. Add the new selector to each grouped override that names the existing theme IDs. Those rules color the browser bars, sidebar, homepage, internal pages, settings and quick switcher overlays, and Entertainment surfaces. Keep the selector lists in sync so the new theme covers the whole interface.
5. In the NightShift source checkout, add the ID to the accepted theme list in `public/entertainment.html`. That separate page reads the saved setting and loads this plugin's stylesheet through `/api/plugins`; without the allowlist entry, it stays on its default colors.
6. Update the theme list above and the store overview when the available presets change.

Theme settings are stored under `nightshift-plugin-settings` in the `nightshift-interface-customization` namespace, with the selected ID in its `theme` field. Preserve that key and namespace when changing settings code. The Entertainment page loads the same stylesheet only when the plugin is enabled. Its embedded third-party game content is cross-origin and keeps its own colors.

### Check a theme change

- Run `node --check interface-customization/plugin.js` and confirm both plugin manifests parse and all declared assets exist.
- In NightShift, select the theme at `nightshift://plugins` and check the header, sidebar, browser tabs and address bar, homepage cards, internal pages, settings overlays, Entertainment catalog, and player controls.
- Reload the browser and open Entertainment directly to confirm the saved choice persists. Also select Night Lime and confirm the default palette returns.
- Check narrow/mobile layouts and keyboard focus, especially focus rings and selected controls.
