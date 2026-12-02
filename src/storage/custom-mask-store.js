/**
 * Persists *which elements* the user picked to mask on a given page (as CSS
 * selectors), keyed by page (origin + pathname). Stores nothing about the
 * elements' actual content — only structural selector strings.
 *
 * This is the one module that touches chrome.storage, so every other module
 * depends on this abstraction rather than the storage API directly
 * (dependency inversion): swapping storage backends later only means
 * changing this file.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};
  var STORAGE_KEY = window.DKM.config.STORAGE_KEY;

  function readAll() {
    return new Promise(function (resolve) {
      chrome.storage.local.get([STORAGE_KEY], function (result) {
        resolve((result && result[STORAGE_KEY]) || {});
      });
    });
  }

  function writeAll(all) {
    return new Promise(function (resolve) {
      var payload = {};
      payload[STORAGE_KEY] = all;
      chrome.storage.local.set(payload, resolve);
    });
  }

  function getSelectors(pageKey) {
    return readAll().then(function (all) {
      return all[pageKey] || [];
    });
  }

  function addSelector(pageKey, selector) {
    return readAll().then(function (all) {
      var existing = all[pageKey] || [];
      if (existing.indexOf(selector) === -1) {
        existing = existing.concat([selector]);
      }
      all[pageKey] = existing;
      return writeAll(all);
    });
  }

  function removeSelector(pageKey, selector) {
    return readAll().then(function (all) {
      var existing = all[pageKey] || [];
      all[pageKey] = existing.filter(function (s) {
        return s !== selector;
      });
      return writeAll(all);
    });
  }

  window.DKM.CustomMaskStore = {
    getSelectors: getSelectors,
    addSelector: addSelector,
    removeSelector: removeSelector,
  };
})();
