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

`assets/img/portrait.webp` (with a quantised `portrait.png` fallback) is a
circular black-and-white headshot built from `Potrait_new.png` in the project
root by `tools/make_portrait.py`. Three things happen to it:

- **The backdrop is keyed out.** The source is shot against a flat purple
  studio wall, and purple is far from skin, hair and black tailoring on a
  simple `(R+B)/2 - G` measure, so the subject separates on colour rather than
  by guessing at his shape. The mask is median-filtered, eroded slightly to bite
  off purple spill at the hair edge, then softened by about a pixel.
- **He is composited onto a synthetic grey gradient.** This matters: his suit is
  nearly black, so on a transparent circle it would disappear into the dark
  theme and leave a floating head. A mid grey backdrop separates him and reads
  correctly on both themes.
- **The framing is synthetic too.** The source has barely 90px above his head,
  nowhere near enough headroom for a circle. Because the backdrop is generated,
  he can simply be placed on a larger canvas at whatever position gives a proper
  head-and-shoulders crop — currently his head fills about 52% of the frame.

It renders at 141-198px stacked on phones and tablets, and 280-432px beside the
heading from 1000px up, from a 780px asset. The circle is opaque, so the CSS
gives it a one-pixel ring and a soft shadow rather than a glow.

To swap the photo, drop a replacement at `Potrait_new.png` and run:

```bash
python tools/make_portrait.py
```

If the new shot is against a different backdrop colour, adjust the `P` measure
and the `HI`/`LO` thresholds at the top of that script, and the `HEAD_TOP`,
`HEAD_BOTTOM` and `HEAD_CX` constants that set the framing.

`assets/img/og.jpg` is the 1200x630 social-share card that appears when the link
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
    portrait.webp / .png    Circular B&W hero portrait
    og.jpg                  1200x630 social-share card
    favicon.svg
tools/make_portrait.py         Regenerates the portrait from the source photo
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
- **Weight.** Around 245 KB uncompressed for the entire site including the
  portrait, with Google Fonts as the only third-party request.
- **Layout stability.** The portrait carries explicit `width`/`height` and a
  fixed `aspect-ratio`, so nothing shifts as it loads.

To drop that last third-party request, download Sora and Inter into
`assets/fonts/`, replace the `<link>` to `fonts.googleapis.com` with local
`@font-face` rules, and the site becomes fully self-hosted.
