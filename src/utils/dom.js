/**
 * DOM helpers: turning an arbitrary element into a selector string that can
 * find it again later (used to persist user-picked elements), and a small
 * animation-frame scheduler used to coalesce bursts of MutationObserver
 * callbacks into a single pass.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};

  function escapeForSelector(value) {
    if (window.CSS && typeof CSS.escape === "function") {
      return CSS.escape(value);
    }
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
  }

  function uniqueDirectSelector(el) {
    if (el.id) {
      var byId = "#" + escapeForSelector(el.id);
      if (document.querySelectorAll(byId).length === 1) return byId;
    }
    var testid = el.getAttribute && el.getAttribute("data-testid");
    if (testid) {
      var byTestId = '[data-testid="' + testid + '"]';
      if (document.querySelectorAll(byTestId).length === 1) return byTestId;
    }
    return null;
  }

  /** Builds a best-effort CSS selector path back to this element. */
  function buildSelectorPath(el) {
    if (!(el instanceof Element)) return null;

    var direct = uniqueDirectSelector(el);
    if (direct) return direct;

    var parts = [];
    var node = el;

    while (node && node.nodeType === 1 && node !== document.documentElement) {
      var nodeDirect = uniqueDirectSelector(node);
      if (nodeDirect) {
        parts.unshift(nodeDirect);
        break;
      }

      var parent = node.parentElement;
      var tag = node.tagName.toLowerCase();
      if (!parent) {
        parts.unshift(tag);
        break;
      }

      var sameTagSiblings = Array.prototype.filter.call(
        parent.children,
        function (child) {
          return child.tagName === node.tagName;
        }
      );
      var index = sameTagSiblings.indexOf(node) + 1;
      parts.unshift(tag + ":nth-of-type(" + index + ")");
      node = parent;
    }

    return parts.join(" > ");
  }

  function resolveSelectorPath(selector) {
    if (!selector) return null;
    try {
      return document.querySelector(selector);
    } catch {
      return null;
    }
  }

  /** Coalesces repeated calls into a single run on the next animation frame. */
  function createFrameScheduler(callback) {
    var scheduled = false;
    return function schedule() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () {
        scheduled = false;
        callback();
      });
    };
  }

  window.DKM.dom = {
    buildSelectorPath: buildSelectorPath,
    resolveSelectorPath: resolveSelectorPath,
    createFrameScheduler: createFrameScheduler,
  };
})();
