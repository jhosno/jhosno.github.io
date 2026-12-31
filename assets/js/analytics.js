/**
 * analytics.js — Custom GA4 events, declared in the HTML.
 *
 * Loaded only in production, next to gtag (_includes/seo/analytics.html).
 * A click on any [data-ga-event] element sends that event; every other
 * data-ga-* attribute becomes a parameter (data-ga-plan-id → plan_id).
 * site_language is always added; plan names stay in English in both languages.
 */
(function () {
  "use strict";
  var PREFIX = "data-ga-";

  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-ga-event]");
    if (!el || typeof window.gtag !== "function") return;

    var params = { site_language: document.documentElement.lang };
    [].forEach.call(el.attributes, function (attr) {
      if (attr.name.indexOf(PREFIX) !== 0 || attr.name === "data-ga-event") return;
      params[attr.name.slice(PREFIX.length).replace(/-/g, "_")] = attr.value;
    });
    window.gtag("event", el.getAttribute("data-ga-event"), params);
  });
})();
