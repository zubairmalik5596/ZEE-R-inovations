/* ==========================================================================
   ZEE-R Innovations — hero video slider
   Handles three (or more) background videos, per-slide copy, progress bars,
   keyboard and touch navigation. Videos are loaded lazily and paused when
   the hero leaves the viewport.
   ========================================================================== */

(function (ZR) {
  "use strict";

  ZR.ready(function () {
    var hero = ZR.qs("[data-hero]");
    if (!hero) return;

    var slides = ZR.qsa("[data-hero-slide]", hero);
    var copies = ZR.qsa("[data-hero-copy]", hero);
    var dots = ZR.qsa("[data-hero-dot]", hero);
    var videos = ZR.qsa("[data-hero-video]", hero);
    var currentLabel = ZR.qs("[data-hero-current]", hero);
    var prevBtn = ZR.qs("[data-hero-prev]", hero);
    var nextBtn = ZR.qs("[data-hero-next]", hero);

    if (slides.length < 2) return;

    var duration = parseInt(hero.getAttribute("data-duration"), 10) || 8000;
    var reduce = ZR.reducedMotion();
    var index = 0;
    var timer = null;
    var progressTween = null;
    var loaded = {};
    var inView = true;

    function pad(value) {
      return value < 10 ? "0" + value : String(value);
    }

    function loadVideo(i) {
      var video = videos[i];
      if (!video || loaded[i]) return;
      var src = video.getAttribute("data-src");
      if (!src) return;
      video.src = src;
      video.load();
      loaded[i] = true;
    }

    function attemptPlay(video) {
      if (!video) return;
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {
          /* Autoplay blocked or video not ready: the poster stays visible. */
        });
      }
    }

    function clearProgress() {
      if (progressTween) {
        progressTween.kill();
        progressTween = null;
      }
      ZR.qsa("[data-hero-bar]", hero).forEach(function (bar) {
        bar.style.width = "0%";
      });
    }

    function drawProgress(i) {
      clearProgress();
      var dot = dots[i];
      var bar = dot ? dot.querySelector("[data-hero-bar]") : null;
      if (!bar) return;

      if (reduce) {
        bar.style.width = "100%";
        return;
      }

      var gsap = ZR.gsap();
      if (gsap) {
        progressTween = gsap.fromTo(bar, { width: "0%" }, { width: "100%", duration: duration / 1000, ease: "none" });
      } else {
        bar.style.transition = "width " + duration + "ms linear";
        bar.style.width = "0%";
        window.requestAnimationFrame(function () {
          bar.style.width = "100%";
        });
      }
    }

    function schedule() {
      window.clearTimeout(timer);
      if (reduce || !inView) return;
      timer = window.setTimeout(function () {
        goTo(index + 1);
      }, duration);
    }

    function animateCopy(copy) {
      var gsap = ZR.gsap();
      if (!gsap || reduce || !copy) return;
      gsap.fromTo(
        copy.children,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.07, ease: "power3.out", overwrite: true }
      );
    }

    function goTo(next) {
      var total = slides.length;
      next = ((next % total) + total) % total;
      if (next === index) {
        schedule();
        return;
      }
      index = next;

      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });

      copies.forEach(function (copy, i) {
        var active = i === index;
        copy.classList.toggle("is-active", active);
        copy.setAttribute("aria-hidden", active ? "false" : "true");
      });

      dots.forEach(function (dot, i) {
        var active = i === index;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
      });

      if (currentLabel) currentLabel.textContent = pad(index + 1);

      loadVideo(index);

      videos.forEach(function (video, i) {
        if (i === index) {
          if (inView) attemptPlay(video);
        } else {
          video.pause();
        }
      });

      animateCopy(copies[index]);
      drawProgress(index);
      schedule();

      /* Warm up the next slide shortly after a change. */
      window.setTimeout(function () {
        loadVideo((index + 1) % slides.length);
      }, 1200);
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        goTo(parseInt(dot.getAttribute("data-hero-dot"), 10) || 0);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(index - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(index + 1);
      });
    }

    hero.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (!event.target.closest("[data-hero-dot]")) return;
      event.preventDefault();
      var target = event.key === "ArrowRight" ? (index + 1) % dots.length : (index - 1 + dots.length) % dots.length;
      goTo(target);
      if (dots[target]) dots[target].focus();
    });

    /* Touch swipe */
    var startX = 0;
    var startY = 0;
    hero.addEventListener(
      "touchstart",
      function (event) {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
      },
      { passive: true }
    );
    hero.addEventListener(
      "touchend",
      function (event) {
        var dx = event.changedTouches[0].clientX - startX;
        var dy = event.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          goTo(index + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );

    /* Pause everything when the tab is hidden. */
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.clearTimeout(timer);
        videos[index] && videos[index].pause();
      } else if (inView) {
        attemptPlay(videos[index]);
        schedule();
      }
    });

    /* Pause when the hero scrolls away. */
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          inView = entries[0].isIntersecting;
          if (inView) {
            attemptPlay(videos[index]);
            schedule();
          } else {
            window.clearTimeout(timer);
            videos.forEach(function (video) {
              video.pause();
            });
          }
        },
        { threshold: 0.12 }
      );
      observer.observe(hero);
    }

    /* Initial state */
    loadVideo(0);
    if (inView) attemptPlay(videos[0]);
    drawProgress(0);
    schedule();
  });
})(window.ZR);
