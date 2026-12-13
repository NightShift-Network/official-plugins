# NightShift Night Pages

Adds a half-filled circle button beside Settings that darkens light websites. It applies to every open website tab and is off until first used. Images, videos, and embedded frames are filtered a second time to restore roughly their original colors.

Pages whose background is already dark are skipped. To exclude a site, add its hostname under **Sites to leave alone** in the plugin's Settings panel at `nightshift://plugins`. Subdomains are included. The toggle and site list are saved under this plugin's entry in `nightshift-plugin-settings`, including while session-only history is on.

## Limits

This is a color filter, not a redesigned dark theme. Colors shift, CSS background images appear inverted, dark logos with transparent backgrounds can be hard to see, and large pages may scroll less smoothly. Pages can flash light before the filter applies. A page that changes its own theme after loading is not checked again until it reloads. Interactive Entertainment is a separate page and is not affected.
