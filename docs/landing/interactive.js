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
