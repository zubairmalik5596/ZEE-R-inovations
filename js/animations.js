/* ==========================================================================
   ZEE-R Innovations — reveals, counters and hero parallax
   Reveals use IntersectionObserver + CSS transitions (cheap and reliable).
   GSAP + ScrollTrigger are used where they add real value: counters and the
   slow parallax on inner page banners.
   ========================================================================== */

(function (ZR) {
  "use strict";

  function initReveals() {
    var items = ZR.qsa("[data-reveal]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-revealed");
      });
      return;
    }

    items.forEach(function (el) {
      var delay = parseFloat(el.getAttribute("data-reveal-delay") || "0");
      if (delay) el.style.transitionDelay = delay + "s";
    });

    var fired = false;

    var observer = new IntersectionObserver(
      function (entries) {
        fired = true;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });

    /* If the observer never fires (hidden tab, unusual browser), never leave
       the page invisible: reveal everything after a short grace period. */
    window.setTimeout(function () {
      if (fired) return;
      items.forEach(function (el) {
        el.classList.add("is-revealed");
      });
      observer.disconnect();
    }, 2500);
  }

  function initCounters() {
    var nodes = ZR.qsa("[data-counter]");
    if (!nodes.length) return;

    var gsap = ZR.gsap();
    var ScrollTrigger = window.ScrollTrigger;
    var finalValues = nodes.map(function (node) {
      return {
        node: node,
        target: parseFloat(node.getAttribute("data-count-to")) || 0,
        suffix: node.getAttribute("data-suffix") || "",
      };
    });

    function setFinal() {
      finalValues.forEach(function (item) {
        item.node.textContent = ZR.formatNumber(item.target) + item.suffix;
      });
    }

    if (!gsap || !ScrollTrigger) {
      setFinal();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    finalValues.forEach(function (item) {
      item.node.textContent = "0" + item.suffix;
      var state = { value: 0 };
      var done = false;

      ScrollTrigger.create({
        trigger: item.node,
        start: "top 92%",
        once: true,
        onEnter: function () {
          done = true;
          gsap.to(state, {
            value: item.target,
            duration: 1.9,
            ease: "power2.out",
            onUpdate: function () {
              item.node.textContent = ZR.formatNumber(state.value) + item.suffix;
            },
            onComplete: function () {
              item.node.textContent = ZR.formatNumber(item.target) + item.suffix;
            },
          });
        },
      });

      /* Safety net: if the trigger never fires, show the real figure. */
      window.setTimeout(function () {
        if (!done) item.node.textContent = ZR.formatNumber(item.target) + item.suffix;
      }, 4000);
    });
  }

  function initParallax() {
    var gsap = ZR.gsap();
    if (!gsap) return;

    ZR.qsa(".page-hero__media img").forEach(function (img) {
      var section = img.closest(".page-hero");
      if (!section) return;
      gsap.fromTo(
        img,
        { yPercent: -3.2 },
        {
          yPercent: 3.2,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });
  }

  function initHeroIntro() {
    var gsap = ZR.gsap();
    if (!gsap) return;
    var copy = ZR.qs("[data-hero-copy].is-active");
    if (!copy) return;
    gsap.from(copy.children, {
      y: 22,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      ease: "power3.out",
      delay: 0.15,
    });
  }

  ZR.ready(function () {
    if (ZR.reducedMotion()) {
      document.documentElement.classList.remove("anim-ready");
      return;
    }

    try {
      initReveals();
      initCounters();
      initParallax();
      initHeroIntro();
    } catch (error) {
      console.error("[ZEE-R] Animation init failed:", error);
      document.documentElement.classList.remove("anim-ready");
      ZR.qsa("[data-reveal]").forEach(function (el) {
        el.classList.add("is-revealed");
      });
    }
  });
})(window.ZR);
