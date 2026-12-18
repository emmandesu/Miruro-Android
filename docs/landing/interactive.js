const dialog = document.querySelector(".screenshot-dialog");

if (typeof dialog.showModal === "function") {
  const title = dialog.querySelector("h2");
  const screenshot = dialog.querySelector("img");
  let opener;

  for (const link of document.querySelectorAll("[data-screenshot]")) {
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      opener = link;
      title.textContent = link.dataset.screenshot;
      screenshot.alt = link.querySelector("img").alt;
      screenshot.src = link.href;
      dialog.showModal();
    });
  }

  dialog.addEventListener("close", () => opener?.focus());
}

const navigation = Array.from(document.querySelectorAll(".main-nav a"), link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));

function updateNavigation() {
  const active = navigation.reduce((current, item) =>
    item.section.getBoundingClientRect().top <= 100 ? item : current,
  navigation[0]);

  for (const item of navigation) {
    if (item === active) {
      item.link.setAttribute("aria-current", "location");
    } else {
      item.link.removeAttribute("aria-current");
    }
  }
}

window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
window.addEventListener("pageshow", updateNavigation);
updateNavigation();
