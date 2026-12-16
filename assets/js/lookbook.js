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

  /* ------------------------------------------------------------------
     Campaign split pane (one chapter at a time)
     ------------------------------------------------------------------ */
  var CAMPAIGNS = {
    1: {
      index: "01 / CAFE · VIRAL",
      title: "QUIET FEVER",
      ko: "카페 바이럴",
      desc: [
        "네이버 카페 3,081곳 중 업종에 맞는 제휴 카페에 후기를 배포합니다.",
        "원고·사진을 컨펌받고 발행하며, 24시간 내 삭제 건은 1회 무상 재진행합니다.",
      ],
      links: [
        ["카페 바이럴 안내", "https://proposal.strongpeople-ad.com/index.html?client=1", true],
        ["카페 총정리", "https://proposal.strongpeople-ad.com/cafe.html?client=1", false],
        ["상담 신청서", "https://tally.so/r/GezMLZ", false],
      ],
    },
    2: {
      index: "02 / THREADS · SEEDING",
      title: "AFTERTASTE",
      ko: "스레드 시딩",
      desc: [
        "스레드에 게시물 1건과 댓글 1개를 올립니다. 원고 직접 제공은 20,000원입니다.",
        "원고 작성 포함은 23,000원이고, 희망 발행일 3일 전까지 원고를 전달받습니다.",
      ],
      links: [
        ["SNS 상품 안내", "https://proposal.strongpeople-ad.com/sns-products.html?client=1", true],
        ["상담 신청서", "https://tally.so/r/GezMLZ", false],
      ],
    },
    3: {
      index: "03 / INSTAGRAM · REELS",
      title: "FIRST RIPPLE",
      ko: "인스타그램 · 릴스",
      desc: [
        "직영 파워페이지 8개(팔로워 221만)에 카드뉴스와 릴스를 발행합니다.",
        "기획·제작·업로드까지 맡고, 파워페이지 단가는 건당 20만~70만원입니다.",
      ],
      links: [
        ["SNS 상품 안내", "https://proposal.strongpeople-ad.com/sns-products.html?client=1", true],
        ["상담 신청서", "https://tally.so/r/GezMLZ", false],
      ],
    },
    4: {
      index: "04 / HOT DEAL · VIRAL",
      title: "FLASHPOINT",
      ko: "핫딜",
      desc: [
        "네이버 카페 49곳과 커뮤니티 120곳 중 상품에 맞는 채널에 핫딜을 게시합니다.",
        "게시 문구는 채널 규정에 맞춰 조정하고, 진행 결과는 링크 보고서로 정리합니다.",
      ],
      links: [
        ["핫딜 제안서", "https://proposal.strongpeople-ad.com/proposal.html?type=2&client=1", true],
        ["상담 신청서", "https://tally.so/r/GezMLZ", false],
      ],
    },
    5: {
      index: "05 / PRESS · PR",
      title: "TRACE",
      ko: "언론 PR",
      desc: [
        "언론사 261곳 중 업종과 목적에 맞는 매체에 보도자료를 배포합니다.",
        "매체별 단가를 먼저 확인하고, 기사 게시 후 링크를 전달합니다.",
      ],
      links: [
        ["언론 PR 단가표", "https://proposal.strongpeople-ad.com/press.html?client=1", true],
        ["상담 신청서", "https://tally.so/r/GezMLZ", false],
      ],
    },
  };

  var campNo = 1;

  function setCampaignPane(n) {
    var total = 5;
    n = ((n - 1) % total + total) % total + 1;
    campNo = n;
    var d = CAMPAIGNS[n];
    var idx = document.getElementById("campIndex");
    var title = document.getElementById("campTitle");
    var ko = document.getElementById("campKo");
    var desc = document.getElementById("campDesc");
    var links = document.getElementById("campLinks");
    var now = document.getElementById("campNow");
    if (idx) idx.textContent = d.index;
    if (title) title.textContent = d.title;
    if (ko) ko.textContent = d.ko;
    if (desc) {
      desc.textContent = "";
      d.desc.forEach(function (line, i) {
        if (i) desc.appendChild(document.createElement("br"));
        desc.appendChild(document.createTextNode(line));
      });
    }
    if (links) {
      links.textContent = "";
      d.links.forEach(function (l) {
        var a = document.createElement("a");
        a.className = "split__link" + (l[2] ? " split__link--primary" : "");
        a.href = l[1];
        a.target = "_blank";
        a.rel = "noopener";
        a.appendChild(document.createTextNode(l[0] + " "));
        var sp = document.createElement("span");
        sp.setAttribute("aria-hidden", "true");
        sp.textContent = "↗";
        a.appendChild(sp);
        links.appendChild(a);
      });
    }
    if (now) now.textContent = "0" + n;
    Array.prototype.forEach.call(document.querySelectorAll(".split__pic"), function (p) {
      p.classList.toggle("is-active", parseInt(p.getAttribute("data-camp-pic"), 10) === n);
    });
  }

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

    if (name === "campaign") {
      var chNum = opts.chapter ? parseInt(opts.chapter, 10) : active + 1;
      setCampaignPane(chNum || 1);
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
    var stepper = e.target.closest ? e.target.closest("[data-camp-step]") : null;
    if (stepper && openName === "campaign") {
      e.preventDefault();
      setCampaignPane(campNo + parseInt(stepper.getAttribute("data-camp-step"), 10));
      return;
    }
    var closer = e.target.closest ? e.target.closest("[data-close]") : null;
    if (closer) {
      e.preventDefault();
      closeOverlay();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (openName === "campaign" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      setCampaignPane(campNo + (e.key === "ArrowRight" ? 1 : -1));
      return;
    }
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
