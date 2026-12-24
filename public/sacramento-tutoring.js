(() => {
  const byId = id => document.getElementById(id);
  const map = document.querySelector(".map");
  const viewport = map.querySelector(".viewport");
  const pins = [...map.querySelectorAll(".pin")];
  const town = byId("town");
  const city = byId("city");
  const subject = byId("sub");
  const other = "Another community";
  const sending = () => city?.form.getAttribute("aria-busy") === "true";

  // Horizontal positioning stays within the map. Leave vertical gestures to the browser.
  function center(pin) {
    const x = pin ? Number(pin.dataset.x) / 1150 : .5;
    viewport.scrollLeft = viewport.scrollWidth * x - viewport.clientWidth / 2;
  }

  function selectTown(value, editing = false) {
    if (sending()) return;
    const selected = pins.find(pin => pin.dataset.name === value);
    const name = selected?.dataset.name;
    town.value = value;
    if (city && !editing) city.value = name || "";
    byId("heading").textContent = name ? "Tutoring for " + name + " students" : "What are you working on?";
    byId("read").textContent = name ? name + " · In person or online" : "Select a marker or use the list below";
    for (const pin of pins) {
      pin.classList.toggle("active", pin === selected);
      pin.setAttribute("aria-pressed", pin === selected);
    }
    if (selected) center(selected);
    if (!editing && value === other) city?.focus();
  }

  for (const pin of pins) {
    pin.addEventListener("click", () => selectTown(pin.dataset.name));
    pin.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectTown(pin.dataset.name);
      }
    });
    pin.addEventListener("focus", () => {
      if (pin.matches(":focus-visible")) center(pin);
    });
  }
  town.addEventListener("change", () => selectTown(town.value));
  city?.addEventListener("input", () => {
    const typed = city.value.trim().toLowerCase();
    const match = pins.find(pin => pin.dataset.name.toLowerCase() === typed);
    selectTown(match?.dataset.name || (typed ? other : ""), true);
  });
  const recenter = () => center(map.querySelector(".active"));
  recenter();
  window.addEventListener("resize", recenter);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = byId("pause");
  let paused = motion.matches;
  let visible = !window.IntersectionObserver;
  function syncGlow() {
    map.classList.toggle("still", paused || !visible || document.hidden);
    toggle.textContent = paused ? "Play glow" : "Pause glow";
  }
  toggle.hidden = false;
  toggle.addEventListener("click", () => { paused = !paused; syncGlow(); });
  motion.addEventListener("change", () => {
    if (motion.matches) paused = true;
    syncGlow();
  });
  document.addEventListener("visibilitychange", syncGlow);
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncGlow(); }).observe(map);
  }
  syncGlow();

  const tabs = [...byId("tabs").querySelectorAll("button")];
  function showExample(active) {
    for (const tab of tabs) {
      tab.setAttribute("aria-pressed", tab === active);
      byId(tab.getAttribute("aria-controls")).hidden = tab !== active;
    }
    for (const link of document.querySelectorAll(".subject-link")) {
      link.hidden = link.id !== active.getAttribute("aria-controls") + "-link";
    }
  }
  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      showExample(tab);
      if (subject && !sending()) subject.value = tab.textContent;
    });
  }
  subject?.addEventListener("change", () => {
    const tab = tabs.find(item => item.textContent === subject.value);
    if (tab) showExample(tab);
  });
  showExample(tabs[0]);
  byId("tabs").hidden = false;
})();
