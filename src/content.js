/**
 * Composition root: wires the small modules above into the running
 * extension. This file owns no masking/picking logic itself — it only
 * creates the collaborators and connects their callbacks and events.
 */
(function () {
  "use strict";

  var config = window.DKM.config;
  var dom = window.DKM.dom;
  var TargetRegistry = window.DKM.TargetRegistry;
  var ToggleButton = window.DKM.ToggleButton;
  var ElementPicker = window.DKM.ElementPicker;

  var masked = true;
  var registry = null;
  var toggleButton = null;

  function isOwnUiElement(el) {
    return !!(
      el &&
      el.closest &&
      el.closest(".dkm-toggle-btn, .dkm-picker-overlay, .dkm-picker-banner")
    );
  }

  function ensureToggleButton() {
    if (toggleButton && toggleButton.isMounted()) return;

    var targets = registry.allTargets();
    if (targets.length === 0) return;

    var anchor =
      (config.isBuiltInPage(location.href) &&
        document.querySelector(config.PANEL_SELECTOR)) ||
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
    applyAll();
    toggleButton.setMaskedState(masked);
  }

  function onElementPicked(el) {
    if (!el || el === document.body || el === document.documentElement) return;

    var existing = registry.findCustomTargetForElement(el);
    if (existing) {
      registry.removeCustomSelector(existing.selector);
    } else {
      registry.addCustomElement(el);
    }
    tick();
  }

  var picker = new ElementPicker({
    onPick: onElementPicked,
    isIgnored: isOwnUiElement,
  });

  chrome.runtime.onMessage.addListener(function (message) {
    if (message && message.type === "DKM_START_PICKER") picker.start();
  });

  var scheduleTick = dom.createFrameScheduler(tick);
  var observer = new MutationObserver(scheduleTick);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  function initForCurrentPage() {
    registry = new TargetRegistry(config.pageKeyFor(location.href));
    masked = true;
    toggleButton = null;
    registry.loadPersistedSelectors().then(tick);
  }

  var lastPath = location.pathname;
  function checkPathChange() {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      initForCurrentPage();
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

  initForCurrentPage();
})();
