# Digikala Value Mask

Masks three financial values on your Digikala profile page — wallet
balance, gold/silver digital value, DigiCoin count — by default, with
one eye-icon toggle to show/hide all three at once. Your choice is
remembered (`localStorage`) across reloads; masked is the default until
you choose otherwise. Works on production, `demo.digikala.com`, and the
internal `*.alamut.digikala.com` staging environment, whether you load
the profile page directly or navigate there from elsewhere on the site
— see [docs/architecture.md](docs/architecture.md) for why that needs
the content script present on the whole host, not just `/profile/*`,
and why only those specific hosts (not, say, `admin.digikala.com`) are
listed.

Nothing is collected or sent anywhere — see [PRIVACY.md](PRIVACY.md). See
[docs/architecture.md](docs/architecture.md) for how it's put together.

## Install

Grab the zip from the [latest release](../../releases/latest) and unzip
it, or just use this folder if you cloned the repo.

### Chrome / Edge

1. Go to `chrome://extensions`.
2. Enable "Developer mode" (top right).
3. Click "Load unpacked" and select the unzipped folder.
4. Open your Digikala profile page to test.

### Firefox

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click "Load Temporary Add-on…" and select `manifest.json` inside the
   unzipped folder.
3. Open your Digikala profile page to test.
   (Temporary add-ons are removed when Firefox restarts, so you'll need
   to reload it next time you open Firefox.)

## Development

Requires [pnpm](https://pnpm.io) and the Node version in [.nvmrc](.nvmrc)
(`nvm use`).

```bash
pnpm install   # also sets up the git hooks (husky)
pnpm format    # prettier --write
pnpm lint      # oxlint
```

- Commits are linted with [commitlint](commitlint.config.js)
  ([Conventional Commits](https://www.conventionalcommits.org/)) via a
  `commit-msg` hook.
- Staged files are formatted/linted automatically on commit via
  `lint-staged` (see `pre-commit` hook and the `lint-staged` field in
  [package.json](package.json)).
- No environment variables are needed to run or test this extension —
  see [.env.example](.env.example) for what's there and why.

## Releasing

1. Bump `version` in both `manifest.json` and `package.json` (they must
   match).
2. Commit, then tag and push: `git tag vX.Y.Z && git push --tags`.
3. The [release workflow](.github/workflows/release.yml) runs
   format/lint checks, verifies the tag matches `manifest.json`'s
   version, zips `manifest.json`, `content.css`, `src/`, `icons/`, and
   `PRIVACY.md`, and attaches that zip to a new GitHub Release — share
   that release's link with whoever needs to install it (see
   [Install](#install) above).
