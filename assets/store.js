/* Shows direct-buy buttons only when direct_links.json has a non-empty URL and enabled is not false.
   Companion Workbook boxes stay hidden until their flag is on, a price is configured and the title is not held. */
(function () {
  var cfgUrl = document.documentElement.getAttribute("data-direct-links") || "direct_links.json";
  var WORKER = "https://pns-books-paygate.yarosimpro.workers.dev";
  function show(productId, url, label) {
    var nodes = document.querySelectorAll('[data-direct-product="' + productId + '"]');
    nodes.forEach(function (el) {
      var a = el.querySelector("a.btn.direct") || el;
      if (a && a.tagName === "A") {
        a.href = url;
        if (label) a.textContent = label;
        a.style.display = "inline-block";
        el.style.display = "";
      } else {
        el.style.display = "";
      }
    });
  }
  function showCompanion(id, p) {
    var box = document.querySelector('[data-companion="' + id + '"]');
    if (!box) return;
    var okUrl = typeof p.url === "string" && p.url.indexOf(WORKER + "/buy/") === 0;
    var okPrice = typeof p.price_usd === "string" && /^[0-9]{1,3}[.][0-9]{2}$/.test(p.price_usd);
    if (p.enabled !== true || p.held === true || !okUrl || !okPrice) return;
    var a = box.querySelector("a.btn.direct");
    if (!a) return;
    a.href = p.url;
    a.textContent = "Buy the Companion Workbook PDF \u2014 $" + p.price_usd;
    box.hidden = false;
    box.style.display = "";
  }
  fetch(cfgUrl, { credentials: "same-origin" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) {
      if (!cfg || !cfg.products) return;
      Object.keys(cfg.products).forEach(function (id) {
        var p = cfg.products[id];
        if (!p) return;
        if (p.type === "digital-pdf-companion") { showCompanion(id, p); return; }
        if (p.enabled !== false && p.url && String(p.url).trim()) {
          var label = p.button_label || ("Buy direct \u2014 $" + p.price_usd);
          show(id, p.url, label);
        }
      });
    })
    .catch(function () { /* keep buttons hidden */ });
})();
