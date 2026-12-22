/* Bolster.AI — JHQ member landing page
   - Header: shows only at the top of the page; phone and tablet menu
   - Buttons that lead to the form scroll to it and focus the first field
   - Reveals and staggers as sections scroll into view
*/
(function () {
  "use strict";

  var root = document.documentElement;
  var motion = root.classList.contains("motion");

  /* ---------- Menu (phones and tablets) ---------- */
  var menuBtn = document.querySelector("[data-menu-btn]");
  var menu = document.querySelector("[data-menu]");

  function setMenu(open, returnFocus) {
    if (!menuBtn || !menu) return;
    root.classList.toggle("is-menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (!open && returnFocus) menuBtn.focus();
  }
  function menuOpen() { return root.classList.contains("is-menu-open"); }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(!menuOpen()); });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuOpen()) setMenu(false, true);
    });
    document.addEventListener("click", function (event) {
      if (menuOpen() && !event.target.closest(".site-header")) setMenu(false);
    });
    var desktop = window.matchMedia("(min-width: 1081px)");
    var onDesktop = function () { if (desktop.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);
  }

  /* ---------- Header: only at the top of the page ---------- */
  function onScroll() {
    var scrolled = window.scrollY > 8;
    root.classList.toggle("is-scrolled", scrolled);
    if (scrolled && menuOpen()) setMenu(false);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Buttons that lead to the form: scroll, then focus the first field ---------- */
  var formCard = document.getElementById("create-account");
  document.querySelectorAll('a[href="#create-account"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (!formCard) return;
      event.preventDefault();
      formCard.scrollIntoView({ behavior: motion ? "smooth" : "auto", block: "center" });
      var first = formCard.querySelector("form:not([hidden]) input:not([type=hidden]):not([tabindex='-1'])");
      if (first) first.focus({ preventScroll: true });
    });
  });

  /* ---------- MILO: the phrase folds down to M I L O, then opens again ----------
     Runs only while the section is on screen, and not at all for visitors who
     prefer reduced motion (the phrase then stays open). */
  var miloEl = document.querySelector("[data-milo]");
  if (miloEl && motion) {
    var miloWords = miloEl.querySelector(".milo-words");
    var rests = miloEl.querySelectorAll(".milo-rest");
    var miloTimer = null;
    var miloFolded = false;

    /* each word opens to its own width, and the block keeps its open height so the
       page below doesn't jump when the words fold onto one line */
    var measureMilo = function () {
      var folded = miloWords.classList.contains("is-folded");
      miloWords.classList.add("is-measuring");
      miloWords.classList.remove("is-folded");
      miloWords.style.removeProperty("--milo-h");
      Array.prototype.forEach.call(rests, function (rest) {
        rest.style.removeProperty("--w");
        rest.style.setProperty("--w", rest.scrollWidth + 1 + "px");
      });
      miloWords.style.setProperty("--milo-h", miloWords.offsetHeight + "px");
      miloWords.classList.toggle("is-folded", folded);
      void miloWords.offsetWidth; /* apply the snap before transitions return */
      miloWords.classList.remove("is-measuring");
    };
    var miloStep = function () {
      miloFolded = !miloFolded;
      miloWords.classList.toggle("is-folded", miloFolded);
      miloTimer = window.setTimeout(miloStep, miloFolded ? 2200 : 3400);
    };

    measureMilo();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureMilo);
    var miloResize = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(miloResize);
      miloResize = window.setTimeout(measureMilo, 150);
    });

    new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting;
      window.clearTimeout(miloTimer);
      if (visible) {
        miloTimer = window.setTimeout(miloStep, 1800);
      } else {
        miloFolded = false;
        miloWords.classList.remove("is-folded");
      }
    }, { threshold: 0.4 }).observe(miloEl);
  }

  /* ---------- Reveals and staggers ---------- */
  /* stagger order (CSP-safe: set from script, not inline style attributes) */
  document.querySelectorAll("[data-stagger]").forEach(function (parent) {
    Array.prototype.forEach.call(parent.children, function (child, i) {
      child.style.setProperty("--i", i);
    });
  });

  var targets = document.querySelectorAll("[data-reveal], [data-stagger]");

  function enter(el) {
    el.classList.add("is-in");
    /* once the entrance has played, hand the cards back to their hover transitions */
    if (el.hasAttribute("data-stagger")) {
      window.setTimeout(function () { el.classList.add("is-settled"); }, 1600);
    }
  }

  if (motion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        enter(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(enter);
  }
})();
