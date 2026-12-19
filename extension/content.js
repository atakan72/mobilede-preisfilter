// 1) Adds mobile.de's hidden price-rating filter (mpr) to every result page URL.
// 2) Safety net: hides any listing card whose badge is not in the chosen level (in case the URL filter ever stops working).
(() => {
  if (!globalThis.MPF) return console.error("Preisfilter: config.js not loaded");
  let settings = { ...MPF.DEFAULTS };
  let lastHref = "";
  let stats = { shown: 0, hidden: 0 };

  const wanted = () => MPF.LEVELS[settings.level] ?? MPF.LEVELS.sehr_gut;
  const sameSet = (a, b) => a.length === b.length && a.every((v) => b.includes(v));

  function applyUrl() {
    lastHref = location.href;
    const url = new URL(location.href);
    if (!settings.enabled || !MPF.isResultPage(url)) return;
    const want = wanted();
    if (sameSet(url.searchParams.getAll(MPF.PARAM), want)) return;
    url.searchParams.delete(MPF.PARAM);
    for (const v of want) url.searchParams.append(MPF.PARAM, v);
    url.searchParams.delete("pageNumber"); // new result set starts on page 1
    // Loop guard: at most 2 tries per target within 15 s. If mobile.de strips the parameter, the safety net takes over.
    const key = "mpf:" + url.href;
    const [t, n] = (sessionStorage.getItem(key) || "0,0").split(",").map(Number);
    const tries = Date.now() - t < 15000 ? n : 0;
    if (tries >= 2) return;
    sessionStorage.setItem(key, `${Date.now()},${tries + 1}`);
    location.replace(url.href);
  }

  function ratingOf(card) {
    for (const el of card.querySelectorAll('[class*="indicator--"]')) {
      const m = String(el.className).match(MPF.BADGE_CLASS);
      if (m) return m[1];
    }
    const text = card.textContent || "";
    // "Sehr guter Preis" contains "guter Preis", so test the longer labels first.
    for (const [key, label] of Object.entries(MPF.BADGE_TEXT)) if (text.includes(label)) return key;
    return "NO_RATING";
  }

  // The outermost wrapper that still holds only this one card, so no neighbour gets hidden with it.
  function boxOf(card) {
    let el = card;
    for (let i = 0; i < 4; i++) {
      const p = el.parentElement;
      if (!p || p === document.body || p.querySelectorAll(MPF.CARD).length > 1) break;
      el = p;
    }
    return el;
  }

  function filterCards() {
    const want = wanted();
    stats = { shown: 0, hidden: 0 };
    for (const card of document.querySelectorAll(MPF.CARD)) {
      if (!MPF.CARD_ID.test(card.getAttribute("data-testid") || "")) continue;
      const hide = settings.enabled && !want.includes(ratingOf(card));
      const box = boxOf(card);
      if (hide) box.setAttribute("data-mpf-hidden", "");
      else box.removeAttribute("data-mpf-hidden");
      stats[hide ? "hidden" : "shown"]++;
    }
  }

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      filterCards();
    });
  };

  // At document_start the <html> element may not exist yet.
  const whenRoot = (fn) =>
    document.documentElement
      ? fn()
      : new MutationObserver((_, o) => document.documentElement && (o.disconnect(), fn())).observe(document, { childList: true });

  // Small status line at the bottom, so it is visible on the phone whether the filter runs and what it sees.
  function toast(text, ms = 4000) {
    whenRoot(() => {
      let el = document.getElementById("mpf-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "mpf-toast";
        el.style.cssText = "position:fixed;left:8px;right:8px;bottom:12px;z-index:2147483647;padding:8px 12px;border-radius:8px;" +
          "background:rgba(29,29,31,.92);color:#fff;font:13px/1.35 -apple-system,system-ui,sans-serif;pointer-events:none;transition:opacity .3s";
        document.documentElement.appendChild(el);
      }
      el.textContent = "Preisfilter: " + text;
      el.style.opacity = "1";
      clearTimeout(el._t);
      el._t = setTimeout(() => (el.style.opacity = "0"), ms);
    });
  }

  // Speaks only when something is wrong.
  function report() {
    const url = new URL(location.href);
    if (!settings.enabled) return;
    if (!MPF.isResultPage(url)) return /search/.test(url.pathname) && toast("keine Ergebnisseite (" + url.hostname + url.pathname + ")", 8000);
    filterCards();
    if (!sameSet(url.searchParams.getAll(MPF.PARAM), wanted()))
      toast("Filter fehlt in der URL · " + stats.shown + " angezeigt" + (stats.hidden ? " · " + stats.hidden + " ausgeblendet" : ""), 8000);
  }

  // Safari: prefer the promise-based browser.* API; fall back to defaults if storage is unavailable or slow.
  const api = globalThis.browser ?? globalThis.chrome;
  const loadSettings = () =>
    Promise.race([
      Promise.resolve()
        .then(() => api.storage.sync.get(MPF.DEFAULTS))
        .catch(() => api.storage.local.get(MPF.DEFAULTS)),
      new Promise((r) => setTimeout(() => r(null), 1500)),
    ])
      .catch(() => null)
      .then((s) => ({ ...MPF.DEFAULTS, ...(s || {}) }));

  loadSettings().then((s) => {
    settings = s;
    applyUrl();
    setTimeout(report, 3000);
    whenRoot(() => {
      const style = document.createElement("style");
      style.textContent = "[data-mpf-hidden]{display:none!important}";
      document.documentElement.appendChild(style);
      new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
      schedule();
    });
    // Next.js changes the URL without reloading; watch for it.
    setInterval(() => {
      if (location.href !== lastHref) applyUrl(), setTimeout(report, 3000);
    }, 500);
  }).catch((e) => toast("Fehler: " + (e && e.message), 15000));

  api.storage.onChanged.addListener((changes) => {
    for (const [k, { newValue }] of Object.entries(changes)) if (k in MPF.DEFAULTS) settings[k] = newValue;
    applyUrl();
    report();
  });

  api.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg !== "mpf:status") return;
    filterCards();
    const url = new URL(location.href);
    reply({ ...stats, resultPage: MPF.isResultPage(url), urlFilter: sameSet(url.searchParams.getAll(MPF.PARAM), wanted()) });
  });
})();
