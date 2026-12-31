(function () {
  "use strict";
  var API = "https://api.github.com/repos/jhosnodev/clio_reader/releases/latest";
  var PATTERNS = {
    exe: /Setup.*\.exe$/i,
    deb: /_amd64\.deb$/i,
    appimage: /\.AppImage$/i,
    apk: /\.apk$/i
  };
  var links = document.querySelectorAll("a[data-asset]");
  if (!links.length || !window.fetch) return;

  fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(function (release) {
      var assets = release.assets || [];
      links.forEach(function (link) {
        var pattern = PATTERNS[link.getAttribute("data-asset")];
        var asset = pattern && assets.filter(function (a) { return pattern.test(a.name); })[0];
        if (!asset) return;
        link.href = asset.browser_download_url;
        link.title = release.tag_name;
        link.setAttribute("data-ga-app-version", release.tag_name); // GA4 param, see analytics.js
      });
    })
    .catch(function () {});
})();
