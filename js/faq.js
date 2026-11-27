/* ==========================================================================
   ZEE-R Innovations — accordions, FAQ search and category filters
   ========================================================================== */

(function (ZR) {
  "use strict";

  ZR.ready(function () {
    /* Accordion behaviour is shared by the FAQ page and service pages. */
    ZR.qsa("[data-accordion-trigger]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var item = trigger.closest(".accordion__item");
        var isOpen = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", isOpen ? "false" : "true");
        if (item) item.classList.toggle("is-open", !isOpen);
      });
    });

    var groups = ZR.qsa("[data-faq-group]");
    if (!groups.length) return;

    var search = ZR.qs("[data-faq-search]");
    var clearBtn = ZR.qs("[data-faq-clear]");
    var filterButtons = ZR.qsa("[data-faq-filter]");
    var emptyEl = ZR.qs("[data-faq-empty]");
    var state = { query: "", category: "all" };

    function applyFilters() {
      var query = state.query.trim().toLowerCase();
      var total = 0;

      groups.forEach(function (group) {
        var category = group.getAttribute("data-category");
        var categoryMatch = state.category === "all" || state.category === category;
        var visible = 0;

        ZR.qsa("[data-faq-item]", group).forEach(function (item) {
          var text = (item.textContent || "").toLowerCase();
          var match = categoryMatch && (query === "" || text.indexOf(query) !== -1);
          item.hidden = !match;
          if (match) visible += 1;
        });

        group.hidden = visible === 0;
        total += visible;
      });

      if (emptyEl) emptyEl.hidden = total !== 0;
      if (clearBtn) clearBtn.hidden = state.query.length === 0;
    }

    var onSearch = ZR.debounce(function (value) {
      state.query = value;
      applyFilters();
    }, 120);

    if (search) {
      search.addEventListener("input", function () {
        onSearch(search.value);
      });
      search.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          search.value = "";
          state.query = "";
          applyFilters();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (search) search.value = "";
        state.query = "";
        applyFilters();
        if (search) search.focus();
      });
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        state.category = button.getAttribute("data-faq-filter") || "all";
        filterButtons.forEach(function (other) {
          var active = other === button;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyFilters();
      });
    });
  });
})(window.ZR);
