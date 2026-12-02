# Architecture

No bundler, no build step: `manifest.json` lists the content-script files
directly, in dependency order, and each one attaches itself to a shared
`window.DKM` namespace (classic module pattern — the closest thing to ES
modules available to an unbundled content script).

## Modules

| File                                   | Responsibility                                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/config.js`                        | Constants: the three built-in selectors, the panel selector, the mask string.                                                   |
| `src/storage/mask-preference-store.js` | The only module that touches `localStorage` — remembers whether the user chose to reveal the values.                            |
| `src/core/mask-target.js`              | `MaskTarget`: one element's masked/real state.                                                                                  |
| `src/core/target-registry.js`          | `TargetRegistry`: finds and re-resolves the three built-in elements each tick (survives SPA re-renders that replace DOM nodes). |
| `src/ui/toggle-button.js`              | `ToggleButton`: the eye-icon button's rendering only.                                                                           |
| `src/content.js`                       | Composition root — wires the above together, owns the `masked` flag, the MutationObserver, and SPA-navigation re-resolution.    |

## Design notes

- **Single responsibility**: storage, one element's mask state, finding
  elements, and button rendering are each their own module, so a change
  to one (e.g. swapping the storage backend) doesn't ripple into the
  others.
- **Dependency inversion**: `content.js` depends on
  `MaskPreferenceStore`'s small get/set API, not on `localStorage`
  directly — the storage backend could change without touching the
  composition root.
- The toggle button is deliberately "dumb": it only renders and reports
  clicks. `content.js` is the only place that decides what a click means.

## Persistence

The show/hide choice is stored in `localStorage` under
`dkm_masked_preference` (`"true"`/`"false"`), scoped to the
`digikala.com` origin. Masked is the default — if nothing is stored yet,
or storage is unavailable, the values start masked. Nothing else is
persisted. See [../PRIVACY.md](../PRIVACY.md).
