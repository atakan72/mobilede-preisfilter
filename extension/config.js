// Everything that depends on mobile.de's page lives here. If mobile.de changes its site, fix it in this file only.
// Checked against the live site on 2026-12-19.
// On globalThis, not a top-level const: Safari may evaluate each content script file in its own scope.
globalThis.MPF = {
  // Hidden server-side filter: suchen.mobile.de/fahrzeuge/search.html?...&mpr=VERY_GOOD_PRICE (repeat mpr for several values).
  PARAM: "mpr",
  LEVELS: {
    sehr_gut: ["VERY_GOOD_PRICE"],
    gut: ["VERY_GOOD_PRICE", "GOOD_PRICE"],
  },
  // Result pages the URL filter is applied to (desktop and phone: suchen.mobile.de/fahrzeuge/search.html).
  isResultPage: (url) => /(^|\.)mobile\.de$/.test(url.hostname) && /\/search\.html$/.test(url.pathname),
  // Safety net: listing cards (base-, top-, tic-result-listing-N) and their rating badge.
  CARD: '[data-testid*="result-listing-"]',
  CARD_ID: /-result-listing-\d+$/,
  BADGE_TEXT: {
    VERY_GOOD_PRICE: "Sehr guter Preis",
    GOOD_PRICE: "Guter Preis",
    REASONABLE_PRICE: "Fairer Preis",
    INCREASED_PRICE: "Erhöhter Preis",
    HIGH_PRICE: "Hoher Preis",
    NO_RATING: "Ohne Bewertung",
  },
  BADGE_CLASS: /indicator--([A-Z_]+)/,
  DEFAULTS: { enabled: true, level: "sehr_gut" },
};
