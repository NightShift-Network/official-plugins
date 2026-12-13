(function () {
  "use strict";

  const pluginId = "nightshift-page-zoom";
  const buttonId = "nightshift-page-zoom-toggle";
  const levels = [50, 67, 80, 90, 100, 110, 125, 150, 175, 200];
  const zoomedDocuments = new WeakSet();
  const api = window.NightShiftPlugins;
  let sites = loadSites();

  function loadSites() {
    const cleaned = Object.create(null);
    const saved = api?.getSettings(pluginId)?.sites;
    if (saved && typeof saved === "object") {
      for (const [host, level] of Object.entries(saved)) {
        if (levels.includes(level) && level !== 100) cleaned[host] = level;
      }
    }
    return cleaned;
  }

  // Session-only mode promises not to write visited sites to this browser.
  function isSessionOnly() {
    try { return localStorage.getItem("nightshift-session-only") === "true"; } catch { return true; }
  }

  function saveSites() {
    if (isSessionOnly()) return;
    api?.saveSettings(pluginId, { ...api.getSettings(pluginId), sites: { ...sites } });
  }

  // Proxied frames live at /~/sj/<controller>/<frame>/<encoded URL>.
  function frameHost(frame) {
    try {
      const encoded = frame.contentWindow.location.href.match(/\/sj\/[^/]+\/[^/]+\/([^?#]*)/)?.[1];
      const url = new URL(window.$scramjetController.config.codec.decode(encoded));
      return /^https?:$/.test(url.protocol) ? url.hostname.replace(/^www\./, "").toLowerCase() : "";
    } catch {
      return "";
    }
  }

  function applyZoom(frame, host) {
    const level = sites[host] || 100;
    try {
      const doc = frame.contentDocument;
      if (!doc?.documentElement) return;
      // Leave a page's own zoom alone unless this plugin has changed it.
      if (level === 100 && !zoomedDocuments.has(doc)) return;
      const value = level === 100 ? "" : String(level / 100);
      if (doc.documentElement.style.zoom !== value) doc.documentElement.style.zoom = value;
      zoomedDocuments.add(doc);
    } catch {}
  }

  function start() {
    const settingsButton = document.querySelector(".settings-button");
    const frames = document.querySelector("#frames");
    if (!settingsButton || !frames || document.getElementById(buttonId)) return;

    const button = document.createElement("button");
    button.id = buttonId;
    button.className = "icon-button nightshift-plugin-action nightshift-page-zoom-toggle";
    button.type = "button";
    button.title = "Page zoom";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "nightshift-page-zoom-panel");

    const panel = document.createElement("div");
    panel.id = "nightshift-page-zoom-panel";
    panel.className = "nightshift-page-zoom-panel";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Page zoom");
    panel.hidden = true;

    function makeControl(text, label, onClick) {
      const control = document.createElement("button");
      control.type = "button";
      control.textContent = text;
      control.setAttribute("aria-label", label);
      control.addEventListener("click", onClick);
      panel.append(control);
      return control;
    }

    let currentHost = "";
    const currentLevel = () => sites[currentHost] || 100;

    function setLevel(level) {
      if (!currentHost) return;
      if (level === 100) delete sites[currentHost];
      else sites[currentHost] = level;
      saveSites();
      sync();
    }

    function step(direction) {
      const next = levels[levels.indexOf(currentLevel()) + direction];
      if (next) setLevel(next);
    }

    const zoomOut = makeControl("−", "Zoom out", () => step(-1));
    const reset = makeControl("Reset", "Reset zoom to 100%", () => setLevel(100));
    const zoomIn = makeControl("+", "Zoom in", () => step(1));

    function closePanel() {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }

    function sync() {
      const active = frames.querySelector("iframe.browser-frame.active");
      currentHost = active ? frameHost(active) : "";
      if (currentHost) applyZoom(active, currentHost);
      const level = currentLevel();
      const label = `${level}%`;
      if (button.textContent !== label) button.textContent = label;
      button.setAttribute("aria-label", `Page zoom, ${label}`);
      button.disabled = !currentHost;
      // aria-disabled keeps keyboard focus on a control that reaches its limit.
      zoomOut.setAttribute("aria-disabled", String(level === levels[0]));
      zoomIn.setAttribute("aria-disabled", String(level === levels[levels.length - 1]));
      reset.setAttribute("aria-disabled", String(level === 100));
      if (!currentHost && !panel.hidden) closePanel();
    }

    button.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      button.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) zoomIn.focus();
    });
    panel.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      closePanel();
      button.focus();
    });
    document.addEventListener("pointerdown", event => {
      if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) closePanel();
    });

    settingsButton.before(button);
    document.body.append(panel);

    // Frame load events do not bubble, so listen during capture. The interval
    // covers tab switches and applies zoom before slow pages finish loading.
    frames.addEventListener("load", sync, true);
    setInterval(() => { if (!document.hidden) sync(); }, 500);
    sync();

    api?.registerSettings(pluginId, ({ container }) => {
      const help = document.createElement("p");
      help.className = "settings-help";
      const forget = document.createElement("button");
      forget.type = "button";
      forget.textContent = "Reset all sites";
      const describe = () => {
        const count = Object.keys(sites).length;
        help.textContent = count ? `Custom zoom is set for ${count} ${count === 1 ? "site" : "sites"}.` : "No sites have a custom zoom level.";
        forget.disabled = !count;
      };
      forget.addEventListener("click", () => {
        sites = Object.create(null);
        // Clearing is always written, including in session-only mode.
        api.saveSettings(pluginId, { ...api.getSettings(pluginId), sites: {} });
        // Background tabs are updated when they next become active.
        sync();
        describe();
      });
      describe();
      container.append(help, forget);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
