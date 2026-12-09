/* Reader Notes signup: posts to the Kit form endpoint. Works without JS as a normal form post. */
(function () {
  var forms = document.querySelectorAll("form.nl-form[data-kit-form]");
  if (!forms.length || !window.fetch || !window.FormData) return;
  forms.forEach(function (form) {
    var status = form.querySelector(".nl-status");
    var button = form.querySelector("button[type=submit]");
    var guardBox = null;
    function say(msg, isError) {
      if (!status) return;
      status.textContent = msg;
      status.classList.toggle("nl-error", !!isError);
      status.setAttribute("role", isError ? "alert" : "status");
    }
    var GUARD_HOST_RE = /^https:\/\/([a-z0-9-]+\.)*(kit\.com|convertkit\.com)(\/|$)/i;
    function showGuard(url) {
      // Only ever frame Kit's own https pages (the URL comes from the network response).
      if (typeof url !== "string" || !GUARD_HOST_RE.test(url)) { say("Something went wrong. Please try again, or email pnsgloballlc@gmail.com.", true); return; }
      var guardOrigin = new URL(url).origin;
      // Kit sometimes asks for a quick human check. Show it right here instead of leaving the page.
      if (guardBox) guardBox.remove();
      guardBox = document.createElement("div");
      guardBox.className = "nl-guard";
      var f = document.createElement("iframe");
      f.src = url; f.title = "Security check from Kit"; f.width = "100%"; f.height = "500";
      f.setAttribute("loading", "eager");
      guardBox.appendChild(f);
      form.appendChild(guardBox);
      window.addEventListener("message", function (ev) {
        if (ev.source !== f.contentWindow || ev.origin !== guardOrigin || !ev.data || ev.data.name !== "ckjs:guard:size") return;
        if (ev.data.height) f.height = String(Math.min(Number(ev.data.height) || 500, 620));
      });
      say("One quick security check, then you are signed up. Tap the box below.", false);
      f.focus();
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = form.querySelector("input[name=email_address]");
      var v = email ? email.value.trim() : "";
      if (email) email.value = v;
      if (!v) { say("Please enter your email address.", true); email.setAttribute("aria-invalid", "true"); email.focus(); return; }
      if (!email.checkValidity()) { say("That does not look like an email address. Please check it and try again.", true); email.setAttribute("aria-invalid", "true"); email.focus(); return; }
      email.removeAttribute("aria-invalid");
      if (button) button.disabled = true;
      say("Sending...", false);
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var st = data && data.status;
          if (st === "success") {
            var next = form.getAttribute("data-thanks") || "";
            // Same-site page names only (no schemes, no other hosts).
            window.location.href = /^[a-z0-9-]+\.html$/i.test(next) ? next : "thanks.html";
          } else if (st === "quarantined" && data.url) {
            showGuard(data.url);
            if (button) button.disabled = false;
          } else {
            var msgs = ((data && data.errors && data.errors.messages) || []).filter(function (m) { return !/bot quarantine/i.test(m); });
            var emailBad = (data && data.errors && data.errors.fields || []).indexOf("email_address") >= 0;
            say(emailBad ? "That email address was not accepted. Please check it and try again."
                : (msgs.length ? "Could not sign you up: " + msgs.join(". ") : "Something went wrong. Please try again, or email pnsgloballlc@gmail.com."), true);
            if (button) button.disabled = false;
          }
        })
        .catch(function () {
          // Network or parsing problem: fall back to a normal form post.
          form.submit();
        });
    });
  });
})();
