/* ==========================================================================
   ZEE-R Innovations — single front-end bundle
   --------------------------------------------------------------------------
   Merged from: config, data, navigation, animations, main, video, preloader,
   hero, testimonials, projects, faq, contact, explore.
   Edit this file directly; js/ has no other file.
   ========================================================================== */

/* ---------------------------------------------------------------- config */
/* ==========================================================================
   ZEE-R Innovations — integration configuration
   --------------------------------------------------------------------------
   This is the ONLY file that should contain EmailJS credentials.
   The account below is live (https://dashboard.emailjs.com/admin) and both
   forms have been tested against it.

   If any value is blanked or set back to a YOUR_… placeholder, both forms
   show a clear "email delivery is not configured" message instead of
   pretending to send.

   See README.md → "Configure EmailJS" for the full setup, including the
   template variables the forms send.
   ========================================================================== */

window.ZR_CONFIG = {
  emailjs: {
    publicKey: "m9Ta2jWA5R90BnmCF",
    serviceId: "service_7wrsc1e",

    /* Where enquiries are delivered. Sent as {{to_email}}, so the template's
       "To Email" field can simply be {{to_email}}. */
    toEmail: "zubairmalik5596@gmail.com",

    /* Template used by the Contact page form. */
    contactTemplateId: "template_zajtmdi",

    /* Template used by "Get This Service" on service detail pages.
       You can point this at the same template if you prefer. */
    serviceTemplateId: "template_zajtmdi",
  },

  /* Shown only if a submission fails, so the visitor still has a way to reach you. */
  fallback: {
    showDirectEmail: true,
  },
};


/* ---------------------------------------------------------------- data */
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


/* ---------------------------------------------------------------- navigation */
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


/* ---------------------------------------------------------------- animations */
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


/* ---------------------------------------------------------------- main */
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


/* ---------------------------------------------------------------- video */
/* ==========================================================================
   ZEE-R Innovations — video playback
   Handles the homepage showreel. The video is only requested when its section
   approaches the viewport.
   ========================================================================== */

(function (ZR) {
  "use strict";

  function initShowreel() {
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
  }

  ZR.ready(function () {
    initShowreel();
  });
})(window.ZR);


