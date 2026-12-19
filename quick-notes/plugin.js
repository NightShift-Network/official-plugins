(function () {
  "use strict";

  const storageKey = "nightshift-quick-notes";
  const sizeKey = "nightshift-quick-notes-size";
  const buttonId = "nightshift-quick-notes-toggle";
  const minSize = { w: 260, h: 120 };

  function maxSize() {
    return { w: window.innerWidth - 32, h: Math.round(window.innerHeight * 0.75) };
  }

  function clampSize(size) {
    const max = maxSize();
    return {
      w: Math.round(Math.min(Math.max(size.w, minSize.w), Math.max(max.w, minSize.w))),
      h: Math.round(Math.min(Math.max(size.h, minSize.h), Math.max(max.h, minSize.h))),
    };
  }

  function loadSize() {
    try {
      const saved = JSON.parse(localStorage.getItem(sizeKey));
      if (Number.isFinite(saved?.w) && Number.isFinite(saved?.h)) return saved;
    } catch {}
    return null;
  }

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

    // Size is applied through CSS variables so the stylesheet keeps its defaults.
    let size = loadSize();
    let expandAction;
    function applySize() {
      if (expandAction) expandAction.textContent = isExpanded() ? "Shrink" : "Expand";
      if (!size) {
        panel.style.removeProperty("--nightshift-quick-notes-width");
        panel.style.removeProperty("--nightshift-quick-notes-height");
        return;
      }
      const clamped = clampSize(size);
      panel.style.setProperty("--nightshift-quick-notes-width", `${clamped.w}px`);
      panel.style.setProperty("--nightshift-quick-notes-height", `${clamped.h}px`);
    }
    function saveSize() {
      try {
        if (size) localStorage.setItem(sizeKey, JSON.stringify(size));
        else localStorage.removeItem(sizeKey);
      } catch {}
    }
    function currentSize() {
      return { w: panel.offsetWidth - 26, h: input.offsetHeight };
    }

    const handle = document.createElement("div");
    handle.className = "nightshift-quick-notes-resize";
    handle.setAttribute("role", "separator");
    handle.setAttribute("aria-label", "Resize notes. Drag, or use arrow keys.");
    handle.tabIndex = 0;
    handle.title = "Drag to resize (double-click to reset)";
    handle.addEventListener("pointerdown", event => {
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      const start = { x: event.clientX, y: event.clientY, ...currentSize() };
      const move = e => {
        // The panel is anchored bottom-right, so dragging up/left grows it.
        size = clampSize({ w: start.w + (start.x - e.clientX), h: start.h + (start.y - e.clientY) });
        applySize();
      };
      const end = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", end);
        handle.removeEventListener("pointercancel", end);
        saveSize();
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", end);
      handle.addEventListener("pointercancel", end);
    });
    handle.addEventListener("keydown", event => {
      const step = event.shiftKey ? 80 : 20;
      const delta = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
      if (!delta) return;
      event.preventDefault();
      const now = currentSize();
      size = clampSize({ w: now.w + delta[0], h: now.h + delta[1] });
      applySize();
      saveSize();
    });
    function resetSize() {
      size = null;
      applySize();
      saveSize();
    }
    handle.addEventListener("dblclick", resetSize);

    const isExpanded = () => size?.w === 640 && size?.h === 480;
    addAction("Expand", () => {
      size = isExpanded() ? null : { w: 640, h: 480 };
      applySize();
      saveSize();
    });
    expandAction = actions.lastElementChild;
    window.addEventListener("resize", applySize);
    applySize();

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

    panel.append(handle, input, actions, status);
    settingsButton.before(button);
    document.body.append(panel);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
