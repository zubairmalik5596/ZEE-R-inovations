/* ==========================================================================
   ZEE-R Innovations — shared utilities
   All page content is prerendered from /data at build time, so the browser
   never needs to fetch JSON to show the page. These helpers are used by the
   interaction modules below, and loadJSON() is available for any future
   dynamic feature that needs the raw data files.
   ========================================================================== */

window.ZR = window.ZR || {};

(function (ZR) {
  "use strict";

  ZR.qs = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  ZR.qsa = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  ZR.on = function (el, type, handler, options) {
    if (el) el.addEventListener(type, handler, options);
  };

  ZR.ready = function (fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  };

  ZR.reducedMotion = function () {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };

  ZR.gsap = function () {
    return window.gsap && window.ScrollTrigger ? window.gsap : null;
  };

  ZR.formatNumber = function (value) {
    var rounded = Math.round(Number(value) || 0);
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  ZR.debounce = function (fn, wait) {
    var timer;
    return function () {
      var args = arguments;
      var context = this;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, wait || 120);
    };
  };

  /** Fetches a JSON file with a safe fallback. Used only by dynamic features. */
  ZR.loadJSON = function (path, fallback) {
    return fetch(path, { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .catch(function (error) {
        console.warn("[ZEE-R] Could not load " + path + ":", error.message);
        return fallback;
      });
  };

  /** Replaces a broken image with a branded gradient panel instead of an icon. */
  ZR.initImageFallbacks = function () {
    document.addEventListener(
      "error",
      function (event) {
        var img = event.target;
        if (!img || img.tagName !== "IMG") return;
        img.classList.add("is-missing");
        var holder = img.closest(
          "figure, .card-service__media, .card-project__media, .page-hero__media, .detail-hero__media, .project-hero__media, .gallery__item, .founder__portrait, .story__media, .showreel__frame"
        );
        if (holder) holder.classList.add("media-fallback");
      },
      true
    );
  };
})(window.ZR);
