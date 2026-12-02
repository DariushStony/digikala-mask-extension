/**
 * The single eye-icon button that shows/hides every tracked value at once.
 * Single responsibility: render itself and report clicks; it has no idea
 * what "masked" means for any particular element.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};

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

  function ToggleButton(options) {
    this.onToggle = options.onToggle;
    this.el = null;
  }

  ToggleButton.prototype.isMounted = function () {
    return !!this.el && document.body.contains(this.el);
  };

  ToggleButton.prototype.mount = function (anchor) {
    if (this.isMounted() || !anchor) return;

    this.el = document.createElement("button");
    this.el.type = "button";
    this.el.className = "dkm-toggle-btn";
    this.el.addEventListener("click", this.onToggle);
    anchor.insertBefore(this.el, anchor.firstChild);
  };

  ToggleButton.prototype.setMaskedState = function (masked) {
    if (!this.el) return;
    this.el.innerHTML = masked ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
    var label = masked ? "نمایش مقادیر مالی" : "مخفی‌کردن مقادیر مالی";
    this.el.setAttribute("aria-label", label);
    this.el.setAttribute("title", label);
  };

  window.DKM.ToggleButton = ToggleButton;
})();
