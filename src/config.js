/**
 * Shared configuration and small pure helpers. Loaded first so every other
 * module can read `window.DKM.config`.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};

  var MASK = "••••••"; // fixed length: never reveals the real digit count

  var DIGIKALA_PROFILE_PATTERN = /^https:\/\/www\.digikala\.com\/profile\//;

  var BUILT_IN_TARGETS = [
    {
      id: "wallet",
      selector: '[data-testid="profile-wallet-balance-amount"]',
    },
    {
      id: "goldSilver",
      selector: '[data-testid="profile-gold-balance-amount"]',
    },
    {
      id: "digicoin",
      selector: '[data-testid="profile-digicoin-balance-amount"]',
    },
  ];

  var PANEL_SELECTOR = '[data-testid="profile-balances-panel"]';

  window.DKM.config = {
    MASK: MASK,
    BUILT_IN_TARGETS: BUILT_IN_TARGETS,
    PANEL_SELECTOR: PANEL_SELECTOR,
    STORAGE_KEY: "dkm_custom_masks_v1",
    isBuiltInPage: function (href) {
      return DIGIKALA_PROFILE_PATTERN.test(href);
    },
    pageKeyFor: function (href) {
      var url = new URL(href);
      return url.origin + url.pathname;
    },
  };
})();
