/* STRONG PEOPLE — QUIET FEVER lookbook (5 chapters + 4 overlays) */
(function () {
  "use strict";

  var chapters = Array.prototype.slice.call(document.querySelectorAll(".chapter"));
  var segs = Array.prototype.slice.call(document.querySelectorAll(".lb-bar__seg"));
  var nowEl = document.getElementById("lbNow");
  var nav = document.getElementById("lbNav");
  var burger = document.getElementById("lbBurger");
  var body = document.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var active = -1;
  var lastFocus = null;

  /* ------------------------------------------------------------------
     Chapters
     ------------------------------------------------------------------ */
  function setActive(i) {
    if (i === active || i < 0 || i >= chapters.length) return;
    active = i;
    chapters.forEach(function (c, n) {
      c.classList.toggle("is-active", n === i);
    });
    segs.forEach(function (s, n) {
      s.classList.toggle("is-active", n === i);
      if (n === i) s.setAttribute("aria-current", "true");
      else s.removeAttribute("aria-current");
    });
    if (nowEl) nowEl.textContent = "0" + (i + 1);
  }

  function updateActive() {
    var mid = window.innerHeight / 2;
    var best = 0;
    var bestD = Infinity;
    chapters.forEach(function (c, n) {
      var r = c.getBoundingClientRect();
      var d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    });
    setActive(best);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateActive();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  function goTo(n) {
    var i = Math.max(0, Math.min(chapters.length - 1, n));
    var el = chapters[i];
    if (!el) return;
    el.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    setActive(i);
  }

  segs.forEach(function (s) {
    s.addEventListener("click", function () {
      goTo(parseInt(s.getAttribute("data-go"), 10) - 1);
    });
  });

  /* Arrow keys: crisp chapter-to-chapter on desktop (when no overlay is open) */
  document.addEventListener("keydown", function (e) {
    if (openName) return;
    if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      goTo(active - 1);
    }
  });

  updateActive();

  /* ------------------------------------------------------------------
     Mobile drawer
     ------------------------------------------------------------------ */
  function closeDrawer() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "메뉴 닫기");
  }
  function toggleDrawer() {
    if (!nav || !burger) return;
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  if (burger) burger.addEventListener("click", toggleDrawer);

  /* ------------------------------------------------------------------
     Overlays
     ------------------------------------------------------------------ */
  var overlays = {};
  Array.prototype.forEach.call(document.querySelectorAll(".ov"), function (ov) {
    overlays[ov.getAttribute("data-overlay")] = ov;
  });
  var openName = null;
  var pushed = false;

  function showOv(name, opts) {
    var ov = overlays[name];
    if (!ov) return;
    opts = opts || {};

    Object.keys(overlays).forEach(function (k) {
      if (k !== name) hideOv(overlays[k]);
    });

    if (openName !== name) lastFocus = document.activeElement;
    openName = name;

    ov.hidden = false;
    /* force reflow so the transition runs */
    void ov.offsetWidth;
    ov.classList.add("is-open");
    body.classList.add("ov-open");

    var sc = ov.querySelector(".ov__scroll");
    if (sc) sc.scrollTop = 0;

    if (opts.chapter) {
      var target = ov.querySelector("#camp-" + opts.chapter);
      if (target && sc) {
        Array.prototype.forEach.call(ov.querySelectorAll(".camp.is-focus"), function (el) {
          el.classList.remove("is-focus");
        });
        target.classList.add("is-focus");
        var top = target.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
        sc.scrollTop = Math.max(0, top - 96);
      }
    }

    var closeBtn = ov.querySelector(".ov__close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });

    if (opts.push && history.pushState) {
      try {
        history.pushState({ ov: name }, "", "#" + name);
        pushed = true;
      } catch (err) {
        pushed = false;
      }
    }
  }

  function hideOv(ov) {
    if (!ov || ov.hidden) return;
    ov.classList.remove("is-open");
    ov.hidden = true;
  }

  function reallyClose() {
    Object.keys(overlays).forEach(function (k) {
      hideOv(overlays[k]);
    });
    body.classList.remove("ov-open");
    openName = null;
    pushed = false;
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }

  function closeOverlay() {
    if (!openName) return;
    if (pushed) {
      pushed = false;
      history.back();
    } else {
      if (history.replaceState) {
        history.replaceState(null, "", location.pathname + location.search);
      } else {
        location.hash = "";
      }
      reallyClose();
    }
  }

  window.addEventListener("popstate", function () {
    var h = (location.hash || "").replace("#", "");
    if (overlays[h]) {
      if (openName !== h) showOv(h, { push: false });
    } else if (openName) {
      reallyClose();
    }
  });

  document.addEventListener("click", function (e) {
    var opener = e.target.closest ? e.target.closest("[data-open]") : null;
    if (opener) {
      e.preventDefault();
      closeDrawer();
      var name = opener.getAttribute("data-open");
      var ch = opener.getAttribute("data-chapter");
      showOv(name, { push: true, chapter: ch || null });
      return;
    }
    var closer = e.target.closest ? e.target.closest("[data-close]") : null;
    if (closer) {
      e.preventDefault();
      closeOverlay();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (openName) {
        closeOverlay();
      } else if (nav && nav.classList.contains("is-open")) {
        closeDrawer();
      }
      return;
    }
    if (e.key === "Tab" && openName) {
      var ov = overlays[openName];
      if (!ov) return;
      var f = ov.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* Open from URL hash on load */
  var initial = (location.hash || "").replace("#", "");
  if (overlays[initial]) {
    showOv(initial, { push: false });
  } else if (/^ch[1-5]$/.test(initial)) {
    var idx = parseInt(initial.charAt(2), 10) - 1;
    if (chapters[idx]) chapters[idx].scrollIntoView({ behavior: "auto", block: "start" });
    setActive(idx);
  }
})();
