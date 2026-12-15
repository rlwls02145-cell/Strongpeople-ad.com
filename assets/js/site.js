(function () {
  "use strict";

  var head = document.getElementById("siteHead");
  var hero = document.querySelector(".hero");
  var video = document.querySelector(".hero__media video");
  var darkSections = document.querySelectorAll(".index, .contact");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header: solid once the hero is behind us; transparent again over dark sections */
  function onScroll() {
    if (!head) return;
    var threshold = hero ? hero.offsetHeight - 90 : 120;
    var scrolled = window.scrollY > threshold;
    head.classList.toggle("is-solid", scrolled);

    var overDark = false;
    for (var i = 0; i < darkSections.length; i++) {
      var r = darkSections[i].getBoundingClientRect();
      if (r.top <= 37 && r.bottom >= 37) {
        overDark = true;
        break;
      }
    }
    head.classList.toggle("is-dark", overDark);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* Reveal on enter */
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  }

  /* Hero video: keep it silent-autoplaying only while visible and allowed */
  if (video) {
    if (reduce) {
      video.removeAttribute("autoplay");
      video.pause();
    } else {
      var play = function () {
        var p = video.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      };
      play();
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          video.pause();
        } else {
          play();
        }
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                play();
              } else {
                video.pause();
              }
            });
          },
          { threshold: 0.02 }
        ).observe(video);
      }
    }
  }
})();
