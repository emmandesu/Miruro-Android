function setUpEffects() {
  const button = document.querySelector(".motion-button");
  const stage = document.querySelector("[data-parallax]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const storageKey = "miruro-landing-effects";
  let choice;
  let frame = 0;

  try {
    choice = localStorage.getItem(storageKey);
  } catch {
    // The system preference works when storage is unavailable.
  }

  function clearPosition() {
    cancelAnimationFrame(frame);
    frame = 0;
    stage.style.removeProperty("--shift-x");
    stage.style.removeProperty("--shift-y");
  }

  function updateMotion() {
    const enabled = choice === "on" || (choice !== "off" && !reducedMotion.matches);
    document.documentElement.dataset.motion = enabled ? "on" : "off";
    button.setAttribute("aria-pressed", String(enabled));
    if (!enabled) clearPosition();
  }

  button.addEventListener("click", () => {
    choice = button.getAttribute("aria-pressed") === "true" ? "off" : "on";
    try {
      localStorage.setItem(storageKey, choice);
    } catch {
      // The choice still applies on this page.
    }
    updateMotion();
  });
  reducedMotion.addEventListener("change", updateMotion);

  stage.addEventListener("pointermove", event => {
    if (event.pointerType === "touch" || !finePointer.matches ||
        button.getAttribute("aria-pressed") !== "true" || frame) return;

    const { clientX, clientY } = event;
    frame = requestAnimationFrame(() => {
      const bounds = stage.getBoundingClientRect();
      const x = ((clientX - bounds.left) / bounds.width - .5) * 16;
      const y = ((clientY - bounds.top) / bounds.height - .5) * 12;
      stage.style.setProperty("--shift-x", `${x}px`);
      stage.style.setProperty("--shift-y", `${y}px`);
      frame = 0;
    });
  });
  stage.addEventListener("pointerleave", clearPosition);
  stage.addEventListener("pointercancel", clearPosition);

  updateMotion();
  button.hidden = false;
}

function setUpAppPreview() {
  const tabList = document.querySelector(".preview-tabs");
  const tabs = [...tabList.querySelectorAll("[role=tab]")];

  function showPanel(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
  }

  for (const [index, tab] of tabs.entries()) {
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => showPanel(tab));
    tab.addEventListener("keydown", event => {
      const previous = (index + tabs.length - 1) % tabs.length;
      const next = (index + 1) % tabs.length;
      const targets = { ArrowLeft: previous, ArrowRight: next, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(targets, event.key)) return;

      event.preventDefault();
      const selected = tabs[targets[event.key]];
      showPanel(selected);
      selected.focus();
    });
  }

  showPanel(tabs[0]);
  tabList.hidden = false;
}

function setUpScreenshotDialog() {
  const dialog = document.querySelector(".screenshot-dialog");
  if (typeof dialog.showModal !== "function") return;

  const screenshot = dialog.querySelector("img");
  let opener;
  for (const link of document.querySelectorAll(".preview-image")) {
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      opener = link;
      screenshot.alt = link.querySelector("img").alt;
      screenshot.src = link.href;
      dialog.hidden = false;
      dialog.showModal();
    });
  }

  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    dialog.hidden = true;
    opener?.focus();
  });
}

setUpEffects();
setUpAppPreview();
setUpScreenshotDialog();