/* ---------------------------------------------------------------- preloader */
/* ==========================================================================
   ZEE-R Innovations — cinematic intro controller
   --------------------------------------------------------------------------
   Progress is derived from real readiness signals only:
     18 pts  DOM parsed
     30 pts  web fonts ready
     30 pts  page images decoded (fractional)
     22 pts  window load (every stylesheet, script and asset finished)
   The intro never shows 100 % before the page is actually ready, never waits
   on a timer to fake progress, and always exits — even if something fails.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var el = document.querySelector("[data-preloader]");

  /* Repeat visits skip the intro entirely (class set by the inline head
     script, before first paint, so there is no flash either). */
  if (!el || !root.classList.contains("is-intro")) return;

  var KEY = "zr-intro";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var statusEl = el.querySelector("[data-preloader-status]");
  var valueEl = el.querySelector("[data-preloader-value]");
  var assetsEl = el.querySelector("[data-preloader-assets]");
  var fontsEl = el.querySelector("[data-preloader-fonts]");
  var canvas = el.querySelector("[data-preloader-stars]");
  var digitsEl = el.querySelector("[data-preloader-digits]");
  var scene = el.querySelector(".preloader__scene");
  var photo = el.querySelector(".preloader__photo");

  var STATUS = [
    [20, "Initializing Experience"],
    [42, "Preparing Digital Environment"],
    [66, "Loading Resources"],
    [88, "Optimizing Interface"],
    [101, "Almost Ready"],
  ];

  /* Reveal floor: this scene is the content, so the choreography is allowed to
     finish. It is a ceiling on the animation, never a fake load delay. */
  var MIN_REVEAL = reduce ? 500 : 2300;
  var started = performance.now();

  /* Lazy images are below the fold and deliberately not loaded yet — they must
     never hold the intro back. Eager images are exactly what window.load waits
     for, so the percentage still reflects real readiness. */
  var images = Array.prototype.slice.call(document.images || []).filter(function (img) {
    return img.getAttribute("loading") !== "lazy";
  });
  var imagesDone = 0;
  var fontsReady = false;
  var domReady = document.readyState !== "loading";
  var pageLoaded = document.readyState === "complete";

  var target = 4;
  var value = 0;
  var finished = false;
  var exiting = false;
  var status = "";

  var rafId = 0;

  /* ------------------------------------------------------------ number column */

  /* A decorative, continuously scrolling column of digits — the reference's
     vertical counter. Built here so it costs the HTML nothing. */
  if (digitsEl) {
    var numbers = [];
    for (var n = 59; n >= 0; n--) numbers.push(n < 10 ? "0" + n : String(n));
    var items = numbers.concat(numbers).map(function (num) {
      return "<span>" + num + "</span>";
    });
    digitsEl.innerHTML = '<div class="preloader__digits-track">' + items.join("") + "</div>";
  }

  /* ------------------------------------------------------------ night sky */

  /* The photo cross-fades in over the CSS scene; if it never loads, the vector
     range and stars underneath are already a complete backdrop. The source is
     only attached here, so a visit that skips the intro never downloads it. */
  if (photo) {
    if (!photo.getAttribute("src")) photo.setAttribute("src", photo.getAttribute("data-src"));
    if (photo.complete && photo.naturalWidth) {
      photo.classList.add("is-ready");
    } else {
      photo.addEventListener("load", function () {
        photo.classList.add("is-ready");
      });
    }
  }

  /* ------------------------------------------------------------------- paint */

  function pad(number) {
    var text = String(number);
    return text.length < 2 ? "0" + text : text;
  }

  function imageScore() {
    if (!images.length) return 1;
    return imagesDone / images.length;
  }

  function computeTarget() {
    var t = 4;
    if (domReady) t += 18;
    if (fontsReady) t += 30;
    t += 30 * imageScore();
    if (pageLoaded) t += 22;
    return Math.min(100, Math.round(t));
  }

  function setStatus(next) {
    if (!statusEl || next === status) return;
    status = next;
    statusEl.style.opacity = "0";
    window.setTimeout(function () {
      statusEl.textContent = next;
      statusEl.style.opacity = "1";
    }, 160);
  }

  function statusFor(percent) {
    for (var i = 0; i < STATUS.length; i++) {
      if (percent < STATUS[i][0]) return STATUS[i][1];
    }
    return STATUS[STATUS.length - 1][1];
  }

  function paint(percent) {
    var shown = percent >= 100 ? 100 : Math.min(99, Math.floor(percent));
    if (valueEl) valueEl.textContent = pad(shown);
    if (assetsEl) assetsEl.textContent = pad(imagesDone);
    if (fontsEl) fontsEl.textContent = fontsReady ? "01" : "00";
    el.setAttribute("aria-valuenow", String(shown));
    setStatus(statusFor(shown));
  }

  function schedule() {
    if (finished || rafId) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function tick() {
    rafId = 0;
    if (finished) return;

    target = computeTarget();

    /* Ease toward the real target, never overshoot it. */
    value += (target - value) * 0.14;
    if (target - value < 0.6) value = target;
    paint(value);

    var ready = pageLoaded && target >= 100;
    var elapsed = performance.now() - started;

    if (ready && elapsed >= MIN_REVEAL) {
      finish();
      return;
    }

    schedule();
  }

  function finish() {
    if (finished) return;
    finished = true;
    exiting = true;

    if (typeof stopStars === "function") stopStars();
    value = 100;
    paint(100);

    el.classList.add("is-exiting");

    window.setTimeout(function () {
      el.classList.add("is-leaving");
    }, reduce ? 120 : 520);

    window.setTimeout(function () {
      root.classList.remove("is-intro");
      el.setAttribute("aria-hidden", "true");
      try {
        sessionStorage.setItem(KEY, "1");
      } catch (error) {
        /* private mode — the intro simply plays again next visit */
      }
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 700);
    }, reduce ? 420 : 1180);
  }

  /* Safety net: a failure must never trap the visitor behind the overlay. */
  function bail() {
    if (finished) return;
    if (typeof stopStars === "function") stopStars();
    finished = true;
    el.classList.add("is-exiting", "is-leaving");
    root.classList.remove("is-intro");
    try {
      sessionStorage.setItem(KEY, "1");
    } catch (error) {}
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 400);
  }

  window.addEventListener("error", bail);
  window.setTimeout(bail, 12000);

  /* ------------------------------------------------------------------ signals */

  if (!domReady) {
    document.addEventListener("DOMContentLoaded", function () {
      domReady = true;
    });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(
      function () {
        fontsReady = true;
      },
      function () {
        fontsReady = true;
      }
    );
  } else {
    fontsReady = true;
  }

  images.forEach(function (img) {
    if (img.complete) {
      imagesDone++;
      return;
    }
    img.addEventListener("load", function () {
      imagesDone++;
    });
    img.addEventListener("error", function () {
      imagesDone++;
    });
  });

  function onLoad() {
    pageLoaded = true;
    domReady = true;
  }

  if (pageLoaded) onLoad();
  else window.addEventListener("load", onLoad);

  /* -------------------------------------------------------------- starfield */

  var stopStars = (function stars() {
    if (!canvas || !canvas.getContext) return function () {};

    var ctx = canvas.getContext("2d");
    if (!ctx) return function () {};

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0;
    var height = 0;
    var dots = [];
    var raf = 0;
    var stopped = false;
    var count = window.innerWidth < 760 ? 90 : 180;

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      dots = [];
      for (var i = 0; i < count; i++) {
        var big = Math.random() > 0.94;
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: big ? Math.random() * 0.9 + 0.9 : Math.random() * 0.8 + 0.25,
          a: big ? Math.random() * 0.5 + 0.5 : Math.random() * 0.55 + 0.18,
          tw: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.012 + 0.004,
          drift: (Math.random() - 0.5) * 0.02,
        });
      }
    }

    resize();
    seed();

    var onResize = function () {
      resize();
      seed();
      if (reduce) draw(false);
    };

    window.addEventListener("resize", onResize);

    function draw(animate) {
      if (stopped) return;
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.tw += d.speed;
        d.x += d.drift;
        if (d.x < -4) d.x = width + 4;
        if (d.x > width + 4) d.x = -4;

        var alpha = d.a * (0.55 + 0.45 * Math.sin(d.tw));
        ctx.beginPath();
        ctx.fillStyle = "rgba(226, 238, 255, " + alpha.toFixed(3) + ")";
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (animate) raf = window.requestAnimationFrame(draw);
    }

    draw(!reduce);

    return function stop() {
      stopped = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  })();

  /* ------------------------------------------------------- pointer parallax */

  var brand = el.querySelector(".preloader__brand");
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    var frame = 0;
    el.addEventListener("pointermove", function (event) {
      if (exiting || frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = 0;
        var x = (event.clientX / window.innerWidth - 0.5) * 2;
        var y = (event.clientY / window.innerHeight - 0.5) * 2;
        if (brand) {
          brand.style.setProperty("--zr-tx", (-y * 4).toFixed(2) + "deg");
          brand.style.setProperty("--zr-ty", (x * 5).toFixed(2) + "deg");
        }
        if (scene) {
          scene.style.transform =
            "translate3d(" + (x * -6).toFixed(2) + "px," + (y * -5).toFixed(2) + "px,0)";
        }
      });
    });
  }

  /* ------------------------------------------------------------------- start */

  /* A tab opened in the background has no animation frames until it is shown;
     pick the loop back up the moment it becomes visible. */
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) schedule();
  });

  el.setAttribute("aria-busy", "true");
  paint(0);
  schedule();
})();


