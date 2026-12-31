/* CLIO-DOWNLOADS.JS — direct links, version, release notes and history from GitHub Releases. */
(function () {
  "use strict";
  var API = "https://api.github.com/repos/jhosnodev/clio_reader/releases?per_page=9";
  var PATTERNS = {
    exe: /Setup.*\.exe$/i,
    appimage: /\.AppImage$/i,
    deb: /_amd64\.deb$/i,
    apk: /\.apk$/i,
    sums: /^SHA256SUMS\.txt$/i
  };
  var PLATFORM = { exe: "windows", appimage: "linux", deb: "linux", apk: "android" };
  var LABEL = { exe: "EXE", appimage: "AppImage", deb: "DEB", apk: "APK" };
  var COMMANDS = {
    exe: /Clio\.Reader\.Setup\.exe/g,
    appimage: /Clio\.Reader\.AppImage/g,
    deb: /clio-reader_amd64\.deb/g
  };
  var LOCALE = document.documentElement.lang === "es" ? "es" : "en-US";
  if (!window.fetch) return;

  function all(sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); }
  function el(tag, text) { var e = document.createElement(tag); if (text) e.textContent = text; return e; }
  function find(release, id) { return (release.assets || []).filter(function (a) { return PATTERNS[id].test(a.name); })[0]; }
  function date(iso) { return new Date(iso).toLocaleDateString(LOCALE, { year: "numeric", month: "long", day: "numeric" }); }

  /* only the feat/fix lines of the notes, without their commit prefix */
  function highlights(body) {
    var out = { feat: [], fix: [] };
    String(body || "").split(/\r?\n/).forEach(function (line) {
      var m = /^\s*[-*]\s+(feat|fix)(?:\([^)]*\))?!?:\s+(.+)$/.exec(line);
      if (m) out[m[1]].push(m[2].charAt(0).toUpperCase() + m[2].slice(1).replace(/[`*]/g, ""));
    });
    return out;
  }

  function paintLatest(release) {
    all("[data-release=tag]", function (e) { e.textContent = release.tag_name; });
    all("[data-release=url]", function (e) { e.href = release.html_url; });
    all("a[data-asset]", function (link) {
      var asset = find(release, link.getAttribute("data-asset"));
      if (!asset) return;
      link.href = asset.browser_download_url;
      link.title = release.tag_name;
      link.setAttribute("data-ga-app-version", release.tag_name); // GA4 param, see analytics.js
    });
    all("[data-file]", function (e) {
      var asset = find(release, e.getAttribute("data-file"));
      if (!asset) return;
      e.textContent = asset.name;
      e.appendChild(el("br"));
      e.appendChild(document.createTextNode(Math.round(asset.size / 1048576) + " MB"));
    });
    all("[data-cmd]", function (e) {
      var id = e.getAttribute("data-cmd"), asset = find(release, id);
      if (asset) e.textContent = e.textContent.replace(COMMANDS[id], asset.name);
    });

    var when = document.getElementById("newsDate"), time = when.querySelector("time");
    time.dateTime = release.published_at; time.textContent = date(release.published_at); when.hidden = false;

    var news = document.getElementById("news"), body = document.getElementById("newsBody"), found = highlights(release.body);
    if (!found.feat.length && !found.fix.length) return;
    body.textContent = ""; body.lang = "es";
    ["feat", "fix"].forEach(function (type) {
      if (!found[type].length) return;
      var title = el("h3", news.getAttribute("data-" + type)), list = el("ul");
      title.lang = document.documentElement.lang;
      found[type].forEach(function (text) { list.appendChild(el("li", text)); });
      body.appendChild(title); body.appendChild(list);
    });
  }

  function paintHistory(releases) {
    if (!releases.length) return;
    var list = document.getElementById("historyList");
    releases.forEach(function (release) {
      var row = el("li"), time = el("time", date(release.published_at)), files = el("span");
      time.dateTime = release.published_at;
      Object.keys(LABEL).forEach(function (id) {
        var asset = find(release, id);
        if (!asset) return;
        var link = el("a", LABEL[id]);
        link.href = asset.browser_download_url;
        link.setAttribute("aria-label", LABEL[id] + ", " + release.tag_name);
        link.setAttribute("data-ga-event", "clio_download");
        link.setAttribute("data-ga-download-platform", PLATFORM[id]);
        link.setAttribute("data-ga-download-format", id);
        link.setAttribute("data-ga-app-version", release.tag_name);
        files.appendChild(link);
      });
      row.appendChild(el("strong", release.tag_name)); row.appendChild(time); row.appendChild(files);
      list.appendChild(row);
    });
    document.getElementById("history").hidden = false;
  }

  fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(function (releases) {
      releases = releases.filter(function (r) { return !r.draft && !r.prerelease; });
      if (!releases.length) return;
      paintLatest(releases[0]);
      paintHistory(releases.slice(1));
    })
    .catch(function () {});
})();
