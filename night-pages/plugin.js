(function () {
  "use strict";

  const pluginId = "nightshift-night-pages";
  const buttonId = "nightshift-night-pages-toggle";
  const styleId = "nightshift-night-pages-style";
  // Which load stage each document was last checked at, so pages are checked
  // again once their stylesheets have arrived.
  const checkedStages = new WeakMap();
  const api = window.NightShiftPlugins;
  const saved = api?.getSettings(pluginId) || {};
  let enabled = saved.enabled === true;
  let excluded = Array.isArray(saved.excluded) ? saved.excluded.filter(host => typeof host === "string") : [];

  function save() {
    api?.saveSettings(pluginId, { ...api.getSettings(pluginId), enabled, excluded });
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

  // Returns the first painted background of the page, or null if it has none.
  function pageBackground(doc) {
    for (const element of [doc.body, doc.documentElement]) {
      const parts = doc.defaultView.getComputedStyle(element).backgroundColor.match(/^rgba?\((.+)\)$/)?.[1].split(/[\s,/]+/).map(Number);
      if (parts && (parts[3] ?? 1) > 0.5) return parts;
    }
    return null;
  }

  function darken(doc) {
    const background = pageBackground(doc);
    if (background) {
      const [red, green, blue] = background;
      if (0.2126 * red + 0.7152 * green + 0.0722 * blue < 110) return;
    } else if (/^dark$/.test(doc.defaultView.getComputedStyle(doc.documentElement).colorScheme)) {
      return;
    }
    const style = doc.createElement("style");
    style.id = styleId;
    // Media is inverted a second time to restore its original colors.
    style.textContent = `html{filter:invert(.9) hue-rotate(180deg)!important}${background ? "" : "html{background-color:#fff!important}"}`
      + "img,video,iframe,embed,object{filter:invert(1) hue-rotate(180deg)!important}";
    (doc.head || doc.documentElement).append(style);
  }

  function updateFrame(frame, force) {
    try {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      const host = frameHost(frame);
      if (!host) return;
      if (!force && checkedStages.get(doc) === doc.readyState) return;
      checkedStages.set(doc, doc.readyState);
      doc.getElementById(styleId)?.remove();
      if (enabled && !isExcluded(host)) darken(doc);
    } catch {}
  }

  function start() {
    const settingsButton = document.querySelector(".settings-button");
    const frames = document.querySelector("#frames");
    if (!settingsButton || !frames || document.getElementById(buttonId)) return;

    const updateAll = force => frames.querySelectorAll("iframe.browser-frame").forEach(frame => updateFrame(frame, force));

    const button = document.createElement("button");
    button.id = buttonId;
    button.className = "icon-button nightshift-plugin-action nightshift-night-pages-toggle";
    button.type = "button";
    button.title = "Darken light websites";
    button.setAttribute("aria-label", "Darken light websites");
    button.setAttribute("aria-pressed", String(enabled));
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor"/></svg>';
    button.addEventListener("click", () => {
      enabled = !enabled;
      button.setAttribute("aria-pressed", String(enabled));
      save();
      updateAll(true);
    });
    settingsButton.before(button);

    // Frame load events do not bubble, so listen during capture. The interval
    // darkens slow pages before they finish loading.
    frames.addEventListener("load", event => updateFrame(event.target, true), true);
    setInterval(() => { if (enabled && !document.hidden) updateAll(false); }, 400);
    updateAll(true);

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
      help.textContent = "One site per line. Subdomains are included. Saved when you leave the field.";
      input.addEventListener("change", () => {
        const hosts = input.value.split(/[\s,]+/).map(entry => {
          try { return new URL(/^https?:\/\//i.test(entry) ? entry : `https://${entry}`).hostname.replace(/^www\./, ""); } catch { return ""; }
        }).filter(Boolean);
        excluded = [...new Set(hosts)];
        input.value = excluded.join("\n");
        save();
        updateAll(true);
      });
      container.append(label, help);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
