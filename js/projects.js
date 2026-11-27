/* ==========================================================================
   ZEE-R Innovations — project filtering
   ========================================================================== */

(function (ZR) {
  "use strict";

  ZR.ready(function () {
    var grid = ZR.qs("[data-project-grid]");
    if (!grid) return;

    var cards = ZR.qsa(".card-project", grid);
    var buttons = ZR.qsa("[data-project-filter]");
    var countEl = ZR.qs("[data-project-count]");
    var emptyEl = ZR.qs("[data-project-empty]");
    var resetBtn = ZR.qs("[data-project-reset]");

    function apply(category) {
      var shown = 0;

      cards.forEach(function (card) {
        var match = category === "all" || card.getAttribute("data-category") === category;
        card.classList.toggle("is-filtered", !match);
        if (match) {
          shown += 1;
          card.classList.add("is-revealed");
        }
      });

      buttons.forEach(function (button) {
        var active = button.getAttribute("data-project-filter") === category;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (countEl) countEl.textContent = String(shown);
      if (emptyEl) emptyEl.hidden = shown !== 0;
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        apply(button.getAttribute("data-project-filter"));
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        apply("all");
        var first = buttons[0];
        if (first) first.focus();
      });
    }
  });
})(window.ZR);
