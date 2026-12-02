/**
 * Finds and tracks the built-in Digikala profile values. Re-resolves each
 * selector on every tick so it survives SPA re-renders that replace DOM
 * nodes (not just text content).
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};
  var config = window.DKM.config;
  var MaskTarget = window.DKM.MaskTarget;

  function TargetRegistry() {
    this.targets = {}; // id -> MaskTarget
  }

  TargetRegistry.prototype.refresh = function () {
    config.BUILT_IN_TARGETS.forEach(function (cfg) {
      var el = document.querySelector(cfg.selector);
      var existing = this.targets[cfg.id];
      if (el && (!existing || existing.element !== el)) {
        this.targets[cfg.id] = new MaskTarget(cfg.id, el, {
          selector: cfg.selector,
        });
      } else if (!el) {
        delete this.targets[cfg.id];
      }
    }, this);
  };

  TargetRegistry.prototype.allTargets = function () {
    return Object.keys(this.targets).map(function (id) {
      return this.targets[id];
    }, this);
  };

  window.DKM.TargetRegistry = TargetRegistry;
})();
