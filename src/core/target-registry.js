/**
 * Finds and tracks every element that should be masked on the current page:
 * the built-in Digikala values (only on the profile page) plus any elements
 * the user picked (resolved fresh from their saved selector every refresh,
 * so the registry survives SPA re-renders that replace DOM nodes).
 *
 * Open/closed: adding a new *source* of targets (built-ins, user picks,
 * anything future) means adding a method here, not touching MaskTarget or
 * the masking logic in MaskController.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};
  var config = window.DKM.config;
  var dom = window.DKM.dom;
  var MaskTarget = window.DKM.MaskTarget;
  var store = window.DKM.CustomMaskStore;

  function TargetRegistry(pageKey) {
    this.pageKey = pageKey;
    this.builtIns = {}; // id -> MaskTarget
    this.custom = {}; // selector -> MaskTarget
    this.customSelectors = []; // selectors we know about this session
    this.includeBuiltIns = config.isBuiltInPage(location.href);
  }

  TargetRegistry.prototype.loadPersistedSelectors = function () {
    var self = this;
    return store.getSelectors(this.pageKey).then(function (selectors) {
      selectors.forEach(function (selector) {
        if (self.customSelectors.indexOf(selector) === -1) {
          self.customSelectors.push(selector);
        }
      });
    });
  };

  TargetRegistry.prototype.findCustomTargetForElement = function (el) {
    var selectors = Object.keys(this.custom);
    for (var i = 0; i < selectors.length; i++) {
      if (this.custom[selectors[i]].element === el)
        return this.custom[selectors[i]];
    }
    return null;
  };

  /** Starts tracking a freshly user-picked element. Returns the selector. */
  TargetRegistry.prototype.addCustomElement = function (el) {
    var selector = dom.buildSelectorPath(el);
    if (!selector) return null;

    if (this.customSelectors.indexOf(selector) === -1) {
      this.customSelectors.push(selector);
    }
    this.custom[selector] = new MaskTarget(selector, el, {
      selector: selector,
    });
    store.addSelector(this.pageKey, selector);
    return selector;
  };

  /** Stops tracking and un-persists a selector, restoring its real text. */
  TargetRegistry.prototype.removeCustomSelector = function (selector) {
    var target = this.custom[selector];
    if (target) target.release();
    delete this.custom[selector];
    this.customSelectors = this.customSelectors.filter(function (s) {
      return s !== selector;
    });
    store.removeSelector(this.pageKey, selector);
  };

  /** Re-resolves every known selector against the live DOM. Cheap enough to
   * call on every tick; tolerates nodes that are temporarily not present. */
  TargetRegistry.prototype.refresh = function () {
    if (this.includeBuiltIns) {
      config.BUILT_IN_TARGETS.forEach(function (cfg) {
        var el = document.querySelector(cfg.selector);
        var existing = this.builtIns[cfg.id];
        if (el && (!existing || existing.element !== el)) {
          this.builtIns[cfg.id] = new MaskTarget(cfg.id, el, {
            selector: cfg.selector,
          });
        } else if (!el) {
          delete this.builtIns[cfg.id];
        }
      }, this);
    }

    this.customSelectors.forEach(function (selector) {
      var el = dom.resolveSelectorPath(selector);
      var existing = this.custom[selector];
      if (el && (!existing || existing.element !== el)) {
        this.custom[selector] = new MaskTarget(selector, el, {
          selector: selector,
        });
      } else if (!el && existing) {
        delete this.custom[selector];
      }
    }, this);
  };

  TargetRegistry.prototype.allTargets = function () {
    var all = [];
    Object.keys(this.builtIns).forEach(function (id) {
      all.push(this.builtIns[id]);
    }, this);
    Object.keys(this.custom).forEach(function (selector) {
      all.push(this.custom[selector]);
    }, this);
    return all;
  };

  window.DKM.TargetRegistry = TargetRegistry;
})();
