(function () {
  "use strict";

  var PANEL_TESTID = "profile-balances-panel";
  var TESTIDS = {
    wallet: "profile-wallet-balance-amount",
    goldSilver: "profile-gold-balance-amount",
    digicoin: "profile-digicoin-balance-amount",
  };

  var MASK = "••••••"; // ••••••
  var EYE_OPEN_SVG =
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>' +
    "</svg>";
  var EYE_CLOSED_SVG =
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M3 3l18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    "</svg>";

  var masked = true;
  var toggleBtn = null;

  function selectorFor(testid) {
    return '[data-testid="' + testid + '"]';
  }

  function getTargets() {
    var out = [];
    Object.keys(TESTIDS).forEach(function (key) {
      var el = document.querySelector(selectorFor(TESTIDS[key]));
      if (el) out.push(el);
    });
    return out;
  }

  function applyMaskToElement(el) {
    var isPlaceholder = el.textContent === MASK;

    if (masked) {
      if (!isPlaceholder) {
        var width = el.getBoundingClientRect().width;
        if (width) el.dataset.dkmWidth = width + "px";
        el.dataset.dkmReal = el.textContent;
        el.classList.add("dkm-masked-value");
        if (el.dataset.dkmWidth) el.style.width = el.dataset.dkmWidth;
        el.textContent = MASK;
      }
    } else if (isPlaceholder && el.dataset.dkmReal !== undefined) {
      el.textContent = el.dataset.dkmReal;
      el.classList.remove("dkm-masked-value");
      el.style.width = "";
    } else if (!isPlaceholder) {
      el.dataset.dkmReal = el.textContent;
    }
  }

  function applyMaskToAll() {
    getTargets().forEach(applyMaskToElement);
  }

  function updateToggleIcon() {
    if (!toggleBtn) return;
    toggleBtn.innerHTML = masked ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
    toggleBtn.setAttribute(
      "aria-label",
      masked ? "نمایش مقادیر مالی" : "مخفی‌کردن مقادیر مالی"
    );
    toggleBtn.setAttribute("title", toggleBtn.getAttribute("aria-label"));
  }

  function onToggleClick() {
    masked = !masked;
    applyMaskToAll();
    updateToggleIcon();
  }

  function findCommonAncestor(elements) {
    if (elements.length === 0) return null;
    var ancestors = [];
    var node = elements[0];
    while (node) {
      ancestors.push(node);
      node = node.parentElement;
    }
    for (var i = 0; i < ancestors.length; i++) {
      var candidate = ancestors[i];
      var containsAll = elements.every(function (el) {
        return candidate.contains(el);
      });
      if (containsAll) return candidate;
    }
    return null;
  }

  function ensureToggleButton() {
    if (toggleBtn && document.body.contains(toggleBtn)) return;

    var targets = getTargets();
    if (targets.length === 0) return;

    var anchor =
      document.querySelector(selectorFor(PANEL_TESTID)) ||
      findCommonAncestor(targets) ||
      targets[0].parentElement;
    if (!anchor) return;

    toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "dkm-toggle-btn";
    toggleBtn.addEventListener("click", onToggleClick);
    updateToggleIcon();

    anchor.insertBefore(toggleBtn, anchor.firstChild);
  }

  function tick() {
    ensureToggleButton();
    applyMaskToAll();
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

  function resetOnNavigation() {
    masked = true;
    toggleBtn = null;
    tick();
  }

  var lastPath = location.pathname;
  function checkPathChange() {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      resetOnNavigation();
    }
  }
  window.addEventListener("popstate", checkPathChange);

  var origPushState = history.pushState;
  history.pushState = function () {
    var ret = origPushState.apply(this, arguments);
    checkPathChange();
    return ret;
  };
  var origReplaceState = history.replaceState;
  history.replaceState = function () {
    var ret = origReplaceState.apply(this, arguments);
    checkPathChange();
    return ret;
  };

  tick();
})();
