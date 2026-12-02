/**
 * A single DOM element whose text content can be masked or revealed.
 * Single responsibility: keep one element's displayed text in sync with a
 * requested masked/real state, surviving SPA re-renders that silently swap
 * its text content.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};
  var MASK = window.DKM.config.MASK;

  function MaskTarget(id, element, options) {
    this.id = id;
    this.element = element;
    this.selector = (options && options.selector) || null;
    this.knownReal = undefined;
    this.state = undefined; // "masked" | "real"
  }

  MaskTarget.prototype.isAttached = function () {
    return !!this.element && document.contains(this.element);
  };

  /** Pushes the element's displayed text to match `masked`, handling the
   * case where something else (React, the site itself) changed the text
   * since we last looked. */
  MaskTarget.prototype.sync = function (masked) {
    var el = this.element;
    var inSync =
      this.knownReal !== undefined &&
      ((this.state === "masked" && el.textContent === MASK) ||
        (this.state === "real" && el.textContent === this.knownReal));

    if (!inSync) {
      this.knownReal = el.textContent;
      this.state = "real";
    }

    if (masked && this.state !== "masked") {
      el.classList.add("dkm-masked-value");
      el.textContent = MASK;
      this.state = "masked";
    } else if (!masked && this.state !== "real") {
      el.classList.remove("dkm-masked-value");
      el.textContent = this.knownReal;
      this.state = "real";
    }
  };

  /** Restores the real text and detaches any mask-only styling. */
  MaskTarget.prototype.release = function () {
    if (this.isAttached() && this.state === "masked") {
      this.element.classList.remove("dkm-masked-value");
      this.element.textContent = this.knownReal;
    }
  };

  window.DKM.MaskTarget = MaskTarget;
})();
