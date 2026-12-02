/**
 * Lets the user hover to highlight, then click to pick, any element on the
 * page. Stays active (so several elements can be picked in a row) until
 * Escape is pressed. Single responsibility: the pick *interaction* only —
 * it has no idea what "picking" an element means, that's a callback.
 */
(function () {
  "use strict";

  window.DKM = window.DKM || {};

  function ElementPicker(options) {
    this.onPick = options.onPick;
    this.isIgnored =
      options.isIgnored ||
      function () {
        return false;
      };
    this.active = false;
    this.overlay = null;
    this.banner = null;

    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  ElementPicker.prototype.start = function () {
    if (this.active) return;
    this.active = true;

    this.overlay = document.createElement("div");
    this.overlay.className = "dkm-picker-overlay";
    document.documentElement.appendChild(this.overlay);

    this.banner = document.createElement("div");
    this.banner.className = "dkm-picker-banner";
    this.banner.textContent =
      "حالت انتخاب فعال است — روی هر بخشی کلیک کنید تا مخفی شود. Esc = پایان";
    document.documentElement.appendChild(this.banner);

    document.addEventListener("mousemove", this.handleMouseMove, true);
    document.addEventListener("click", this.handleClick, true);
    document.addEventListener("keydown", this.handleKeyDown, true);
  };

  ElementPicker.prototype.stop = function () {
    if (!this.active) return;
    this.active = false;

    document.removeEventListener("mousemove", this.handleMouseMove, true);
    document.removeEventListener("click", this.handleClick, true);
    document.removeEventListener("keydown", this.handleKeyDown, true);

    if (this.overlay) this.overlay.remove();
    if (this.banner) this.banner.remove();
    this.overlay = null;
    this.banner = null;
  };

  ElementPicker.prototype.handleMouseMove = function (event) {
    if (!this.overlay) return;

    var target = event.target;
    if (this.isIgnored(target)) {
      this.overlay.style.display = "none";
      return;
    }
    var rect = target.getBoundingClientRect();
    this.overlay.style.display = "block";
    this.overlay.style.left = rect.left + "px";
    this.overlay.style.top = rect.top + "px";
    this.overlay.style.width = rect.width + "px";
    this.overlay.style.height = rect.height + "px";
  };

  ElementPicker.prototype.handleClick = function (event) {
    var target = event.target;
    if (this.isIgnored(target)) return;

    event.preventDefault();
    event.stopPropagation();
    this.onPick(target);
  };

  ElementPicker.prototype.handleKeyDown = function (event) {
    if (event.key === "Escape") this.stop();
  };

  window.DKM.ElementPicker = ElementPicker;
})();
