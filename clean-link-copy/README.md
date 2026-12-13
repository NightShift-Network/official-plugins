# NightShift Clean Link Copy

Adds a link button beside Settings that copies the active website's address with common tracking parameters removed. A message confirms the copy. The button is disabled on the homepage and internal pages.

## What is removed

- Every `utm_*` parameter.
- Ad-click and campaign IDs: `fbclid`, `gclid`, `gclsrc`, `dclid`, `gbraid`, `wbraid`, `msclkid`, `yclid`, `twclid`, `ttclid`, `li_fat_id`, `igshid`, `igsh`, `mc_cid`, `mc_eid`, `_hsenc`, `_hsmi`, `mkt_tok`, `oly_anon_id`, `oly_enc_id`, `vero_id`, `vero_conv`, `wickedid`, `rb_clickid`, `s_cid`, `_ga`, `_gl`, `ref_src`, and `ref_url`.
- `si` on YouTube and Spotify, and `s` and `t` on X/Twitter, where they only identify the sharer.

Other parameters and the `#` fragment are kept. Parameter names are matched without regard to case.

## Limits

The plugin stores nothing. Tracking IDs inside the path, or in parameters not on the list, stay in the link. Redirect wrappers such as search-result links are not unwrapped. When the clipboard is unavailable (for example, NightShift served over plain HTTP), the cleaned link appears in a prompt for manual copying.
