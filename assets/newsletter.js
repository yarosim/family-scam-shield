/* Reader Notes signup: posts to the Kit form endpoint. Works without JS as a normal form post. */
(function () {
  var forms = document.querySelectorAll("form.nl-form[data-kit-form]");
  if (!forms.length || !window.fetch || !window.FormData) return;
  forms.forEach(function (form) {
    var status = form.querySelector(".nl-status");
    var button = form.querySelector("button[type=submit]");
    function say(msg) { if (status) status.textContent = msg; }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = form.querySelector("input[name=email_address]");
      if (email && !email.checkValidity()) { say("Please enter a valid email address."); email.focus(); return; }
      if (button) button.disabled = true;
      say("Sending...");
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var st = data && data.status;
          if (st === "success") {
            window.location.href = form.getAttribute("data-thanks") || "thanks.html";
          } else if (st === "quarantined" && data.url) {
            say("One quick check to prove you are not a bot. Opening it now...");
            window.location.href = data.url;
          } else {
            var msgs = (data && data.errors && data.errors.messages) || [];
            say(msgs.length ? "Could not sign you up: " + msgs.join(". ") : "Something went wrong. Please try again.");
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
