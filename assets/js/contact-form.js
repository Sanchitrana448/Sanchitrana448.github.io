/* Contact form, copy-to-clipboard and the footer year.

   By default the form composes a message in the visitor's own mail client, so
   the site needs no backend and stores nothing. To collect submissions on a
   service instead (Formspree, Getform, Basin, your own API), put its POST URL
   in ENDPOINT below — everything else keeps working unchanged. */
(function () {
  "use strict";

  var ENDPOINT = "";
  var ADDRESS = "sanchitrana448@gmail.com";

  /* ---- Footer year ------------------------------------------------------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---- Copy email -------------------------------------------------------- */

  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    var copyLabel = copyBtn.innerHTML;
    copyBtn.addEventListener("click", function () {
      var restore = function (msg) {
        copyBtn.textContent = msg;
        window.setTimeout(function () {
          copyBtn.innerHTML = copyLabel;
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ADDRESS).then(
          function () {
            restore("Copied ✓");
          },
          function () {
            restore(ADDRESS);
          }
        );
      } else {
        restore(ADDRESS);
      }
    });
  }

  /* ---- Form -------------------------------------------------------------- */

  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = document.getElementById("cf-status");
  var fields = ["name", "email", "subject", "message"];

  function fieldEls(key) {
    return {
      input: document.getElementById("cf-" + key),
      error: document.getElementById("cf-" + key + "-err")
    };
  }

  function setError(key, message) {
    var f = fieldEls(key);
    if (!f.input || !f.error) return;
    f.error.textContent = message || "";
    if (message) f.input.setAttribute("aria-invalid", "true");
    else f.input.removeAttribute("aria-invalid");
  }

  function validate(key) {
    var f = fieldEls(key);
    if (!f.input) return true;
    var value = f.input.value.trim();

    if (!value) {
      setError(key, "This field is required.");
      return false;
    }
    if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(key, "Enter a valid email address.");
      return false;
    }
    if (key === "message" && value.length < 12) {
      setError(key, "A little more detail, please (at least 12 characters).");
      return false;
    }
    setError(key, "");
    return true;
  }

  fields.forEach(function (key) {
    var f = fieldEls(key);
    if (!f.input) return;
    f.input.addEventListener("blur", function () {
      validate(key);
    });
    f.input.addEventListener("input", function () {
      if (f.input.getAttribute("aria-invalid") === "true") validate(key);
    });
  });

  function values() {
    var out = {};
    fields.forEach(function (key) {
      var f = fieldEls(key);
      out[key] = f.input ? f.input.value.trim() : "";
    });
    return out;
  }

  function say(message) {
    if (status) status.textContent = message;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var ok = true;
    var firstBad = null;
    fields.forEach(function (key) {
      if (!validate(key)) {
        ok = false;
        if (!firstBad) firstBad = fieldEls(key).input;
      }
    });

    if (!ok) {
      say("Please fix the highlighted fields and try again.");
      if (firstBad) firstBad.focus();
      return;
    }

    var v = values();

    if (ENDPOINT) {
      say("Sending…");
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(v)
      })
        .then(function (res) {
          if (!res.ok) throw new Error("Request failed");
          form.reset();
          say("Thank you — your message has been sent. I will reply shortly.");
        })
        .catch(function () {
          say("Something went wrong. Please email " + ADDRESS + " directly.");
        });
      return;
    }

    var body =
      v.message +
      "\n\n—\n" +
      v.name +
      "\n" +
      v.email;

    var href =
      "mailto:" +
      ADDRESS +
      "?subject=" +
      encodeURIComponent(v.subject) +
      "&body=" +
      encodeURIComponent(body);

    say("Opening your email client with the message ready to send…");
    window.location.href = href;
  });
})();
