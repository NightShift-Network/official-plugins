(function () {
  "use strict";

  const pluginId = "nightshift-browser-look";
  const looks = [
    { id: "off", label: "Off (normal NightShift look)" },
    { id: "firefox", label: "Firefox style" },
    { id: "chromium", label: "Chromium style" },
  ];
  const api = window.NightShiftPlugins;
  const valid = id => looks.some(look => look.id === id) ? id : looks[0].id;

  function apply(id) {
    const look = valid(id);
    if (look === "off") delete document.body.dataset.nightshiftLook;
    else document.body.dataset.nightshiftLook = look;
  }

  api?.registerSettings(pluginId, ({ container, settings, save }) => {
    const label = document.createElement("label");
    label.className = "settings-label";
    label.htmlFor = "nightshift-browser-look-select";
    label.textContent = "Browser look";

    const select = document.createElement("select");
    select.id = "nightshift-browser-look-select";
    select.className = "settings-select";
    for (const look of looks) select.add(new Option(look.label, look.id));
    select.value = valid(settings.look);
    select.addEventListener("change", () => {
      apply(select.value);
      save({ ...api.getSettings(pluginId), look: select.value });
    });

    const help = document.createElement("p");
    help.className = "settings-help";
    help.textContent = "Applies immediately. While a browser style is on, it replaces the color theme. Choose Off to get your theme back.";
    container.append(label, select, help);
  });

  function start() {
    let look;
    try { look = api?.getSettings(pluginId).look; } catch {}
    apply(look);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
