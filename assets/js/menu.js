/* hostile procurement — shared MENU button + drawer (draft-v6).
   Injects the drawer on every page, marks the current page, and handles
   open/close (button, backdrop click, ESC) plus focus. Works on both
   relative *.html links and extensionless GitHub Pages paths (/about, /drop-001). */
(function () {
  var PAGES = [
    { key: "home",     label: "home",     href: "/index.html" },
    { key: "drop-001", label: "drop 001", href: "/drop-001.html" },
    { key: "updates",  label: "updates",  href: "/updates.html" },
    { key: "feed",     label: "feed",     href: "/feed.html" },
    { key: "wallpapers", label: "wallpapers", href: "/wallpapers.html" },
    { key: "about",    label: "about",    href: "/about.html" }
  ];

  function currentKey() {
    var p = location.pathname.replace(/\/+$/, "");
    var last = p.split("/").pop().toLowerCase().replace(/\.html$/, "");
    if (!last || last === "index") return "home";
    return last;
  }

  var btn = document.querySelector("[data-menu-open]");
  if (!btn) return;
  var here = currentKey();

  var backdrop = document.createElement("div");
  backdrop.className = "menu-backdrop";
  backdrop.setAttribute("data-menu-close", "");
  backdrop.setAttribute("aria-hidden", "true");

  var drawer = document.createElement("aside");
  drawer.className = "menu-drawer";
  drawer.id = "site-menu";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-label", "menu");
  drawer.setAttribute("aria-hidden", "true");
  drawer.innerHTML =
    '<div class="menu-head"><span>menu</span>' +
      '<button class="menu-close" type="button" data-menu-close><span>close</span><span class="x" aria-hidden="true">✕</span></button>' +
    '</div>' +
    '<nav aria-label="pages"><ul class="menu-list">' +
      PAGES.map(function (p) {
        var cur = p.key === here ? ' aria-current="page"' : "";
        return '<li><a href="' + p.href + '"' + cur + '>' + p.label + '</a></li>';
      }).join("") +
    '</ul></nav>' +
    '<div class="menu-foot">' +
      '<div class="menu-social">' +
        '<a href="https://www.tiktok.com/@hostileprocurement" target="_blank" rel="noopener">tiktok</a>' +
        '<a href="https://www.instagram.com/hostile.procurement/" target="_blank" rel="noopener">instagram</a>' +
      '</div>' +
      '<div class="menu-social menu-extra">' +
        '<a href="mailto:hostileprocurement@gmail.com">contact</a>' +
        '<a href="/privacy.html">privacy</a>' +
      '</div>' +
      '<p class="menu-motto">hostis · praeda</p>' +
    '</div>';

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  var root = document.documentElement;
  var closeBtn = drawer.querySelector(".menu-close");
  var isOpen = false;

  function focusables() {
    return Array.prototype.slice.call(drawer.querySelectorAll("a[href], button"));
  }
  function open() {
    if (isOpen) return;
    isOpen = true;
    root.classList.add("menu-open");
    drawer.setAttribute("aria-hidden", "false");
    btn.setAttribute("aria-expanded", "true");
    setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, 60);
  }
  function close(refocus) {
    if (!isOpen) return;
    isOpen = false;
    root.classList.remove("menu-open");
    drawer.setAttribute("aria-hidden", "true");
    btn.setAttribute("aria-expanded", "false");
    if (refocus !== false) btn.focus({ preventScroll: true });
  }

  btn.addEventListener("click", function () { isOpen ? close() : open(); });
  document.addEventListener("click", function (e) {
    if (isOpen && e.target.closest && e.target.closest("[data-menu-close]")) close();
  });
  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;
    if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); close(); return; }
    if (e.key === "Tab") {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  /* back/forward cache restore only: never come back with the drawer stuck open */
  window.addEventListener("pageshow", function (e) { if (e.persisted) close(false); });

  /* preview helper: ?menu=open renders the drawer open (screenshots only) */
  if (new URLSearchParams(location.search).get("menu") === "open") {
    var d = drawer.style.transition, b = backdrop.style.transition;
    drawer.style.transition = "none"; backdrop.style.transition = "none";
    open();
    setTimeout(function () { drawer.style.transition = d; backdrop.style.transition = b; }, 400);
  }
})();
