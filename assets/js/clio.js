/* CLIO.JS — /labs/clio/ and /es/labs/clio/: language link, visitor's system, copy buttons, Digicode phrase. */
(function () {
  "use strict";

  /* LANGUAGES — both pages are rendered server-side; the ES/EN link just switches page and remembers it. */
  var LANG = document.documentElement.lang === "es" ? "es" : "en", btn = document.getElementById("langBtn");
  var saved = null; try { saved = localStorage.getItem("jh-lang"); } catch (e) {}
  if (saved && saved !== LANG && btn && saved === btn.getAttribute("data-lang") && !location.hash) { location.replace(btn.href); return; }
  if (btn) btn.addEventListener("click", function () { try { localStorage.setItem("jh-lang", btn.getAttribute("data-lang")); } catch (e) {} });

  /* YOUR SYSTEM — chip on its card, and its button first in the hero */
  function detectOs() {
    var platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "", ua = navigator.userAgent;
    if (/android/i.test(ua)) return "android";
    if (/iphone|ipad|ipod/i.test(ua)) return null;
    if (/win/i.test(platform)) return "windows";
    if (/linux/i.test(platform)) return "linux";
    return null;
  }
  var os = detectOs(), CARD = { windows: "exe", linux: "appimage", android: "apk" };
  if (os) {
    var chip = document.querySelector('[data-platform="' + CARD[os] + '"] .chip');
    if (chip) chip.hidden = false;
    var action = document.querySelector('.pitch__actions [data-os="' + os + '"]');
    if (action) action.parentElement.insertBefore(action, action.parentElement.firstChild);
  }

  /* COPY */
  var copied = document.getElementById("install").getAttribute("data-copied");
  if (navigator.clipboard) [].forEach.call(document.querySelectorAll(".copy"), function (b) {
    var label = b.textContent;
    b.hidden = false;
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(b.closest(".code").querySelector("code").textContent).then(function () {
        b.textContent = copied;
        setTimeout(function () { b.textContent = label; }, 1600);
      }).catch(function () {});
    });
  });

  /* PHRASE — Digicode has only A-Z: press to read it, press again for another one */
  var phrase = document.getElementById("phrase"), phrases = JSON.parse(phrase.getAttribute("data-phrases"));
  var at = Math.floor(Math.random() * phrases.length), open = false;
  function digicode(text) { return text.normalize("NFD").replace(/[^A-Za-z ]/g, "").replace(/ +/g, " ").trim(); }
  function paint() {
    phrase.classList.toggle("is-open", open);
    phrase.textContent = open ? phrases[at] : digicode(phrases[at]);
    phrase.setAttribute("aria-label", phrases[at] + " " + phrase.getAttribute(open ? "data-next" : "data-hint"));
  }
  phrase.addEventListener("click", function () {
    if (open) at = (at + 1) % phrases.length;
    open = !open; paint();
  });
  paint();
})();
