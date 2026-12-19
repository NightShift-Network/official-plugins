(function () {
  "use strict";

  const listId = "nightshift-suggestions";

  // Mirrors NightShift's normalizeInput, and is deliberately stricter: any
  // single word containing . / : or @ may be a half-typed address.
  function looksLikeAddress(value) {
    const input = value.trim();
    return /^(https?:\/\/|about:|nightshift:)/i.test(input)
      || /^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#]|$)/i.test(input)
      || /^[^\s]+\.[a-z]{2,}(:\d+)?([/?#]|$)/i.test(input)
      || /^\S*[./:@]\S*$/.test(input);
  }

  function start() {
    if (document.getElementById(listId)) return;
    const inputs = ["#address", "#hero-address"].map(selector => document.querySelector(selector)).filter(Boolean);
    if (!inputs.length) return;

    const list = document.createElement("div");
    list.id = listId;
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Search suggestions");
    list.hidden = true;
    document.body.append(list);

    let input = null;
    let typed = "";
    let selected = -1;
    let timer;
    let request;

    function close() {
      clearTimeout(timer);
      request?.abort();
      list.hidden = true;
      list.replaceChildren();
      selected = -1;
      input?.setAttribute("aria-expanded", "false");
      input?.removeAttribute("aria-activedescendant");
    }

    function place() {
      const box = input.closest("form").getBoundingClientRect();
      list.style.left = `${box.left}px`;
      list.style.top = `${box.bottom + 4}px`;
      list.style.width = `${box.width}px`;
    }

    function pick(text) {
      const form = input.closest("form");
      input.value = text;
      close();
      // Blur first: NightShift leaves a focused address bar's text alone.
      input.blur();
      form.requestSubmit();
    }

    function show(suggestions) {
      list.replaceChildren(...suggestions.map((text, index) => {
        const option = document.createElement("div");
        option.id = `${listId}-${index}`;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.textContent = text;
        // Keep focus in the input so blur does not close the list first.
        option.addEventListener("mousedown", event => event.preventDefault());
        option.addEventListener("click", () => pick(text));
        return option;
      }));
      list.hidden = !suggestions.length;
      input.setAttribute("aria-expanded", String(!list.hidden));
      if (!list.hidden) place();
    }

    async function load(query) {
      request = new AbortController();
      const { signal } = request;
      try {
        const response = await fetch("/api/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: query }),
          signal,
        });
        const data = await response.json();
        if (signal.aborted || document.activeElement !== input) return;
        // A suggestion shaped like an address would be opened, not searched.
        show(data.suggestions.filter(text => !looksLikeAddress(text)));
      } catch {
        if (!signal.aborted) close();
      }
    }

    function move(step) {
      const options = [...list.children];
      // -1 is the text the person typed, so arrows can return to it.
      selected = (selected + step + options.length + 2) % (options.length + 1) - 1;
      options.forEach((option, index) => option.setAttribute("aria-selected", String(index === selected)));
      input.value = selected < 0 ? typed : options[selected].textContent;
      if (selected < 0) input.removeAttribute("aria-activedescendant");
      else input.setAttribute("aria-activedescendant", options[selected].id);
    }

    for (const element of inputs) {
      element.setAttribute("aria-autocomplete", "list");
      element.setAttribute("aria-controls", listId);
      element.addEventListener("input", () => {
        close();
        input = element;
        typed = element.value;
        if (!typed.trim() || typed.length > 200 || looksLikeAddress(typed)) return;
        timer = setTimeout(load, 150, typed);
      });
      element.addEventListener("keydown", event => {
        if (event.isComposing) return;
        if (list.hidden) {
          // Stop a pending request from opening the list after submit or Escape.
          if (event.key === "Enter" || event.key === "Escape") close();
          return;
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          move(event.key === "ArrowDown" ? 1 : -1);
        } else if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          element.value = typed;
          close();
        } else if (event.key === "Enter") {
          if (selected < 0) return close();
          event.preventDefault();
          pick(list.children[selected].textContent);
        }
      });
      element.addEventListener("blur", close);
      element.closest("form").addEventListener("submit", close);
    }
    window.addEventListener("resize", close);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
