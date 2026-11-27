/* ==========================================================================
   ZEE-R Innovations — featured showreel section
   The video file is only requested when the section approaches the viewport.
   ========================================================================== */

(function (ZR) {
  "use strict";

  ZR.ready(function () {
    var frame = ZR.qs("[data-video-frame]");
    if (!frame) return;

    var video = ZR.qs("[data-video]", frame);
    var toggle = ZR.qs("[data-video-toggle]", frame);
    if (!video) return;

    var source = video.getAttribute("data-src");
    var loaded = false;

    function load() {
      if (loaded || !source) return;
      video.src = source;
      video.load();
      loaded = true;
    }

    function play() {
      load();
      var promise = video.play();
      if (promise && typeof promise.catch === "function") promise.catch(function () {});
    }

    function setState(playing) {
      frame.classList.toggle("is-playing", playing);
      if (!toggle) return;
      toggle.setAttribute("aria-pressed", playing ? "true" : "false");
      toggle.setAttribute("aria-label", playing ? "Pause showreel" : "Play showreel");
      var icon = toggle.querySelector("i");
      if (icon) icon.className = "bi " + (playing ? "bi-pause-fill" : "bi-play-fill");
    }

    video.addEventListener("play", function () {
      setState(true);
    });
    video.addEventListener("pause", function () {
      setState(false);
    });

    if (toggle) {
      toggle.addEventListener("click", function () {
        if (video.paused) play();
        else video.pause();
      });
    }

    if (ZR.reducedMotion()) {
      setState(false);
      return;
    }

    if (!("IntersectionObserver" in window)) {
      load();
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) play();
          else video.pause();
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(frame);
  });
})(window.ZR);
