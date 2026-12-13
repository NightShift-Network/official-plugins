(function () {
  "use strict";

  const buttonId = "nightshift-clean-link-copy-button";

  // Parameters that only identify a campaign, ad click, or sharer.
  const trackingParams = new Set([
    "fbclid", "gclid", "gclsrc", "dclid", "gbraid", "wbraid", "msclkid", "yclid", "twclid", "ttclid",
    "li_fat_id", "igshid", "igsh", "mc_cid", "mc_eid", "_hsenc", "_hsmi", "mkt_tok", "oly_anon_id",
    "oly_enc_id", "vero_id", "vero_conv", "wickedid", "rb_clickid", "s_cid", "_ga", "_gl", "ref_src", "ref_url",
  ]);
  // Share IDs that are only tracking on these sites.
  const siteParams = [
    { hosts: ["youtube.com", "youtu.be", "spotify.com"], params: ["si"] },
    { hosts: ["x.com", "twitter.com"], params: ["s", "t"] },
  ];

  function onHost(host, site) {
    return host === site || host.endsWith(`.${site}`);
  }

  function cleanUrl(href) {
    const url = new URL(href);
    const host = url.hostname.toLowerCase();
    const extra = siteParams.filter(rule => rule.hosts.some(site => onHost(host, site))).flatMap(rule => rule.params);
    for (const name of [...url.searchParams.keys()]) {
      const lower = name.toLowerCase();
      if (lower.startsWith("utm_") || trackingParams.has(lower) || extra.includes(lower)) url.searchParams.delete(name);
    }
    return url.href.replace(/\?(?=#|$)/, "");
  }

  // Proxied frames live at /~/sj/<controller>/<frame>/<encoded URL>.
  function activeUrl() {
    try {
      const frame = document.querySelector("#frames iframe.browser-frame.active");
      const encoded = frame.contentWindow.location.href.match(/\/sj\/[^/]+\/[^/]+\/([^?#]*)/)?.[1];
      const url = window.$scramjetController.config.codec.decode(encoded);
      return /^https?:/i.test(url) ? url : "";
    } catch {
      return "";
    }
  }

  // Uses NightShift's toast when present.
  function notify(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => toast.classList.remove("show"), 2300);
  }

  function start() {
    const settingsButton = document.querySelector(".settings-button");
    if (!settingsButton || document.getElementById(buttonId)) return;

    const button = document.createElement("button");
    button.id = buttonId;
    button.className = "icon-button nightshift-plugin-action nightshift-clean-link-copy-button";
    button.type = "button";
    button.title = "Copy clean link";
    button.setAttribute("aria-label", "Copy clean link");
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4"/></svg>';

    button.addEventListener("click", async () => {
      const href = activeUrl();
      if (!href) return;
      let clean;
      try { clean = cleanUrl(href); } catch { clean = href; }
      try {
        await navigator.clipboard.writeText(clean);
        notify(clean === href ? "Link copied" : "Clean link copied");
      } catch {
        // The clipboard API needs HTTPS; a prompt allows a manual copy.
        window.prompt("Copy this link", clean);
      }
    });

    settingsButton.before(button);

    const sync = () => { button.disabled = !activeUrl(); };
    document.querySelector("#frames")?.addEventListener("load", sync, true);
    setInterval(() => { if (!document.hidden) sync(); }, 500);
    sync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