/* ---------------------------------------------------------------- hero */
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

    /* A fresh load() aborts a play() that is issued in the same tick, and a
       desktop browser can refuse the first autoplay attempt outright. So the
       request is repeated as soon as the element has data, on any user gesture,
       when the tab is shown again, and by the watchdog below. */
    videos.forEach(function (video) {
      /* The autoplay attribute also fires for a pre-loaded, off-screen slide;
         only the slide on screen is ever allowed to play. */
      video.addEventListener("play", function () {
        if (video !== videos[index] || !inView) video.pause();
      });

      ["loadeddata", "canplay", "canplaythrough"].forEach(function (name) {
        video.addEventListener(name, function () {
          if (video !== videos[index] || !inView || !video.paused) return;
          attemptPlay(video);
        });
      });
    });

    var unlocked = false;
    function unlockPlayback() {
      if (unlocked) return;
      unlocked = true;
      if (inView && videos[index] && videos[index].paused) attemptPlay(videos[index]);
    }
    ["pointerdown", "mousedown", "click", "keydown", "touchstart", "scroll", "wheel"].forEach(function (name) {
      document.addEventListener(name, unlockPlayback, { once: true, passive: true });
    });

    /* Desktop browsers with autoplay blocked stay paused until a gesture; this
       keeps asking while the hero is on screen, so playback always resumes. */
    window.setInterval(function () {
      var video = videos[index];
      if (video && inView && video.paused) attemptPlay(video);
    }, 2500);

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
      video.muted = true;
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {
          /* Blocked or not ready yet — the listeners above retry. */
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


/* ---------------------------------------------------------------- testimonials */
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


/* ---------------------------------------------------------------- projects */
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


/* ---------------------------------------------------------------- faq */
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


/* ---------------------------------------------------------------- contact */
/* ==========================================================================
   ZEE-R Innovations — contact and "Get This Service" forms
   Validation, loading state, EmailJS delivery and honest error handling.
   A success modal is only shown after EmailJS confirms the send.
   ========================================================================== */

(function (ZR) {
  "use strict";

  var ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

  function emailjsConfig() {
    return (window.ZR_CONFIG && window.ZR_CONFIG.emailjs) || {};
  }

  function isPlaceholder(value) {
    return !value || /^YOUR_/i.test(String(value).trim());
  }

  function field(form, name) {
    return form.elements ? form.elements.namedItem(name) : null;
  }

  function errorTarget(form, name) {
    return form.querySelector('[data-error-for="' + name + '"]');
  }

  function setError(form, name, message) {
    var input = field(form, name);
    var target = errorTarget(form, name);
    if (input && input.classList) {
      input.classList.toggle("is-invalid", Boolean(message));
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
    if (target) target.textContent = message || "";
  }

  function clearErrors(form) {
    ZR.qsa("[data-error-for]", form).forEach(function (el) {
      el.textContent = "";
    });
    ZR.qsa(".is-invalid", form).forEach(function (el) {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
  }

  function value(form, name) {
    var input = field(form, name);
    return input && typeof input.value === "string" ? input.value.trim() : "";
  }

  function validate(form) {
    clearErrors(form);
    var firstInvalid = null;
    var errors = 0;

    function fail(name, message) {
      setError(form, name, message);
      errors += 1;
      if (!firstInvalid) firstInvalid = field(form, name);
    }

    var name = value(form, "from_name");
    if (name.length < 2) fail("from_name", "Please enter your full name.");

    var email = value(form, "from_email");
    if (!email) fail("from_email", "Please enter your email address.");
    else if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)) fail("from_email", "Enter a valid email address, for example name@company.com.");

    var phone = value(form, "phone");
    var digits = phone.replace(/\D/g, "");
    if (!phone) fail("phone", "Please enter a phone number.");
    else if (digits.length < 7 || digits.length > 15) fail("phone", "Enter a valid phone number with 7 to 15 digits.");

    var message = value(form, "message");
    if (message.length < 10) fail("message", "Please add a little more detail — at least 10 characters.");

    if (errors > 0 && firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
    }

    return errors === 0;
  }

  function showStatus(form, message, kind) {
    var status = form.querySelector("[data-form-status]");
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("form-status--info", kind === "info");
    status.hidden = false;
  }

  function hideStatus(form) {
    var status = form.querySelector("[data-form-status]");
    if (!status) return;
    status.hidden = true;
    status.textContent = "";
  }

  function setLoading(form, loading) {
    form.dataset.sending = loading ? "true" : "false";
    var button = form.querySelector("[data-submit]");
    if (!button) return;
    button.disabled = loading;
    button.classList.toggle("is-loading", loading);
    button.setAttribute("aria-busy", loading ? "true" : "false");
  }

  function directEmail() {
    return document.body.getAttribute("data-email") || "our email address";
  }

  function showSuccessModal() {
    var modalEl = document.getElementById("successModal");
    if (!modalEl || !window.bootstrap) return;

    var successModal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    var openModal = document.querySelector(".modal.show");

    if (openModal && openModal !== modalEl) {
      var openInstance = window.bootstrap.Modal.getInstance(openModal);
      if (openInstance) {
        openModal.addEventListener(
          "hidden.bs.modal",
          function handler() {
            openModal.removeEventListener("hidden.bs.modal", handler);
            window.setTimeout(function () {
              successModal.show();
            }, 60);
          },
          { once: true }
        );
        openInstance.hide();
        return;
      }
    }

    successModal.show();
  }

  function resetForm(form) {
    form.reset();
    clearErrors(form);
    hideStatus(form);
  }

  function templateFor(form) {
    var cfg = emailjsConfig();
    var source = form.getAttribute("data-form-source");
    return source === "service-detail" ? cfg.serviceTemplateId : cfg.contactTemplateId;
  }

  function payload(form) {
    var cfg = emailjsConfig();
    var service = value(form, "service");
    var subject = value(form, "subject");
    if (!subject) subject = service ? "Service enquiry: " + service : "Website enquiry";

    return {
      to_email: cfg.toEmail || document.body.getAttribute("data-email") || "",
      reply_to: value(form, "from_email"),
      from_name: value(form, "from_name"),
      from_email: value(form, "from_email"),
      phone: value(form, "phone"),
      service: service || "General enquiry",
      subject: subject,
      message: value(form, "message"),
      page: window.location.href,
      source: form.getAttribute("data-form-source") || "website",
      submitted_at: new Date().toLocaleString("en-GB"),

      /* Aliases for templates created from EmailJS's default sample, which
         uses {{name}}, {{email}}, {{title}} and {{time}}. Harmless extras. */
      name: value(form, "from_name"),
      email: value(form, "from_email"),
      title: subject,
      time: new Date().toLocaleString("en-GB"),
    };
  }

  function send(templateId, params) {
    var cfg = emailjsConfig();
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: cfg.serviceId,
        template_id: templateId,
        user_id: cfg.publicKey,
        template_params: params,
      }),
    }).then(function (response) {
      if (response.ok) return response.text();
      return response.text().then(function (text) {
        throw new Error(text || "EmailJS responded with HTTP " + response.status);
      });
    });
  }

  ZR.ready(function () {
    ZR.qsa("[data-contact-form]").forEach(function (form) {
      form.addEventListener("input", function (event) {
        var target = event.target;
        if (target && target.name) setError(form, target.name, "");
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (form.dataset.sending === "true") return;

        hideStatus(form);

        if (!validate(form)) return;

        /* Honeypot: real visitors never fill this hidden field. */
        var trap = field(form, "company_website");
        if (trap && trap.value.trim() !== "") return;

        var cfg = emailjsConfig();
        var templateId = templateFor(form);

        if (isPlaceholder(cfg.publicKey) || isPlaceholder(cfg.serviceId) || isPlaceholder(templateId)) {
          showStatus(
            form,
            "Email delivery is not configured yet, so this message was not sent. Please email us directly at " +
              directEmail() +
              ".",
            "error"
          );
          return;
        }

        setLoading(form, true);

        send(templateId, payload(form))
          .then(function () {
            resetForm(form);
            showSuccessModal();
          })
          .catch(function (error) {
            console.error("[ZEE-R] EmailJS error:", error.message);
            showStatus(
              form,
              "We could not send your message just now. Your details are still here — please try again, or email us directly at " +
                directEmail() +
                ".",
              "error"
            );
          })
          .then(function () {
            setLoading(form, false);
          });
      });
    });
  });
})(window.ZR);


