/* ==========================================================================
   ZEE-R Innovations — page bootstrap
   Lenis smooth scrolling (with GSAP sync), anchor navigation, modal scroll
   locking and back-to-top.
   ========================================================================== */

(function (ZR) {
  "use strict";

  function initSmoothScroll() {
    if (ZR.reducedMotion() || !window.Lenis) return null;

    var lenis = new window.Lenis({
      duration: 1.45,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      syncTouch: false,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
    });

    ZR.lenis = lenis;

    var gsap = ZR.gsap();
    var ScrollTrigger = window.ScrollTrigger;
    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      };
      window.requestAnimationFrame(raf);
    }

    return lenis;
  }

  function initAnchors(lenis) {
    ZR.qsa('a[href^="#"]').forEach(function (link) {
      var id = link.getAttribute("href");
      if (!id || id === "#" || link.hasAttribute("data-back-to-top")) return;

      var target = document.getElementById(id.slice(1));
      if (!target) return;

      link.addEventListener("click", function (event) {
        event.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -84, duration: 1.4 });
        } else {
          target.scrollIntoView({ behavior: ZR.reducedMotion() ? "auto" : "smooth", block: "start" });
        }
      });
    });
  }

  function initScrollLock(lenis) {
    if (!lenis || !window.bootstrap) return;

    ZR.qsa(".modal, .offcanvas").forEach(function (element) {
      element.addEventListener("show.bs.modal", function () {
        lenis.stop();
      });
      element.addEventListener("hidden.bs.modal", function () {
        window.setTimeout(function () {
          if (!document.querySelector(".modal.show, .offcanvas.show")) lenis.start();
        }, 80);
      });
      element.addEventListener("show.bs.offcanvas", function () {
        lenis.stop();
      });
      element.addEventListener("hidden.bs.offcanvas", function () {
        window.setTimeout(function () {
          if (!document.querySelector(".modal.show, .offcanvas.show")) lenis.start();
        }, 80);
      });
    });
  }

  function initBackToTop(lenis) {
    ZR.qsa("[data-back-to-top]").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        if (lenis) {
          lenis.scrollTo(0, { duration: 1.4 });
        } else {
          window.scrollTo({ top: 0, behavior: ZR.reducedMotion() ? "auto" : "smooth" });
        }
      });
    });
  }

  ZR.ready(function () {
    ZR.initImageFallbacks();

    var lenis = initSmoothScroll();
    initAnchors(lenis);
    initScrollLock(lenis);
    initBackToTop(lenis);
  });
})(window.ZR);
