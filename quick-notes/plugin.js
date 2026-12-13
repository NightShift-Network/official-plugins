(function () {
  "use strict";

  const storageKey = "nightshift-quick-notes";
  const buttonId = "nightshift-quick-notes-toggle";

  // Proxied frames live at /~/sj/<controller>/<frame>/<encoded URL>.
  function currentPage() {
    try {
      const frame = document.querySelector("#frames iframe.browser-frame.active");
      const encoded = frame.contentWindow.location.href.match(/\/sj\/[^/]+\/[^/]+\/([^?#]*)/)?.[1];
      const url = window.$scramjetController.config.codec.decode(encoded);
      if (!/^https?:/i.test(url)) return null;
      return { url, title: frame.contentDocument.title.trim() };
    } catch {
      return null;
    }
  }

  function start() {
    const settingsButton = document.querySelector(".settings-button");
    if (!settingsButton || document.getElementById(buttonId)) return;

    const button = document.createElement("button");
    button.id = buttonId;
    button.className = "icon-button nightshift-plugin-action nightshift-quick-notes-toggle";
    button.type = "button";
    button.title = "Quick notes";
    button.setAttribute("aria-label", "Quick notes");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "nightshift-quick-notes-panel");
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v11l-5 5H5Z"/><path d="M14 20v-5h5M8.5 8.5h7M8.5 12h4"/></svg>';

    const panel = document.createElement("section");
    panel.id = "nightshift-quick-notes-panel";
    panel.className = "nightshift-quick-notes-panel";
    panel.setAttribute("aria-label", "Quick notes");
    panel.hidden = true;

    const input = document.createElement("textarea");
    input.setAttribute("aria-label", "Notes");
    input.placeholder = "Write a note…";
    try { input.value = localStorage.getItem(storageKey) || ""; } catch {}

    const status = document.createElement("span");
    status.className = "nightshift-quick-notes-status";
    status.setAttribute("role", "status");
    status.textContent = "Saved on this device";

    function save() {
      try {
        if (input.value) localStorage.setItem(storageKey, input.value);
        else localStorage.removeItem(storageKey);
        status.textContent = "Saved on this device";
      } catch {
        status.textContent = "Could not save. Copy your notes to keep them.";
      }
    }

    const actions = document.createElement("div");
    actions.className = "nightshift-quick-notes-actions";
    function addAction(text, onClick) {
      const action = document.createElement("button");
      action.type = "button";
      action.textContent = text;
      action.addEventListener("click", onClick);
      actions.append(action);
    }

    addAction("Add page link", () => {
      const page = currentPage();
      if (!page) {
        status.textContent = "Open a website first";
        return;
      }
      const lead = input.value && !input.value.endsWith("\n") ? "\n" : "";
      input.value += `${lead}${page.title ? `${page.title}\n` : ""}${page.url}\n`;
      input.scrollTop = input.scrollHeight;
      save();
    });
    addAction("Copy all", async () => {
      try {
        await navigator.clipboard.writeText(input.value);
        status.textContent = "Copied";
      } catch {
        // The clipboard API needs HTTPS; selecting the text allows a manual copy.
        input.focus();
        input.select();
        status.textContent = "Press Ctrl/Command+C to copy";
      }
    });
    addAction("Clear", () => {
      if (!input.value || !window.confirm("Delete all quick notes?")) return;
      input.value = "";
      save();
      input.focus();
    });

    function setOpen(open) {
      panel.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      (open ? input : button).focus();
    }

    button.addEventListener("click", () => setOpen(panel.hidden));
    panel.addEventListener("keydown", event => { if (event.key === "Escape") setOpen(false); });
    input.addEventListener("input", save);
    // Keep NightShift windows in step so one does not overwrite another's notes.
    window.addEventListener("storage", event => {
      if (event.key === storageKey || event.key === null) input.value = event.newValue || "";
    });

    panel.append(input, actions, status);
    settingsButton.before(button);
    document.body.append(panel);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
