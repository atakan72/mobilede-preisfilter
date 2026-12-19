// 1) Adds mobile.de's hidden price-rating filter (mpr) to every result page URL.
// 2) Safety net: hides any listing card whose badge is not in the chosen level (in case the URL filter ever stops working).
(() => {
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

  chrome.storage.sync.get(MPF.DEFAULTS, (s) => {
    settings = s;
    applyUrl();
    whenRoot(() => {
      const style = document.createElement("style");
      style.textContent = "[data-mpf-hidden]{display:none!important}";
      document.documentElement.appendChild(style);
      new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
      schedule();
    });
    // Next.js changes the URL without reloading; watch for it.
    setInterval(() => {
      if (location.href !== lastHref) applyUrl();
    }, 500);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    for (const [k, { newValue }] of Object.entries(changes)) settings[k] = newValue;
    applyUrl();
    filterCards();
  });

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg !== "mpf:status") return;
    filterCards();
    const url = new URL(location.href);
    reply({ ...stats, resultPage: MPF.isResultPage(url), urlFilter: sameSet(url.searchParams.getAll(MPF.PARAM), wanted()) });
  });
})();
