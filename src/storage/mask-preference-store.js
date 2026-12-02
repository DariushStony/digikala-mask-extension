/**
 * Remembers whether the user chose to reveal the values, via
 * window.localStorage (scoped to digikala.com). The one module that
 * touches localStorage — everything else depends on this small get/set
 * API instead.
 *
 * Masked is the default: if nothing is stored yet, or storage is
 * unavailable (private browsing, disabled storage), we fall back to
 * masked rather than risk showing values unintentionally.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};

  var STORAGE_KEY = "dkm_masked_preference";

  function getMasked() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      return stored === null ? true : stored === "true";
    } catch {
      return true;
    }
  }

  function setMasked(masked) {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(masked));
    } catch {
      // Storage unavailable; the preference just won't survive a reload.
    }
  }

  window.DKM.MaskPreferenceStore = {
    getMasked: getMasked,
    setMasked: setMasked,
  };
})();
