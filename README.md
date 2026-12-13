# Sanchit Rana: portfolio website

My portfolio site. It is plain HTML, CSS and JavaScript with no framework, no
build step and no tracking. Open `index.html` and it runs.

---

## Run it locally

Any static server works. With Python installed:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

You can also double-click `index.html`. It works straight from the filesystem.

---

## Hosting elsewhere

The whole folder is the site, so it also works on Netlify, Vercel, Cloudflare Pages or Render as a static site, with an empty build command and `.` as the publish directory.

---

## Live site

**<https://sanchitrana448.github.io>**

It is hosted free on GitHub Pages from the repo
[Sanchitrana448.github.io](https://github.com/Sanchitrana448/Sanchitrana448.github.io).
The repo is named `<username>.github.io`, so GitHub serves it at the bare domain.

### Publishing an update

Every push to `main` republishes the site within a minute or so:

```bash
git add -A && git commit -m "Update content" && git push
```

### Using my own domain later

I would add a `CNAME` file at the repo root containing just the domain, point its
DNS at GitHub Pages, then update the places the URL appears:
`index.html` (canonical, `og:url`, `og:image`, `twitter:image`), `robots.txt`
and `sitemap.xml`.

---

## The portrait

`assets/img/portrait.webp` (with a `portrait.png` fallback) is a circular
black-and-white headshot made from `Potrait_new.png` in the project root by
`tools/make_portrait.py`. The script does three things:

- It removes the backdrop. The source photo was shot against a flat purple wall,
  and purple is far from skin, hair and a black suit on a simple
  `(R+B)/2 - G` measure, so the subject separates by colour. The mask is
  median-filtered, shrunk slightly to remove purple spill at the hair edge, then
  softened by about a pixel.
- It places the subject on a grey gradient. The suit is nearly black, so on a
  transparent circle it would disappear into the dark theme. A mid grey backdrop
  works on both themes.
- It reframes the shot. The source has barely 90px above the head, which is too
  little for a circle. Because the backdrop is generated, the subject can go on a
  larger canvas for a proper head-and-shoulders crop. The head fills about 52% of
  the frame.

The image shows at 141-198px on phones and tablets, and 280-432px beside the
heading from 1000px up, from a 780px asset. The circle is opaque, so the CSS
gives it a one-pixel ring and a soft shadow.

To swap the photo, put the new one at `Potrait_new.png` and run:

```bash
python tools/make_portrait.py
```

If the new photo has a different backdrop colour, adjust the `P` measure and the
`HI`/`LO` thresholds at the top of the script, and the `HEAD_TOP`, `HEAD_BOTTOM`
and `HEAD_CX` constants that set the framing.

`assets/img/og.jpg` is the 1200x630 social-share card that appears when the link
is posted to LinkedIn, Slack or X. It includes the same portrait, so regenerate
it if you change the photo.

---

## Structure

```
index.html                  All content, as plain HTML
assets/
  Sanchit_Rana_CV.pdf       The downloadable CV
  css/
    tokens.css              Design tokens: colour, type, space, motion
    base.css                Reset, typography, layout primitives, a11y
    components.css          Buttons, cards, tags, stats, modal, form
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

The colours, type and spacing come from the tokens in `assets/css/tokens.css`. To restyle the site, change the tokens. For example, the accent colour is `--accent` (plus `--accent-soft`, `--accent-line` and `--accent-ink`), defined once per theme.

There is a dark and a light palette. The site follows the visitor's `prefers-color-scheme` on the first visit and remembers their choice after that.

---

## Editing the content

All the text is in `index.html`, in page order. To add an item, copy a similar one:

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

The icons are one inline SVG sprite near the top of `index.html`. Use one like this:

```html
<svg aria-hidden="true"><use href="#i-github"></use></svg>
```

To add an icon, put a new `<symbol id="i-name" viewBox="0 0 24 24">` in the sprite. Any 24×24 stroke icon set (Feather, Lucide) works.

### Statistics

A number animates on scroll if it carries `data-count`:

```html
<span class="stat__num" data-count="7">7</span>
```

The final value is also written as the element's text, so the right number shows with JavaScript off. `data-prefix` and `data-suffix` handle things like `<10ms`.

---

## The contact form

The form checks the input and then opens the visitor's own mail client with the message filled in. Nothing is stored and there is no backend.

To collect submissions with a service instead (Formspree, Getform, Basin or an API of your own), set the endpoint at the top of `assets/js/contact-form.js`:

```js
var ENDPOINT = "https://formspree.io/f/your-id";
```

With a value set, the form POSTs JSON (`name`, `email`, `subject`, `message`) and shows a success or failure message in place.

---

## Accessibility and performance notes

Things to keep if you edit the site:

- **Content is plain HTML.** JavaScript doesn't render any of it, so the page can be crawled, appears immediately and reads fine with scripts off.
- **JavaScript is optional.** Scroll reveals apply under a `.js` class on `<html>`, so if the scripts fail nothing stays hidden. The case studies are ordinary page content that only turns into a dialog when JS is available.
- **Contrast.** I checked every text and background pair against WCAG AA in both themes. `--text-mute` is the lowest at roughly 5:1, so re-check it if you lighten it.
- **Motion.** `prefers-reduced-motion: reduce` disables reveals, counters and
  smooth scrolling.
- **Keyboard.** Skip link, visible focus rings, a focus-trapped dialog that
  restores focus to the button that opened it, and Escape closes both the dialog
  and the mobile menu.
- **Touch.** Interactive controls are at least 44×44 CSS px on coarse pointers.
- **Size.** Around 245 KB uncompressed for the whole site including the portrait. Google Fonts is the only third-party request.
- **Layout.** The portrait has explicit `width`/`height` and a fixed `aspect-ratio`, so nothing shifts as it loads.

To remove that request, download Sora and Inter into `assets/fonts/` and replace the `<link>` to `fonts.googleapis.com` with local `@font-face` rules.
