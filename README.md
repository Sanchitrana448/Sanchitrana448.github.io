# Sanchit Rana — Portfolio Website

A fast, accessible, zero-build portfolio site. No framework, no bundler, no
tracking — open `index.html` and it runs.

---

## Run it locally

Any static server works. With Python installed:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

You can also just double-click `index.html` — everything is plain HTML, CSS and
classic scripts, so it works straight off the filesystem too.

---

## Hosting elsewhere

The whole folder *is* the site and there is no build step, so it also drops
straight into Netlify, Vercel, Cloudflare Pages or Render as a static site with
an empty build command and `.` as the publish directory.

---

## Live site

**<https://sanchitrana448.github.io>**

Hosted free on GitHub Pages from the repo
[Sanchitrana448.github.io](https://github.com/Sanchitrana448/Sanchitrana448.github.io).
Because the repo is named `<username>.github.io`, GitHub serves it as the user
site at the bare domain — no project subpath.

### Publishing an update

Every push to `main` republishes within a minute or so:

```bash
git add -A && git commit -m "Update content" && git push
```

### Using your own domain later

Buy a domain, add a `CNAME` file at the repo root containing just the domain,
point its DNS at GitHub Pages, then update the three places the URL appears:
`index.html` (canonical, `og:url`, `og:image`, `twitter:image`), `robots.txt`
and `sitemap.xml`.

---

## The portrait

`assets/img/portrait.jpg` and `.webp` are generated from `Potrait.jpg` in the
project root, cropped to 4:5 and anchored near the top so the face sits high in
the frame.

To swap in a new photo, export a 4:5 crop at roughly 553×691 or larger and
overwrite `assets/img/portrait.jpg` and `assets/img/portrait.webp`. The CSS uses
`object-fit: cover` with `object-position: 50% 20%`, so a slightly different
crop still frames sensibly — adjust that one value in
`assets/css/sections.css` if the face sits too high or low.

`assets/img/og.jpg` is the 1200×630 social-share card that appears when the link
is posted to LinkedIn, Slack or X. It embeds the same portrait, so regenerate it
if you change the photo.

---

## Structure

```
index.html                  All content, in semantic HTML
assets/
  Sanchit_Rana_CV.pdf       The downloadable CV
  css/
    tokens.css              Design tokens — colour, type, space, motion
    base.css                Reset, typography, layout primitives, a11y
    components.css          Reusable UI: buttons, cards, tags, stats, modal, form
    sections.css            Per-section layout
  js/
    theme.js                Dark/light toggle, persisted
    nav.js                  Mobile drawer, sticky header, scroll spy, back-to-top
    reveal.js               Scroll-reveal animations
    counters.js             Animated statistics
    case-modal.js           Project case-study dialog
    contact-form.js         Form validation, mailto compose, copy-email
  img/
    portrait.jpg / .webp    Hero portrait (4:5)
    og.jpg                  1200x630 social-share card
    favicon.svg
robots.txt, sitemap.xml
```

### How the styling is organised

Everything visual routes through the tokens in `assets/css/tokens.css`. To
restyle the site, change tokens rather than hunting through rules — for example
the accent colour is `--accent` (plus `--accent-soft`, `--accent-line` and
`--accent-ink`), defined once per theme.

Both a dark and a light palette are defined. The site opens in dark, respects
the visitor's `prefers-color-scheme` on first visit, and remembers whatever they
pick after that.

---

## Editing the content

All copy lives in `index.html`, in the order it appears on the page. The
repeating pieces follow fixed patterns, so adding an item means copying its
neighbour:

- **A skill group** — copy a `<div class="card card--hover skill-group">` block.
- **A project** — copy an `<article class="card project">`. Add
  `project--flip` to the class list to put the visual on the left; the layout
  alternates left/right down the page.
- **A case study** — copy an `<article class="case">` inside `#case-store` at
  the bottom of the file, give it a unique `id`, then point the project's
  button at it with `data-case="your-id"`.
- **A highlight** — copy a `<div class="card card--hover highlight">` block.
- **An education entry** — copy an `<article class="timeline__item">`.

### Icons

Icons are one inline SVG sprite near the top of `index.html`. Use one with:

```html
<svg aria-hidden="true"><use href="#i-github"></use></svg>
```

To add an icon, drop a new `<symbol id="i-name" viewBox="0 0 24 24">` into the
sprite. Any 24×24 stroke icon set (Feather, Lucide) drops in unchanged.

### Statistics

A number animates on scroll if it carries `data-count`:

```html
<span class="stat__num" data-count="7">7</span>
```

The final value is also written as the element's text, so the correct number
still shows with JavaScript disabled. `data-prefix` and `data-suffix` handle
things like `<10ms`.

---

## The contact form

By default the form validates input and then opens the visitor's own mail client
with the message pre-filled. Nothing is stored and there is no backend to run.

To collect submissions on a service instead (Formspree, Getform, Basin, or your
own API), set the endpoint at the top of `assets/js/contact-form.js`:

```js
var ENDPOINT = "https://formspree.io/f/your-id";
```

With a value set, the form POSTs JSON (`name`, `email`, `subject`, `message`)
and shows a success or failure message in place. Everything else is unchanged.

---

## Accessibility and performance notes

These are properties of the build worth preserving if you edit it:

- **Content is real HTML.** Nothing is rendered by JavaScript, so the page is
  crawlable, paints immediately, and reads fine with scripts disabled.
- **JavaScript is enhancement only.** Scroll reveals are applied under a `.js`
  class on `<html>`, so if the scripts fail nothing is left invisible. The case
  studies are ordinary page content that gets lifted into a dialog only when JS
  is available.
- **Contrast.** Every text/background pair was measured against WCAG AA in both
  themes. `--text-mute` is the tightest at roughly 5:1 — if you lighten it,
  re-check it.
- **Motion.** `prefers-reduced-motion: reduce` disables reveals, counters and
  smooth scrolling.
- **Keyboard.** Skip link, visible focus rings, a focus-trapped dialog that
  restores focus to the button that opened it, and Escape closes both the dialog
  and the mobile menu.
- **Touch.** Interactive controls are at least 44×44 CSS px on coarse pointers.
- **Weight.** Around 300 KB uncompressed for the entire site including the
  portrait, with Google Fonts as the only third-party request.
- **Layout stability.** The portrait carries explicit `width`/`height` and a
  fixed `aspect-ratio`, so nothing shifts as it loads.

To drop that last third-party request, download Sora and Inter into
`assets/fonts/`, replace the `<link>` to `fonts.googleapis.com` with local
`@font-face` rules, and the site becomes fully self-hosted.
