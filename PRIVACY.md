# Privacy Policy — Digikala Value Mask

This extension does not collect, transmit, or share any data of any kind.

- It runs entirely locally in your browser.
- It makes no network requests and has no backend server.
- It does not use `background` scripts, analytics, or remote code.
- It runs only on `digikala.com`, `www.digikala.com`, `demo.digikala.com`,
  and `*.alamut.digikala.com` — the hosts that actually serve the
  official Digikala website (production, demo, and the internal staging
  environment). Nowhere else, including other `*.digikala.com`
  subdomains such as `admin.digikala.com` or any other internal tool. It
  only ever reads or changes anything on a profile page on those hosts;
  everywhere else it does nothing. It needs to be present on the whole
  host (not just `/profile/*`) because Digikala is a single-page app:
  navigating from another page to your profile is a client-side route
  change, not a real page load, so a script scoped only to `/profile/*`
  wouldn't be there yet when you arrive.
- On a profile page, it visually masks three financial values (wallet
  balance, gold/silver value, DigiCoin count) until you click the
  reveal button.
- Your show/hide choice is saved in your browser's `localStorage`. This
  is a single `true`/`false` flag — never the values themselves, and
  never sent anywhere. Masked is the default until you choose to reveal
  them. `localStorage` is per-subdomain, so this choice doesn't carry
  over between e.g. the main site and a staging subdomain — each
  remembers its own.

If you have questions about this policy, contact the developer through the
extension's listing page.
