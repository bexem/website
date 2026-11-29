# bexem.xyz

One page, one terminal. Static HTML built with PostHTML and Tailwind, served by
Cloudflare Pages.

## Running it

Needs Node 20 or newer.

```
npm install
npm run dev      # builds, then serves http://127.0.0.1:8100 with live rebuilds
npm run build    # writes dist/
npm test         # builds, then runs the checks in test/
npm run clean    # deletes dist/
```

`npm run dev` watches HTML and CSS. Image generation does not watch: run
`npm run generate-images` after changing `src/images/crt-logo.svg`.

## Changing the words

Everything readable is in **`src/index.html`**, in the order it appears on the
page. Each block is a `<section id="...">` and the nav at the bottom of the
screen links to those ids, so a new section needs an `id` and a line in
`src/templates/menu.html`, and the test suite fails if you forget.

Name, description, email, GitHub and Ko-fi links live in **`src/config.json`**
and are pulled into the markup with `{{ site.email }}` style tokens. The
interpolation happens at build time; it does not run in the browser.

The command prompt recognises `help`, `about`, `services`, `projects`,
`contact`, `whoami`, `email`, `ls` and `clear`. Adding a command means editing
`SECTIONS` in `src/js/terminal.js` — a test checks that every command points at
an id that exists.

## Changing the look

Colours, fonts and type scale are tokens in **`tailwind.config.js`**. The CRT
effects (scanlines, vignette, bloom, the case) are classes in
**`src/styles/input.css`**.

Two things to leave alone unless you mean it:

- the prompt is progressive enhancement. Every section, heading and link is in
  the HTML and the nav works with JavaScript off. Nothing may move behind JS.
- the CSP in `src/_headers` forbids inline scripts, inline styles and inline
  event handlers. Hence no `style="..."` and no `<script>` without `src`.

## Deploying

Cloudflare Pages, free plan. Settings:

| Setting | Value |
| --- | --- |
| Root directory | `/` (this folder is the repo root) |
| Build command | `npm ci && npm run build` |
| Build output directory | `dist` |
| `NODE_VERSION` env var | `20` |

`src/_headers` and `src/_redirects` are copied to the root of `dist` by
`scripts/copy-static.js`. Both must stay at the root or Cloudflare silently
ignores them.

`_redirects` sends the old five-page URLs (`/about.html` and friends) to the
matching section. Do not add a `/*` catch-all: it turns every miss into a soft
200 and the custom `404.html` stops being served.

Asset filenames are not content-hashed, so `_headers` uses short TTLs with
`must-revalidate` rather than `immutable`.

## What the tests cover

`npm test` runs 28 checks: every local link and asset resolves, no template
token survives, one `h1` per page, nav ids match sections, prompt commands match
ids, no inline script/style, one real ICO with three PNG payloads, OG image
dimensions, WCAG AA contrast for every text token, reduced-motion support, a
`_headers` check for `immutable` and `unsafe-inline`, the free-plan file and
size budget, a clean build from nothing, and that a deliberately broken asset
fails the build instead of shipping.

Screenshots, the social card rendering, and the feel of the scanlines still need
eyes.
