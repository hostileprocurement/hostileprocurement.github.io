/* Hostile Procurement draft: scroll-triggered reveals for below-the-fold sections.
   Zero dependencies. The hidden state only applies once <html> gets .rv, so with JS off,
   no IntersectionObserver, or prefers-reduced-motion: reduce, everything is simply visible. */
(function () {
  var root = document.documentElement;
  var items = Array.prototype.slice.call(document.querySelectorAll(".home-below [data-reveal]"));
  if (!items.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || (reduce && reduce.matches)) return;

  /* stagger siblings that share a parent (cards in a row, edits in the strip) */
  var groups = [];
  items.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.hasAttribute("data-reveal"); });
    var i = sibs.indexOf(el);
    el.style.setProperty("--rv-i", String(Math.min(i, 5)));
  });

  root.classList.add("rv");

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0, rootMargin: "0px 0px -4% 0px" });
  items.forEach(function (el) { io.observe(el); });

  /* anchor jumps (scroll cue -> #drop-preview) and keyboard focus: never leave a focused item hidden */
  document.addEventListener("focusin", function (e) {
    var t = e.target.closest && e.target.closest("[data-reveal]");
    if (t) t.classList.add("is-in");
  });

  /* hero background drifts slightly slower than the page while scrolling (subtle parallax) */
  var bg = document.querySelector("body.home-b .home-bg");
  if (bg) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var max = window.innerHeight * 1.2;
      bg.style.setProperty("--hp-shift", (Math.min(y, max) * 0.18).toFixed(1) + "px");
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  if (reduce && reduce.addEventListener) {
    reduce.addEventListener("change", function (ev) {
      if (ev.matches) { root.classList.remove("rv"); items.forEach(function (el) { el.classList.add("is-in"); }); }
    });
  }
})();
