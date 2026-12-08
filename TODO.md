# TODO

## GitHub repo

- [x] Create the GitHub repo and push `main`: https://github.com/iglenwoo/pausetube (public).
- [x] Repo settings: description, homepage URL (pausetube.com), topics.
- [x] Enable GitHub Pages (source: GitHub Actions).
- [ ] Add the Pages deploy workflow for `site/`; nothing is published yet.

## Homepage (`site/`)

- [ ] Pick a host for pausetube.com. Candidate: GitHub Pages.
  - Static files only, so any static host works (GitHub Pages, Cloudflare Pages, Netlify).
  - GitHub Pages: deploy `site/` via a GitHub Actions workflow, add a `CNAME` file, point DNS at GitHub.
- [ ] Confirm `https://pausetube.com/privacy.html` is live before the store submission; the listing links to it.

## Deploy the app

- [ ] Build the store package: `pnpm zip`.
- [ ] Submit to the Chrome Web Store (listing, screenshots, privacy policy URL).
- [ ] Decide on other stores (Firefox Add-ons, Edge Add-ons).
