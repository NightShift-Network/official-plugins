(function () {
  "use strict";

  const buttonId = "nightshift-reader-mode-toggle";
  const rootId = "nightshift-reader-root";
  const styleId = "nightshift-reader-style";
  const openClass = "nightshift-reader-open";

  const removeSelector = [
    "script", "style", "noscript", "template", "link", "meta", "iframe", "frame", "object", "embed", "canvas",
    "svg", "form", "input", "button", "select", "textarea", "dialog", "nav", "aside", "footer",
    "[hidden]", '[aria-hidden="true"]', '[role="navigation"]', '[role="complementary"]', '[role="dialog"]',
  ].join(",");
  // Class or ID words that mark page furniture rather than article text.
  const clutterPattern = /(^|[\s_-])(share|sharing|social|related|recommended|comments?|newsletter|promo|advert|ads?|sponsored|subscribe|paywall|popup|modal|cookie|breadcrumbs?)($|[\s_-])/i;
  const keepAttributes = new Set(["href", "src", "srcset", "sizes", "alt", "title", "colspan", "rowspan", "datetime", "start", "type"]);

  // Proxied frames live at /~/sj/<controller>/<frame>/<encoded URL>.
  function activeFrame() {
    try {
      const frame = document.querySelector("#frames iframe.browser-frame.active");
      const encoded = frame.contentWindow.location.href.match(/\/sj\/[^/]+\/[^/]+\/([^?#]*)/)?.[1];
      const url = new URL(window.$scramjetController.config.codec.decode(encoded));
      if (!/^https?:$/.test(url.protocol) || !frame.contentDocument?.body) return null;
      return { frame, doc: frame.contentDocument, host: url.hostname.replace(/^www\./, "") };
    } catch {
      return null;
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

  // Scores each block's parent by the paragraph text it holds, in the manner
  // of Readability, and returns the best container.
  function findArticle(doc) {
    const scores = new Map();
    for (const block of doc.body.querySelectorAll("p, pre, blockquote")) {
      if (block.closest("nav, aside, footer, header, form, [role=navigation], [role=complementary]")) continue;
      const length = block.textContent.trim().length;
      if (length < 40) continue;
      const score = 1 + Math.min(length / 100, 3);
      const parent = block.parentElement;
      if (parent) scores.set(parent, (scores.get(parent) || 0) + score);
      const grandparent = parent?.parentElement;
      if (grandparent && grandparent !== doc.body) scores.set(grandparent, (scores.get(grandparent) || 0) + score / 2);
    }
    let best = null;
    let bestScore = 0;
    scores.forEach((score, element) => {
      if (score > bestScore) [best, bestScore] = [element, score];
    });
    if (!best || bestScore < 6) return null;
    // Prefer a surrounding <article>, which usually keeps the headline and images.
    const article = best.closest("article");
    return article && article !== doc.body ? article : best;
  }

  function cleanContent(source) {
    const content = source.cloneNode(true);
    content.querySelectorAll(removeSelector).forEach(element => element.remove());
    for (const element of [...content.querySelectorAll("*")]) {
      if (!element.isConnected) continue;
      const marker = `${element.id} ${typeof element.className === "string" ? element.className : ""}`;
      if (clutterPattern.test(marker) && element.textContent.trim().length < 600) {
        element.remove();
        continue;
      }
      for (const { name } of [...element.attributes]) {
        if (!keepAttributes.has(name)) element.removeAttribute(name);
      }
      if (element.localName === "img" && !element.getAttribute("src") && !element.getAttribute("srcset")) element.remove();
    }
    for (const { name } of [...content.attributes]) content.removeAttribute(name);
    return content;
  }

  // Copies NightShift's current theme colors so the reader follows them.
  function themeVariables() {
    const computed = getComputedStyle(document.documentElement);
    const pick = (name, fallback) => computed.getPropertyValue(name).trim() || fallback;
    return {
      "--reader-bg": pick("--bg", "#101110"),
      "--reader-panel": pick("--panel", "#171917"),
      "--reader-line": pick("--line", "#2a2d29"),
      "--reader-text": pick("--text", "#e9ece6"),
      "--reader-soft": pick("--soft", "#a1a69e"),
      "--reader-accent": pick("--lime", "#b9f37c"),
    };
  }

  // Night Pages filters the page root; the reader opts out of that filter.
  const readerCss = `
    html.${openClass}, html.${openClass} body { overflow: hidden !important; }
    html.${openClass}:has(#${rootId}) { filter: none !important; }
    #${rootId}, #${rootId} * { box-sizing: border-box; }
    #${rootId} { all: initial; position: fixed; inset: 0; z-index: 2147483647; display: block; overflow-y: auto;
      background: var(--reader-bg); color: var(--reader-text); color-scheme: dark;
      font: 19px/1.7 Charter, "Iowan Old Style", "Palatino Linotype", Georgia, serif; }
    #${rootId} .nsr-bar { position: sticky; top: 0; display: flex; align-items: center; gap: 12px; padding: 10px 16px;
      border-bottom: 1px solid var(--reader-line); background: var(--reader-panel);
      font: 500 13px/1.4 system-ui, sans-serif; color: var(--reader-soft); }
    #${rootId} .nsr-host { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #${rootId} .nsr-bar button { min-height: 32px; padding: 0 12px; border: 1px solid var(--reader-line); border-radius: 7px;
      background: var(--reader-bg); color: var(--reader-text); font: inherit; cursor: pointer; }
    #${rootId} .nsr-bar button:hover { color: var(--reader-accent); }
    #${rootId} :focus-visible { outline: 2px solid var(--reader-accent); outline-offset: 2px; }
    #${rootId} .nsr-article { max-width: 68ch; margin: 0 auto; padding: 32px 16px 96px; }
    #${rootId} .nsr-title { margin: 0 0 24px; font-size: 1.9em; line-height: 1.2; }
    #${rootId} h1, #${rootId} h2, #${rootId} h3, #${rootId} h4 { line-height: 1.25; margin: 1.4em 0 .5em; }
    #${rootId} p, #${rootId} ul, #${rootId} ol, #${rootId} figure, #${rootId} table { margin: 0 0 1.1em; }
    #${rootId} a { color: var(--reader-accent); }
    #${rootId} img, #${rootId} video, #${rootId} picture { display: block; max-width: 100%; height: auto; margin: 0 auto; border-radius: 6px; filter: none !important; }
    #${rootId} figcaption { color: var(--reader-soft); font-size: .8em; text-align: center; }
    #${rootId} blockquote { margin: 0 0 1.1em; padding-left: 1em; border-left: 3px solid var(--reader-accent); color: var(--reader-soft); }
    #${rootId} pre, #${rootId} code { font-family: ui-monospace, monospace; font-size: .85em; }
    #${rootId} pre { overflow-x: auto; padding: 12px; border-radius: 6px; background: var(--reader-panel); }
    #${rootId} table { display: block; overflow-x: auto; border-collapse: collapse; }
    #${rootId} th, #${rootId} td { padding: 4px 8px; border: 1px solid var(--reader-line); }
    @media (max-width: 600px) { #${rootId} { font-size: 17px; } }
  `;

  function closeReader(doc) {
    doc.getElementById(rootId)?.remove();
    doc.getElementById(styleId)?.remove();
    doc.documentElement.classList.remove(openClass);
  }

  function openReader({ doc, host }) {
    const source = findArticle(doc);
    if (!source) {
      notify("No article found on this page");
      return false;
    }
    const content = cleanContent(source);
    content.className = "nsr-article";

    const style = doc.createElement("style");
    style.id = styleId;
    style.textContent = readerCss;

    const root = doc.createElement("div");
    root.id = rootId;
    root.setAttribute("role", "document");
    root.setAttribute("aria-label", "Reader view");
    Object.entries(themeVariables()).forEach(([name, value]) => root.style.setProperty(name, value));

    const bar = doc.createElement("div");
    bar.className = "nsr-bar";
    const label = doc.createElement("span");
    label.className = "nsr-host";
    label.textContent = `Reader view · ${host}`;
    const close = doc.createElement("button");
    close.type = "button";
    close.textContent = "Close reader";
    close.addEventListener("click", () => closeReader(doc));
    bar.append(label, close);

    // Add the page title unless the article already starts with a heading.
    if (!content.querySelector("h1")) {
      const title = doc.createElement("h1");
      title.className = "nsr-title";
      title.textContent = doc.title.trim() || host;
      content.prepend(title);
    }

    root.append(bar, content);
    root.addEventListener("keydown", event => { if (event.key === "Escape") closeReader(doc); });
    (doc.head || doc.documentElement).append(style);
    doc.documentElement.classList.add(openClass);
    doc.body.append(root);
    root.tabIndex = -1;
    root.focus({ preventScroll: true });
    return true;
  }

  function start() {
    const settingsButton = document.querySelector(".settings-button");
    if (!settingsButton || document.getElementById(buttonId)) return;

    const button = document.createElement("button");
    button.id = buttonId;
    button.className = "icon-button nightshift-plugin-action nightshift-reader-mode-toggle";
    button.type = "button";
    button.title = "Reader view";
    button.setAttribute("aria-label", "Reader view");
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1Z"/><path d="M12 6.5V20"/></svg>';

    function sync() {
      const page = activeFrame();
      button.disabled = !page;
      button.setAttribute("aria-pressed", String(Boolean(page?.doc.getElementById(rootId))));
    }

    button.addEventListener("click", () => {
      const page = activeFrame();
      if (!page) return;
      if (page.doc.getElementById(rootId)) {
        closeReader(page.doc);
        page.frame.focus();
      } else {
        try { openReader(page); } catch { notify("Reader view is unavailable on this page"); }
      }
      sync();
    });

    settingsButton.before(button);
    document.querySelector("#frames")?.addEventListener("load", sync, true);
    setInterval(() => { if (!document.hidden) sync(); }, 500);
    sync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
