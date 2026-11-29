(() => {
  "use strict";

  const dialog = document.getElementById("confirmationSummaryModal");
  const openButton = document.getElementById("openSummaryModal");
  const closeButton = document.getElementById("closeSummaryModal");
  if (!dialog || !openButton || !closeButton) return;

  openButton.addEventListener("click", () => {
    [
      ["finalBaseCost", "modalBaseCost"],
      ["finalAddonsCost", "modalAddonsCost"],
      ["finalTax", "modalTax"],
      ["finalTotal", "modalTotal"]
    ].forEach(([source, destination]) => {
      const current = document.getElementById(source);
      const summary = document.getElementById(destination);
      if (current && summary) summary.textContent = current.textContent;
    });
    dialog.showModal();
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
