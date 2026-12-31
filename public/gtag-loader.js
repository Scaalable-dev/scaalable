window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
window.gtag = gtag;
gtag("js", new Date());
gtag("config", "G-CN7N9RTL4T");

(function () {
  var loaded = false;
  var fallbackTimer = 0;
  var events = ["pointerdown", "keydown", "touchstart", "scroll"];

  function injectGtag() {
    if (loaded) return;
    loaded = true;
    if (fallbackTimer) clearTimeout(fallbackTimer);
    for (var i = 0; i < events.length; i++) {
      window.removeEventListener(events[i], injectGtag, { passive: true });
    }
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=G-CN7N9RTL4T";
    document.head.appendChild(s);
  }

  for (var i = 0; i < events.length; i++) {
    window.addEventListener(events[i], injectGtag, { passive: true, once: true });
  }

  window.addEventListener(
    "load",
    function () {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(injectGtag, { timeout: 4000 });
      }
      fallbackTimer = window.setTimeout(injectGtag, 4000);
    },
    { once: true },
  );
})();
