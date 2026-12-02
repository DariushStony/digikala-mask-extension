/**
 * Shared configuration. Loaded first so every other module can read
 * `window.DKM.config`.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};

  var MASK = "••••••"; // fixed length: never reveals the real digit count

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

  var PROFILE_PATH_PATTERN = /^\/profile(\/|$)/;

  window.DKM.config = {
    MASK: MASK,
    BUILT_IN_TARGETS: BUILT_IN_TARGETS,
    PANEL_SELECTOR: PANEL_SELECTOR,
    isProfilePath: function (pathname) {
      return PROFILE_PATH_PATTERN.test(pathname);
    },
  };
})();
