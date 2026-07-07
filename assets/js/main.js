/* ============================================================
   QUEEN BEAUTY — Interaktionen & Animationen
   ============================================================ */
(function () {
  "use strict";

  const doc = document;
  const body = doc.body;

  /* ---------- Header scroll state ---------- */
  const siteHeader = doc.querySelector(".site-header");
  function handleScroll() {
    if (!siteHeader) return;
    if (window.scrollY > 40) siteHeader.classList.add("scrolled");
    else siteHeader.classList.remove("scrolled");
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ---------- Mobile nav ---------- */
  const toggle = doc.querySelector(".nav__toggle");
  const backdrop = doc.querySelector(".nav-backdrop");
  function closeNav() { body.classList.remove("nav-open"); }
  if (toggle) {
    toggle.addEventListener("click", function () { body.classList.toggle("nav-open"); });
  }
  if (backdrop) backdrop.addEventListener("click", closeNav);
  doc.querySelectorAll(".nav__link").forEach(function (l) { l.addEventListener("click", closeNav); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });

  /* ---------- Scroll reveal (robust, ohne IntersectionObserver-Abhängigkeit) ---------- */
  const revealEls = Array.prototype.slice.call(doc.querySelectorAll("[data-reveal]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    let revealTicking = false;
    function revealInView() {
      const vh = window.innerHeight || doc.documentElement.clientHeight;
      for (let i = revealEls.length - 1; i >= 0; i--) {
        const el = revealEls[i];
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.9 && rect.bottom > 0) {
          el.classList.add("is-visible");
          revealEls.splice(i, 1);
        }
      }
      revealTicking = false;
    }
    function onRevealScroll() {
      if (!revealTicking) { window.requestAnimationFrame(revealInView); revealTicking = true; }
    }
    window.addEventListener("scroll", onRevealScroll, { passive: true });
    window.addEventListener("resize", onRevealScroll, { passive: true });
    window.addEventListener("load", revealInView);
    revealInView();
    // Failsafe (letzte Absicherung): sollte scroll je ausfallen, nichts bleibt dauerhaft verborgen
    setTimeout(function () { if (revealEls.length) revealInView(); }, 1200);
  }

  /* ---------- Dezenter Parallax ---------- */
  const parallaxEls = doc.querySelectorAll("[data-parallax]");
  let ticking = false;
  function parallax() {
    parallaxEls.forEach(function (el) {
      const speed = parseFloat(el.getAttribute("data-parallax")) || 0.15;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2 - window.innerHeight / 2;
      el.style.transform = "translate3d(0," + (-center * speed).toFixed(1) + "px,0)";
    });
    ticking = false;
  }
  if (parallaxEls.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(parallax); ticking = true; }
    }, { passive: true });
    parallax();
  }

  /* ---------- FAQ accordion ---------- */
  doc.querySelectorAll(".faq__q").forEach(function (q) {
    q.addEventListener("click", function () {
      const item = q.closest(".faq__item");
      const answer = item.querySelector(".faq__a");
      const isOpen = item.classList.contains("open");
      // Optional: close siblings for classic accordion
      const group = item.parentElement;
      group.querySelectorAll(".faq__item.open").forEach(function (other) {
        if (other !== item) {
          other.classList.remove("open");
          other.querySelector(".faq__a").style.maxHeight = null;
          other.querySelector(".faq__q").setAttribute("aria-expanded", "false");
        }
      });
      if (isOpen) {
        item.classList.remove("open");
        answer.style.maxHeight = null;
        q.setAttribute("aria-expanded", "false");
      } else {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Preis-Tabs ---------- */
  doc.querySelectorAll("[data-tabs]").forEach(function (wrap) {
    const tabs = wrap.querySelectorAll(".price-tab");
    const panels = doc.querySelectorAll(".price-panel");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const target = tab.getAttribute("data-tab");
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        panels.forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-panel") === target);
        });
      });
    });
  });

  /* ---------- Counter animation ---------- */
  const counters = doc.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    const cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.getAttribute("data-count"));
        const suffix = el.getAttribute("data-suffix") || "";
        const dur = 1600;
        const start = performance.now();
        function tick(now) {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = target % 1 === 0 ? Math.floor(eased * target) : (eased * target).toFixed(1);
          el.textContent = val + suffix;
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = target + suffix;
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Before / After slider ---------- */
  doc.querySelectorAll(".ba").forEach(function (ba) {
    const handle = ba.querySelector(".ba__handle");
    const grip = ba.querySelector(".ba__grip");
    let dragging = false;
    function setPos(clientX) {
      const rect = ba.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(2, Math.min(98, pct));
      ba.style.setProperty("--pos", pct + "%");
    }
    function down(e) { dragging = true; ba.style.cursor = "ew-resize"; setPos((e.touches ? e.touches[0] : e).clientX); }
    function move(e) { if (!dragging) return; setPos((e.touches ? e.touches[0] : e).clientX); }
    function up() { dragging = false; ba.style.cursor = ""; }
    (grip || ba).addEventListener("mousedown", down);
    ba.addEventListener("mousedown", down);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    (grip || ba).addEventListener("touchstart", down, { passive: true });
    ba.addEventListener("touchmove", move, { passive: true });
    ba.addEventListener("touchend", up);
  });

  /* ---------- Aktuelles Jahr ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Öffnungsstatus (Mo–Fr 9–18) ---------- */
  doc.querySelectorAll("[data-open-status]").forEach(function (el) {
    const now = new Date();
    const day = now.getDay(); // 0 So ... 6 Sa
    const hour = now.getHours();
    const isOpen = day >= 1 && day <= 5 && hour >= 9 && hour < 18;
    el.textContent = isOpen ? "Jetzt geöffnet" : "Aktuell geschlossen";
    el.classList.add(isOpen ? "is-open" : "is-closed");
  });

})();
