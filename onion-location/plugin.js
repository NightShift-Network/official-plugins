(function () {
  "use strict";

  const buttonId = "nightshift-onion-location-button";

  // Proxied frames live at /~/sj/<controller>/<frame>/<encoded URL>.
  function activeFrame() {
    return document.querySelector("#frames iframe.browser-frame.active");
  }

  function pageUrl(frame) {
    try {
      const encoded = frame.contentWindow.location.href.match(/\/sj\/[^/]+\/[^/]+\/([^?#]*)/)?.[1];
      const url = window.$scramjetController.config.codec.decode(encoded);
      return /^https?:/i.test(url) ? url : "";
    } catch {
      return "";
    }
  }

  // Sites advertise a Tor mirror with <meta http-equiv="onion-location" content="http://….onion/…">.
  // The HTTP header form of Onion-Location cannot be read from the page, so it is not detected.
  function findOnion() {
    try {
      const frame = activeFrame();
      const page = frame && pageUrl(frame);
      if (!page) return "";
      const meta = [...frame.contentDocument.querySelectorAll("meta[http-equiv]")]
        .find(el => el.getAttribute("http-equiv").toLowerCase() === "onion-location");
      const content = meta?.getAttribute("content")?.trim();
      if (!content) return "";
      const url = new URL(content, page);
      if (!/^https?:$/.test(url.protocol) || !/\.onion$/i.test(url.hostname)) return "";
      return url.href;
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
    button.className = "icon-button nightshift-plugin-action nightshift-onion-location-button";
    button.type = "button";
    button.hidden = true;
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3.5 3.5 6 6.7 6 10a6 6 0 0 1-12 0c0-3.3 2.5-6.5 6-10Z"/><path d="M12 3c-1.8 3.5-2.5 6.7-2.5 10a2.5 2.5 0 0 0 5 0c0-3.3-.7-6.5-2.5-10Z"/></svg>';

    let onion = "";
    button.addEventListener("click", async () => {
      if (!onion) return;
      try {
        await navigator.clipboard.writeText(onion);
        notify("Onion address copied. Open it in Tor Browser.");
      } catch {
        // The clipboard API needs HTTPS; a prompt allows a manual copy.
        window.prompt("Copy this onion address", onion);
      }
    });

    settingsButton.before(button);

    const sync = () => {
      onion = findOnion();
      button.hidden = !onion;
      const label = onion ? `This site is also available on Tor: ${onion}. Click to copy.` : "";
      button.title = label;
      button.setAttribute("aria-label", label || "Onion address");
    };
    document.querySelector("#frames")?.addEventListener("load", sync, true);
    setInterval(() => { if (!document.hidden) sync(); }, 500);
    sync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
