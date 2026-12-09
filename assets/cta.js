/* Shows the free-plan bar after the reader has scrolled 40% of the page. */
(function () {
  var bar = document.querySelector("[data-cta-bar]");
  if (!bar) return;
  var shown = false;

  function update() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var ratio = max <= 0 ? 0 : window.scrollY / max;
    var on = ratio >= 0.4;
    if (on === shown) return;
    shown = on;
    bar.hidden = !on;
    document.body.classList.toggle("cta-open", on);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