/* ---------------------------------------------------------------- explore */
/* ==========================================================================
   ZEE-R Innovations — Explore ZEE-R panel & founder profile
   - Opens the prerendered #exploreModal from an #explore deep link
   - Scrolls the panel to a section from the jump bar
   - Photograph viewer: click / arrow keys / Escape, focus is returned
   No third-party libraries; Bootstrap supplies the modal itself.
   ========================================================================== */

(function (ZR) {
  "use strict";

  var OPEN_HASH = "#explore";

  /* ---------------------------------------------------------- deep link */
  function initDeepLink() {
    var modal = document.getElementById("exploreModal");
    if (!modal || !window.bootstrap || !window.bootstrap.Modal) return;
    if (window.location.hash !== OPEN_HASH) return;

    window.bootstrap.Modal.getOrCreateInstance(modal).show();

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  /* ------------------------------------------------------- jump buttons */
  function initJumpBar() {
    ZR.qsa("[data-explore-jump]").forEach(function (button) {
      button.addEventListener("click", function () {
        var target = document.getElementById("explore-" + button.getAttribute("data-explore-jump"));
        if (!target) return;
        target.scrollIntoView({
          behavior: ZR.reducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      });
    });
  }

  /* ---------------------------------------------------- photograph viewer */
  function initGallery(wrap) {
    var list = ZR.qs("[data-explore-gallery]", wrap);
    var viewer = ZR.qs("[data-explore-viewer]", wrap);
    if (!list || !viewer) return;

    var shots = ZR.qsa("[data-explore-shot]", list);
    if (!shots.length) return;

    var image = ZR.qs("[data-explore-viewer-img]", viewer);
    var caption = ZR.qs("[data-explore-viewer-caption]", viewer);
    var counter = ZR.qs("[data-explore-viewer-count]", viewer);
    var closeButton = ZR.qs("[data-explore-viewer-close]", viewer);
    var prevButton = ZR.qs("[data-explore-viewer-prev]", viewer);
    var nextButton = ZR.qs("[data-explore-viewer-next]", viewer);
    var index = 0;
    var lastTrigger = null;

    function shotData(button) {
      var img = ZR.qs("img", button);
      var note = ZR.qs(".explore-gallery__caption", button);
      return {
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") : "",
        caption: note ? note.textContent : "",
      };
    }

    function render() {
      var shot = shotData(shots[index]);
      if (image) {
        image.setAttribute("src", shot.src);
        image.setAttribute("alt", shot.alt);
      }
      if (caption) caption.textContent = shot.caption;
      if (counter) counter.textContent = index + 1 + " / " + shots.length;
    }

    function open(button) {
      index = Math.max(0, shots.indexOf(button));
      lastTrigger = button;
      render();
      viewer.hidden = false;
      window.requestAnimationFrame(function () {
        viewer.classList.add("is-open");
      });
      if (closeButton) closeButton.focus();
    }

    function close() {
      var trigger = lastTrigger;
      lastTrigger = null;
      viewer.classList.remove("is-open");
      window.setTimeout(function () {
        if (!viewer.classList.contains("is-open")) viewer.hidden = true;
        if (trigger) trigger.focus();
      }, ZR.reducedMotion() ? 0 : 340);
    }

    function step(direction) {
      index = (index + direction + shots.length) % shots.length;
      render();
    }

    function onKeydown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    }

    shots.forEach(function (button) {
      button.addEventListener("click", function () {
        open(button);
      });
    });

    ZR.on(closeButton, "click", close);
    ZR.on(prevButton, "click", function () {
      step(-1);
    });
    ZR.on(nextButton, "click", function () {
      step(1);
    });

    /* Keys are caught on the viewer so Escape closes the photograph and not
       the Bootstrap modal behind it. */
    ZR.on(viewer, "keydown", onKeydown);
  }

  /* -------------------------------------------------------------- init */
  ZR.ready(function () {
    initDeepLink();
    initJumpBar();
    ZR.qsa("[data-explore-gallery-wrap]").forEach(initGallery);
  });
})(window.ZR);

