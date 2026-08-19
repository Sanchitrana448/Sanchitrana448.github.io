/* Project case studies. The content lives in #case-store in the document (so it
   is crawlable and still readable without JavaScript); this module lifts a copy
   into an accessible dialog on demand. */
(function () {
  "use strict";

  var modal = document.getElementById("case-modal");
  var body = document.getElementById("case-modal-body");
  var store = document.getElementById("case-store");
  if (!modal || !body || !store) return;

  var lastFocused = null;

  var FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "select:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");

  function focusable() {
    return Array.prototype.slice
      .call(modal.querySelectorAll(FOCUSABLE))
      .filter(function (el) {
        return el.offsetParent !== null || el === document.activeElement;
      });
  }

  function open(id) {
    var source = document.getElementById(id);
    if (!source) return;

    lastFocused = document.activeElement;

    var clone = source.cloneNode(true);
    clone.removeAttribute("id");

    var title = clone.querySelector(".case__title");
    if (title) {
      title.id = "case-modal-title";
      modal.setAttribute("aria-labelledby", "case-modal-title");
    }

    body.innerHTML = "";
    body.appendChild(clone);

    modal.hidden = false;
    /* Force a reflow so the transition has a starting state to animate from.
       Doing this synchronously rather than in requestAnimationFrame matters:
       rAF is paused in background tabs, which would otherwise leave the dialog
       open but invisible while still holding focus and the scroll lock. */
    void modal.offsetWidth;
    modal.classList.add("is-open");
    document.body.classList.add("is-locked");

    var closeBtn = modal.querySelector(".modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("is-locked");

    var done = function () {
      modal.hidden = true;
      body.innerHTML = "";
      modal.removeEventListener("transitionend", done);
    };

    /* transitionend can be skipped when motion is reduced — fall back on a timer. */
    modal.addEventListener("transitionend", done);
    window.setTimeout(done, 400);

    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.addEventListener("click", function (e) {
    var opener = e.target.closest("[data-case]");
    if (opener) {
      e.preventDefault();
      open(opener.getAttribute("data-case"));
      return;
    }
    if (e.target.closest("[data-close]")) {
      e.preventDefault();
      close();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;

    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }

    if (e.key !== "Tab") return;

    var items = focusable();
    if (!items.length) return;

    var first = items[0];
    var last = items[items.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
})();
