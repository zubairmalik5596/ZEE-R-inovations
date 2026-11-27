/* ==========================================================================
   ZEE-R Innovations — header behaviour and mobile navigation
   ========================================================================== */

(function (ZR) {
  "use strict";

  ZR.ready(function () {
    var header = ZR.qs("[data-header]");
    var scrolled = false;
    var ticking = false;

    function updateHeader() {
      var y = window.scrollY || window.pageYOffset || 0;
      var next = y > 24;
      if (next !== scrolled) {
        scrolled = next;
        if (header) header.classList.toggle("is-scrolled", next);
      }
      ticking = false;
    }

    ZR.on(
      window,
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      },
      { passive: true }
    );

    updateHeader();

    /* Stop Lenis while the mobile menu is open so the page behind stays put. */
    var offcanvas = ZR.qs("#mobileNav");
    if (offcanvas && window.bootstrap) {
      offcanvas.addEventListener("show.bs.offcanvas", function () {
        if (ZR.lenis) ZR.lenis.stop();
      });
      offcanvas.addEventListener("hidden.bs.offcanvas", function () {
        if (ZR.lenis) ZR.lenis.start();
      });

      var desktop = window.matchMedia("(min-width: 992px)");
      var closeOnDesktop = function (event) {
        if (event.matches) {
          var instance = window.bootstrap.Offcanvas.getInstance(offcanvas);
          if (instance) instance.hide();
        }
      };
      if (desktop.addEventListener) desktop.addEventListener("change", closeOnDesktop);
      else if (desktop.addListener) desktop.addListener(closeOnDesktop);
    }
  });
})(window.ZR);
