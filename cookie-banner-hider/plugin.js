(function () {
  "use strict";

  const pluginId = "nightshift-cookie-banner-hider";
  const styleId = "nightshift-cookie-banner-hider-style";
  const api = window.NightShiftPlugins;
  const saved = api?.getSettings(pluginId) || {};
  let excluded = Array.isArray(saved.excluded) ? saved.excluded.filter(host => typeof host === "string") : [];

  // Root elements of widely used consent platforms. Keep this list to IDs and
  // classes that these platforms own; see README.md before adding to it.
  const bannerSelectors = [
    "#onetrust-consent-sdk", "#onetrust-banner-sdk", // OneTrust
    "#CybotCookiebotDialog", "#CybotCookiebotDialogBodyUnderlay", // Cookiebot
    "#qc-cmp2-container", // Quantcast Choice
    "#didomi-host", // Didomi
    "#usercentrics-root", "#usercentrics-cmp-ui", // Usercentrics
    "#truste-consent-track", "#consent_blackbar", ".truste_overlay", ".truste_box_overlay", // TrustArc
    'div[id^="sp_message_container_"]', // Sourcepoint
    ".fc-consent-root", // Google Funding Choices consent (not its ad-blocker wall)
    "#cookie-law-info-bar", ".cky-consent-container", ".cky-overlay", // CookieYes
    "#cmplz-cookiebanner-container", // Complianz
    ".osano-cm-window", // Osano
    ".cc-window.cc-banner", ".cc-window.cc-floating", // Osano Cookie Consent (open source)
    "#iubenda-cs-banner", // iubenda
    "#moove_gdpr_cookie_info_bar", // GDPR Cookie Compliance
    "#BorlabsCookieBox", // Borlabs Cookie
    "#cookiescript_injected", "#cookiescript_injected_wrapper", // CookieScript
    "#hs-eu-cookie-confirmation", // HubSpot
    "#axeptio_overlay", // Axeptio
    "#tarteaucitronRoot", // tarteaucitron
    "#cookie-notice", // Cookie Notice for WordPress
    "#termly-code-snippet-support", // Termly
  ];
  // Page classes these platforms add to block scrolling while a banner shows.
  const scrollLocks = ["html.sp-message-open", "body.didomi-popup-open"];

  const css = `${bannerSelectors.join(",")}{display:none!important}`
    + `${scrollLocks.flatMap(lock => [lock, `${lock} body`]).join(",")}{overflow:auto!important}`;

  function save() {
    api?.saveSettings(pluginId, { ...api.getSettings(pluginId), excluded });
  }

  // Proxied frames live at /~/sj/<controller>/<frame>/<encoded URL>.
  function frameHost(frame) {
    try {
      const encoded = frame.contentWindow.location.href.match(/\/sj\/[^/]+\/[^/]+\/([^?#]*)/)?.[1];
      const url = new URL(window.$scramjetController.config.codec.decode(encoded));
      return /^https?:$/.test(url.protocol) ? url.hostname.toLowerCase() : "";
    } catch {
      return "";
    }
  }

  function isExcluded(host) {
    return excluded.some(site => host === site || host.endsWith(`.${site}`));
  }

  function updateFrame(frame) {
    try {
      const doc = frame.contentDocument;
      const root = doc?.documentElement;
      if (!root) return;
      const host = frameHost(frame);
      const existing = doc.getElementById(styleId);
      const wanted = Boolean(host) && !isExcluded(host);
      if (wanted && !existing) {
        const style = doc.createElement("style");
        style.id = styleId;
        style.textContent = css;
        (doc.head || root).append(style);
      } else if (!wanted && existing) {
        existing.remove();
      }
    } catch {}
  }

  function start() {
    const frames = document.querySelector("#frames");
    if (!frames) return;
    const updateAll = () => frames.querySelectorAll("iframe.browser-frame").forEach(updateFrame);

    // Frame load events do not bubble, so listen during capture. The interval
    // covers pages that replace their head and hides banners before load ends.
    frames.addEventListener("load", event => updateFrame(event.target), true);
    setInterval(() => { if (!document.hidden) updateAll(); }, 500);
    updateAll();

    api?.registerSettings(pluginId, ({ container }) => {
      const label = document.createElement("label");
      label.textContent = "Sites to leave alone";
      const input = document.createElement("textarea");
      input.placeholder = "example.com";
      input.spellcheck = false;
      input.value = excluded.join("\n");
      label.append(input);
      const help = document.createElement("p");
      help.className = "settings-help";
      help.textContent = "One site per line. Subdomains are included. Banners show again on these sites so you can answer them. Saved when you leave the field.";
      input.addEventListener("change", () => {
        const hosts = input.value.split(/[\s,]+/).map(entry => {
          try { return new URL(/^https?:\/\//i.test(entry) ? entry : `https://${entry}`).hostname.replace(/^www\./, ""); } catch { return ""; }
        }).filter(Boolean);
        excluded = [...new Set(hosts)];
        input.value = excluded.join("\n");
        save();
        updateAll();
      });
      container.append(label, help);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
