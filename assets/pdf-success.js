/* Companion Workbook download page: asks the paygate Worker to verify the Stripe Checkout Session, then shows the download link. */
(function () {
  var WORKER = "https://pns-books-paygate.yarosimpro.workers.dev";
  var box = document.getElementById("pdf-status");
  if (!box) return;
  function say(text) { box.textContent = ""; var p = document.createElement("p"); p.textContent = text; box.appendChild(p); }
  var sid = new URLSearchParams(location.search).get("session_id") || "";
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,250}$/.test(sid)) {
    say("This page needs the link Stripe sends you to after checkout. If you paid, use the link in your Stripe receipt email or contact pnsgloballlc@gmail.com.");
    return;
  }
  fetch(WORKER + "/claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session_id: sid }) })
    .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
    .then(function (x) {
      var j = x.j || {};
      if (x.s === 200 && typeof j.download_url === "string" && j.download_url.indexOf(WORKER + "/dl?t=") === 0) {
        box.textContent = "";
        var p1 = document.createElement("p"); p1.textContent = "Payment confirmed. Thank you!"; box.appendChild(p1);
        var a = document.createElement("a"); a.className = "btn"; a.href = j.download_url; a.rel = "noopener";
        a.textContent = "Download " + String(j.title || "your PDF"); box.appendChild(a);
        var p2 = document.createElement("p"); p2.className = "fine";
        p2.textContent = "Link expires " + new Date(j.expires_at).toLocaleString() + " \u00b7 downloads left: " + String(j.downloads_left); box.appendChild(p2);
      } else if (j.error === "not_paid") { say("Stripe has not confirmed this payment yet. If you just paid, wait a minute and reload this page."); }
      else if (j.error === "link_expired") { say("This download link has expired. Email pnsgloballlc@gmail.com with your receipt and we will re-send your file."); }
      else if (x.s === 429) { say("Too many attempts. Please wait a minute and reload."); }
      else { say("We could not verify this purchase. If you paid, email pnsgloballlc@gmail.com with your Stripe receipt."); }
    })
    .catch(function () { say("We could not reach the download service. Please reload in a minute."); });
})();
