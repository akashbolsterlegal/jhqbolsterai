/* Runs in <head>, before first paint.
   - .motion: entrance animations, unless the visitor prefers reduced motion */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) root.classList.add("motion");
})();
