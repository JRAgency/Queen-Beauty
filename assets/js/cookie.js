/* ============================================================
   QUEEN BEAUTY — Cookie-Consent (DSGVO)
   - Keine Cookies/externe Inhalte vor Zustimmung
   - Kategorien: Notwendig (immer), Externe Medien (Google Maps)
   - Speicherung der Einwilligung in localStorage (technisch notwendig)
   ============================================================ */
(function () {
  "use strict";
  var STORAGE_KEY = "qb-consent-v1";
  var doc = document;

  function readConsent() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch (e) { return null; }
  }
  function saveConsent(external) {
    var data = { v: 1, necessary: true, external: !!external, ts: new Date().toISOString() };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
    return data;
  }
  function hasDecision() { return !!readConsent(); }
  function externalAllowed() { var c = readConsent(); return !!(c && c.external); }

  /* ---------- Externe Einbettungen (z. B. Google Maps) ---------- */
  function renderEmbeds() {
    var boxes = doc.querySelectorAll('.consent-box[data-embed]');
    boxes.forEach(function (box) {
      if (box.getAttribute("data-loaded") === "1") return;
      if (externalAllowed()) {
        var src = box.getAttribute("data-embed-src");
        var title = box.getAttribute("data-embed-title") || "Eingebetteter Inhalt";
        if (src) {
          var wrap = doc.createElement("div");
          wrap.className = "consent-box__embed";
          var iframe = doc.createElement("iframe");
          iframe.src = src;
          iframe.title = title;
          iframe.loading = "lazy";
          iframe.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
          iframe.setAttribute("allowfullscreen", "");
          wrap.appendChild(iframe);
          box.innerHTML = "";
          box.appendChild(wrap);
          box.setAttribute("data-loaded", "1");
          box.classList.add("is-loaded");
        }
      }
    });
  }

  /* ---------- Banner ---------- */
  var bannerEl, modalEl;

  function buildBanner() {
    bannerEl = doc.createElement("div");
    bannerEl.className = "cookie-banner";
    bannerEl.setAttribute("role", "dialog");
    bannerEl.setAttribute("aria-label", "Cookie-Hinweis");
    bannerEl.setAttribute("aria-live", "polite");
    bannerEl.innerHTML =
      '<div class="cookie-banner__card">' +
        '<div class="cookie-banner__icon" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 108.9 14.5A4 4 0 0116 12a3 3 0 01-3-3 3 3 0 01-3-3 3.5 3.5 0 01.4-1.7A10 10 0 0012 2z"/><circle cx="9" cy="12" r="1"/><circle cx="14" cy="15" r="1"/><circle cx="15" cy="9" r="1"/></svg>' +
        '</div>' +
        '<div class="cookie-banner__body">' +
          '<h3>Wir respektieren Ihre Privatsphäre</h3>' +
          '<p>Wir verwenden nur technisch notwendige Cookies. Externe Inhalte wie Google&nbsp;Maps werden erst nach Ihrer Zustimmung geladen. Mehr dazu in unserer <a href="datenschutz.html">Datenschutzerklärung</a> und <a href="cookie-richtlinie.html">Cookie-Richtlinie</a>.</p>' +
        '</div>' +
        '<div class="cookie-banner__actions">' +
          '<button type="button" class="btn btn-ghost cookie-btn" data-cc="settings">Einstellungen</button>' +
          '<button type="button" class="btn btn-ghost cookie-btn" data-cc="necessary">Nur notwendige</button>' +
          '<button type="button" class="btn btn-primary cookie-btn" data-cc="all">Alle akzeptieren</button>' +
        '</div>' +
      '</div>';
    doc.body.appendChild(bannerEl);
    bannerEl.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cc]");
      if (!btn) return;
      var a = btn.getAttribute("data-cc");
      if (a === "all") { saveConsent(true); closeBanner(); renderEmbeds(); }
      else if (a === "necessary") { saveConsent(false); closeBanner(); }
      else if (a === "settings") { openModal(); }
    });
    requestAnimationFrame(function () { bannerEl.classList.add("is-visible"); });
  }

  function closeBanner() {
    if (!bannerEl) return;
    bannerEl.classList.remove("is-visible");
    setTimeout(function () { if (bannerEl && bannerEl.parentNode) bannerEl.parentNode.removeChild(bannerEl); bannerEl = null; }, 450);
  }

  /* ---------- Einstellungs-Modal ---------- */
  function buildModal() {
    var c = readConsent();
    var extChecked = c && c.external ? "checked" : "";
    modalEl = doc.createElement("div");
    modalEl.className = "cookie-modal";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-label", "Cookie-Einstellungen");
    modalEl.innerHTML =
      '<div class="cookie-modal__backdrop" data-cc="close"></div>' +
      '<div class="cookie-modal__card">' +
        '<button class="cookie-modal__close" data-cc="close" aria-label="Schließen">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
        '<span class="eyebrow">Datenschutz</span>' +
        '<h3 class="cookie-modal__title">Cookie-Einstellungen</h3>' +
        '<p class="cookie-modal__intro">Entscheiden Sie selbst, welche Inhalte geladen werden dürfen. Ihre Auswahl können Sie jederzeit über den Footer ändern.</p>' +
        '<div class="cookie-opt">' +
          '<div class="cookie-opt__head"><div><h4>Notwendige Cookies</h4><p>Für den technischen Betrieb der Website erforderlich. Immer aktiv.</p></div>' +
          '<label class="cookie-switch is-locked"><input type="checkbox" checked disabled><span class="cookie-switch__track"></span></label></div>' +
        '</div>' +
        '<div class="cookie-opt">' +
          '<div class="cookie-opt__head"><div><h4>Externe Medien</h4><p>Lädt eingebettete Inhalte wie Google&nbsp;Maps. Dabei können Daten an Google übertragen werden.</p></div>' +
          '<label class="cookie-switch"><input type="checkbox" id="cc-external" ' + extChecked + '><span class="cookie-switch__track"></span></label></div>' +
        '</div>' +
        '<div class="cookie-modal__actions">' +
          '<button type="button" class="btn btn-ghost" data-cc="save-necessary">Nur notwendige</button>' +
          '<button type="button" class="btn btn-primary" data-cc="save">Auswahl speichern</button>' +
        '</div>' +
      '</div>';
    doc.body.appendChild(modalEl);
    doc.body.style.overflow = "hidden";
    modalEl.addEventListener("click", function (e) {
      var t = e.target.closest("[data-cc]");
      if (!t) return;
      var a = t.getAttribute("data-cc");
      if (a === "close") closeModal();
      else if (a === "save") { var ext = modalEl.querySelector("#cc-external").checked; saveConsent(ext); closeModal(); closeBanner(); renderEmbeds(); }
      else if (a === "save-necessary") { saveConsent(false); closeModal(); closeBanner(); }
    });
    requestAnimationFrame(function () { modalEl.classList.add("is-visible"); });
  }
  function openModal() { if (!modalEl) buildModal(); }
  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.remove("is-visible");
    doc.body.style.overflow = "";
    setTimeout(function () { if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl); modalEl = null; }, 400);
  }

  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && modalEl) closeModal(); });

  /* ---------- Öffentliche API (Footer-Link) ---------- */
  window.qbCookies = { open: openModal, reset: function () { try { localStorage.removeItem(STORAGE_KEY); } catch (e) {} location.reload(); } };
  doc.addEventListener("click", function (e) {
    var link = e.target.closest("[data-cookie-settings]");
    if (link) { e.preventDefault(); openModal(); }
  });

  /* ---------- In-Content "Karte anzeigen" Buttons ---------- */
  doc.addEventListener("click", function (e) {
    var acc = e.target.closest("[data-consent-accept]");
    if (!acc) return;
    e.preventDefault();
    saveConsent(true);
    closeBanner();
    renderEmbeds();
  });

  /* ---------- Init ---------- */
  function init() {
    renderEmbeds();
    if (!hasDecision()) buildBanner();
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();
