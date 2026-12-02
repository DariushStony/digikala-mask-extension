# Architecture

No bundler, no build step: `manifest.json` lists the content-script files
directly, in dependency order, and each one attaches itself to a shared
`window.DKM` namespace (classic module pattern — the closest thing to ES
modules available to an unbundled content script).

## Modules

| File                               | Responsibility                                                                                                                |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/config.js`                    | Constants: the built-in Digikala selectors, the mask string, storage key, page-key helper.                                    |
| `src/utils/dom.js`                 | Pure DOM helpers: building/resolving a selector path for an arbitrary element, a requestAnimationFrame-based call scheduler.  |
| `src/storage/custom-mask-store.js` | The only module that touches `chrome.storage` — persists which selectors the user picked, per page.                           |
| `src/core/mask-target.js`          | `MaskTarget`: one element's masked/real state. Knows nothing about _why_ an element is tracked.                               |
| `src/core/target-registry.js`      | `TargetRegistry`: finds and re-resolves every tracked element (built-in + user-picked) each tick.                             |
| `src/picker/element-picker.js`     | `ElementPicker`: hover-highlight + click-to-pick interaction only. Has no idea what "picking" means — reports via a callback. |
| `src/ui/toggle-button.js`          | `ToggleButton`: the eye-icon button's rendering only.                                                                         |
| `src/content.js`                   | Composition root — wires the above together, owns the `masked` flag, the MutationObserver, and SPA-navigation reset.          |
| `popup/`                           | The toolbar-icon popup; sends a `DKM_START_PICKER` message to the active tab's content script.                                |

## Design notes

- **Single Responsibility**: each module above does one thing — storage,
  DOM resolution, one element's mask state, finding elements, the pick
  interaction, or button rendering — so a change to one (e.g. swapping the
  storage backend) doesn't ripple into the others.
- **Open/Closed**: `TargetRegistry` is the one place that knows about
  _sources_ of maskable elements (built-in vs. user-picked). Adding a third
  source later means adding a method there, not touching `MaskTarget`,
  the picker, or the toggle button.
- **Dependency inversion**: everything that needs persistence depends on
  `CustomMaskStore`'s small get/add/remove API, not on `chrome.storage`
  directly — so the storage backend could change without touching
  `TargetRegistry` or `content.js`.
- The picker and the toggle button are deliberately "dumb": they only
  render and report events. `content.js` is the only place that decides
  what a click or a toggle _means_.

## Persistence

User-picked elements are remembered per page (`location.origin +
location.pathname`) as a best-effort CSS selector (prefers `id` /
`data-testid`, falls back to an `nth-of-type` path) — never their text
content. See [../PRIVACY.md](../PRIVACY.md).
