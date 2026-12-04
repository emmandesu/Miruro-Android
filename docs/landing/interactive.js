function setUpTabs(tabList) {
  const tabs = [...tabList.querySelectorAll("button")];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  tabList.setAttribute("role", "tablist");

  function showPanel(selectedIndex) {
    for (const [index, tab] of tabs.entries()) {
      const active = index === selectedIndex;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      panels[index].hidden = !active;
    }
  }

  for (const [index, tab] of tabs.entries()) {
    tab.setAttribute("role", "tab");
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);

    tab.addEventListener("click", () => showPanel(index));
    tab.addEventListener("keydown", event => {
      const targets = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(targets, event.key)) return;

      event.preventDefault();
      const selected = targets[event.key];
      showPanel(selected);
      tabs[selected].focus();
    });
  }

  showPanel(0);
  tabList.hidden = false;
}

function setUpScreenshotDialog() {
  const dialog = document.querySelector(".screenshot-dialog");
  if (typeof dialog.showModal !== "function") return;

  const title = dialog.querySelector("h2");
  const screenshot = dialog.querySelector("img");
  let opener;

  for (const link of document.querySelectorAll(".preview-image")) {
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      opener = link;
      title.textContent = document.getElementById(link.closest("figure").getAttribute("aria-labelledby")).textContent;
      screenshot.alt = link.querySelector("img").alt;
      screenshot.src = link.href;
      dialog.showModal();
    });
  }

  dialog.addEventListener("close", () => opener?.focus());
}

document.querySelectorAll("[data-tabs]").forEach(setUpTabs);
setUpScreenshotDialog();
