/**
 * Composition root: wires the modules above into the running extension.
 * Owns the `masked` flag, the MutationObserver, and SPA-navigation
 * handling; delegates everything else.
 */
(function () {
  "use strict";

  var config = window.DKM.config;
  var TargetRegistry = window.DKM.TargetRegistry;
  var ToggleButton = window.DKM.ToggleButton;
  var preferenceStore = window.DKM.MaskPreferenceStore;

  var masked = preferenceStore.getMasked();
  var registry = new TargetRegistry();
  var toggleButton = null;

  function ensureToggleButton() {
    if (toggleButton && toggleButton.isMounted()) return;

    var targets = registry.allTargets();
    if (targets.length === 0) return;

    var anchor =
      document.querySelector(config.PANEL_SELECTOR) ||
      targets[0].element.parentElement;
    if (!anchor) return;

    toggleButton = new ToggleButton({ onToggle: onToggleClick });
    toggleButton.mount(anchor);
    toggleButton.setMaskedState(masked);
  }

  function applyAll() {
    registry.allTargets().forEach(function (target) {
      target.sync(masked);
    });
  }

  function tick() {
    registry.refresh();
    ensureToggleButton();
    applyAll();
  }

  function onToggleClick() {
    masked = !masked;
    preferenceStore.setMasked(masked);
    applyAll();
    toggleButton.setMaskedState(masked);
  }

  var tickScheduled = false;
  function scheduleTick() {
    if (tickScheduled) return;
    tickScheduled = true;
    requestAnimationFrame(function () {
      tickScheduled = false;
      tick();
    });
  }

  var observer = new MutationObserver(scheduleTick);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  // The 3 values live on an SPA route under /profile/*; re-resolve them
  // on navigation without touching `masked` (that's the user's saved
  // preference, not something navigation should reset).
  var lastPath = location.pathname;
  function checkPathChange() {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      toggleButton = null;
      tick();
    }
  }
  window.addEventListener("popstate", checkPathChange);

  var originalPushState = history.pushState;
  history.pushState = function () {
    var result = originalPushState.apply(this, arguments);
    checkPathChange();
    return result;
  };
  var originalReplaceState = history.replaceState;
  history.replaceState = function () {
    var result = originalReplaceState.apply(this, arguments);
    checkPathChange();
    return result;
  };

  tick();
})();
