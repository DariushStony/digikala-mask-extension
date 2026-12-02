/**
 * Composition root: wires the modules above into the running extension.
 * Owns the `masked` flag, the MutationObserver, and SPA-navigation
 * handling; delegates everything else.
 *
 * This script is injected on every digikala.com page (not just
 * /profile/*), because Digikala is a single-page app: navigating from,
 * say, the homepage to your profile is a client-side route change, not a
 * real page load, so a script scoped only to /profile/* would never get
 * injected in time. Everything below is a no-op outside /profile/*.
 *
 * Content scripts run in an isolated JS world: overriding
 * history.pushState/replaceState here would only intercept calls made
 * from *our* world, not the page's own router (Next.js) calling the
 * real pushState in its own world — so that trick can't detect its
 * navigations. A MutationObserver works regardless of which world
 * caused a DOM change, so that (plus `popstate`, for real back/forward)
 * is what this relies on instead.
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
  var lastPath = location.pathname;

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
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      toggleButton = null; // the old button's anchor may be gone/stale
    }

    if (!config.isProfilePath(location.pathname)) return;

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

  // Always watching, not just on /profile/* — otherwise there would be
  // no observer running yet to notice navigating into /profile/* in the
  // first place. `tick()` itself no-ops instantly off the profile path.
  var observer = new MutationObserver(scheduleTick);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  window.addEventListener("popstate", scheduleTick);

  tick();
})();
