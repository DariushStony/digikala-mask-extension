# Privacy Policy — Digikala Value Mask

This extension does not collect, transmit, or share any data of any kind.

- It runs entirely locally in your browser.
- It makes no network requests and has no backend server.
- It does not use `background` scripts, analytics, or remote code.
- It runs on `digikala.com` pages you already have open, but only ever
  reads or changes anything on the profile page — everywhere else it
  does nothing. It needs to be present on the whole site (not just
  `/profile/*`) because Digikala is a single-page app: navigating from
  another page to your profile is a client-side route change, not a
  real page load, so a script scoped only to `/profile/*` wouldn't be
  there yet when you arrive.
- On the profile page, it visually masks three financial values (wallet
  balance, gold/silver value, DigiCoin count) until you click the
  reveal button.
- Your show/hide choice is saved in your browser's `localStorage`, scoped
  to `digikala.com`, so it's remembered across reloads. This is a single
  `true`/`false` flag — never the values themselves, and never sent
  anywhere. Masked is the default until you choose to reveal them.

If you have questions about this policy, contact the developer through the
extension's listing page.
