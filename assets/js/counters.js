/* Animated counters for [data-count]. The final value is already in the markup,
   so the number is correct with JavaScript disabled or motion reduced. */
(function () {
  "use strict";

  var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  if (!nodes.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  function run(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target) || target === 0) return;

    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var decimals = (String(target).split(".")[1] || "").length;
    var duration = 1100;
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / duration, 1);
      /* easeOutCubic */
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (t < 1) window.requestAnimationFrame(frame);
    }

    el.textContent = prefix + (0).toFixed(decimals) + suffix;
    window.requestAnimationFrame(frame);
  }

  var io = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  nodes.forEach(function (el) {
    io.observe(el);
  });
})();
