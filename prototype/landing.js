(function () {
  "use strict";

  var I18N = window.FOOBOW_LANDING_I18N;
  var STORAGE_KEY = "foobow.locale.v1";

  function resolveInitialLocale() {
    var requested = new URLSearchParams(location.search).get("lang");
    if (requested === "zh") return "zh-Hans";
    if (I18N.locales.includes(requested)) return requested;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) saved = JSON.parse(localStorage.getItem("foobow.prototype.state.v1"))?.language;
      if (saved && I18N.locales.indexOf(saved) !== -1) {
        return saved;
      }
    } catch (error) {
      // Storage may be unavailable; fall through to detection.
    }
    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh") === 0) return "zh-Hans";
    for (var i = 0; i < I18N.locales.length; i += 1) {
      if (nav.indexOf(I18N.locales[i].toLowerCase().slice(0, 2)) === 0) {
        return I18N.locales[i];
      }
    }
    return "zh-Hans";
  }

  function dailyIndex(length) {
    var start = Date.UTC(new Date().getFullYear(), 0, 0);
    var day = Math.floor((Date.now() - start) / 86400000);
    return ((day % length) + length) % length;
  }

  var state = {
    locale: resolveInitialLocale(),
    phraseIndex: 0
  };

  function copy() {
    return I18N.ui[state.locale] || I18N.ui.en;
  }

  function buildLangSwitcher() {
    var select = document.getElementById("languageSelect");
    select.replaceChildren();
    I18N.locales.forEach(function (code) {
      var option = document.createElement("option");
      option.value = code;
      option.textContent = I18N.langNames[code];
      if (code === state.locale) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener("change", function () {
      setLocale(select.value);
    });
  }

  function applyText() {
    var ui = copy();
    document.documentElement.lang = ui.htmlLang;
    document.title = ui.metaTitle;
    var meta = document.getElementById("metaDescription");
    if (meta) meta.setAttribute("content", ui.metaDescription);
    document.getElementById("coupletTagline").textContent = I18N.coupletTagline.replace("；", "\n");

    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var value = ui[node.dataset.i18n];
      if (typeof value === "string") node.textContent = value;
    });
    document.querySelectorAll("[data-home]").forEach(function (node) {
      node.textContent = I18N.home[node.dataset.home][state.locale];
    });
    document.getElementById("koiName").textContent =
      I18N.names.lake[state.locale] + " · " + I18N.names.koi[state.locale];
    document.getElementById("homeKoi").href = koiReleaseAddress("lake", "/") || "/play/koi-release/";
  }

  // Keep this small plain-script builder in step with app/app.js (unit tested).
  function koiReleaseAddress(place, from = "/") {
    if (location.protocol === "file:" || place !== "lake") return null;
    const query = new URLSearchParams({ lang: state.locale, from });
    return "/play/koi-release/?" + query;
  }

  function buildPhraseWall() {
    var wall = document.getElementById("phraseWall");
    wall.replaceChildren();
    I18N.phrases.forEach(function (phrase) {
      var chip = document.createElement("figure");
      chip.className = "phrase-chip";
      var zh = document.createElement("p");
      zh.className = "zh";
      zh.textContent = phrase.zh;
      var gloss = document.createElement("figcaption");
      gloss.className = "gloss";
      gloss.textContent = phrase.gloss[state.locale] || phrase.gloss.en;
      chip.append(zh, gloss);
      wall.appendChild(chip);
    });
  }

  function renderRotator() {
    var phrase = I18N.phrases[state.phraseIndex];
    document.getElementById("phraseZh").textContent = phrase.zh;
    document.getElementById("phraseGloss").textContent =
      phrase.gloss[state.locale] || phrase.gloss.en;
  }

  var flower;
  function floatLotus() {
    var rotator = document.querySelector(".phrase-rotator");
    state.phraseIndex = (state.phraseIndex + 1) % I18N.phrases.length;
    rotator.hidden = false;
    renderRotator();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || location.protocol === "file:") return;
    import("./assets/lake/scene.mjs").then(function (module) {
      if (!flower) flower = module.createBloom(document.getElementById("lakeScene"));
      return flower.show();
    }).catch(function () { /* The text blessing works without graphics. */ });
  }

  function setLocale(locale) {
    if (I18N.locales.indexOf(locale) === -1) return;
    state.locale = locale;
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch (error) {
      // Non-fatal if storage is blocked.
    }
    render();
  }

  function render() {
    applyText();
    renderLandscape(state.locale);
    buildPhraseWall();
    renderRotator();
    document.dispatchEvent(new CustomEvent("foobow:home", { detail: { locale: state.locale } }));
  }

  function init() {
    state.phraseIndex = dailyIndex(I18N.phrases.length);
    buildLangSwitcher();
    try { localStorage.setItem(STORAGE_KEY, state.locale); } catch { /* Use browser language for this visit. */ }
    render();
    document.getElementById("offer").addEventListener("click", floatLotus);
  }

  // This plain script follows the page markup; do not wait for deferred modules.
  init();
})();
