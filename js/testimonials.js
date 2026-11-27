/* ==========================================================================
   ZEE-R Innovations — testimonial slider
   Native horizontal scrolling with snap points, driven by the arrow buttons.
   ========================================================================== */

(function (ZR) {
  "use strict";

  ZR.ready(function () {
    var slider = ZR.qs("[data-testimonial-slider]");
    if (!slider) return;

    var track = ZR.qs("[data-testimonial-track]", slider);
    var prev = ZR.qs("[data-slider-prev]", slider);
    var next = ZR.qs("[data-slider-next]", slider);
    var bar = ZR.qs("[data-slider-progress]", slider);
    if (!track) return;

    function stepSize() {
      var card = track.querySelector(".testimonial");
      if (!card) return track.clientWidth * 0.8;
      var styles = window.getComputedStyle(track);
      var gap = parseFloat(styles.columnGap || styles.gap || "24") || 24;
      return card.getBoundingClientRect().width + gap;
    }

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var ratio = max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0;

      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= max - 4;

      if (bar) {
        var width = track.scrollWidth > 0 ? Math.min(100, (track.clientWidth / track.scrollWidth) * 100) : 100;
        width = Math.max(18, width);
        var travel = width >= 100 ? 0 : ((100 - width) / width) * 100;
        bar.style.width = width + "%";
        bar.style.transform = "translateX(" + ratio * travel + "%)";
      }
    }

    var ticking = false;
    track.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          update();
          ticking = false;
        });
      },
      { passive: true }
    );

    if (prev) {
      prev.addEventListener("click", function () {
        track.scrollBy({ left: -stepSize(), behavior: ZR.reducedMotion() ? "auto" : "smooth" });
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        track.scrollBy({ left: stepSize(), behavior: ZR.reducedMotion() ? "auto" : "smooth" });
      });
    }

    window.addEventListener("resize", ZR.debounce(update, 150));
    update();
  });
})(window.ZR);
