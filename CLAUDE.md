# CLAUDE.md

Instructions for editing the Skyborn Renewables pitch deck (`pitch/skyborn/`).
The older `Commercial Proposal.html` in the repo root is a separate deck: do not touch it unless asked.

## Layout

```
pitch/skyborn/
  index.html        all slides (39) + toolbar markup; text lives here
  css/styles.css    all styling (Roboto @font-face, `sky-*` classes, print rules)
  js/app.js         viewer: navigation, Edit text mode, overview, present, Save HTML
  assets/media/     images and SVG icons referenced by <img src="assets/media/...">
  assets/fonts/     Roboto.ttf
tools/
  build_single_file.py   bundle everything into one self-contained HTML (for emailing)
  export_pdf.py          PDF, one 1280x720 page per slide (needs Playwright + Chromium)
dist/                    generated output, git-ignored
```

Open `pitch/skyborn/index.html` directly in a browser (no server needed). Links like `#slide-12` work.

## Slide structure

Every slide is one block, 1280x720 px:

```html
<section class="slide-shell" id="slide-N" data-title="Title" aria-label="Slide N · Title">
  <div class="slide sky-slide [layout classes]">
    <img class="sky-bg" src="assets/media/image1.jpeg" alt="">
    <div class="sky-frame">
      <header class="sky-header"><h2 class="sky-title" ...>Title</h2><p class="sky-intro" ...>Intro</p></header>
      <div class="sky-body"> ... </div>
    </div>
  </div>
  <aside class="speaker-notes" hidden>Notes</aside>
</section>
```

- Text elements carry `data-editable="true" tabindex="-1"` so the "Edit text" mode can edit them. Keep these attributes on any new text element.
- Common building blocks: `.sky-grid`, `.sky-card` (`is-yellow` for the yellow card), `.sky-table-box` + `.sky-table`, `.sky-nx-bar` (yellow callout bar), `.sky-cover` (dark divider/cover slides), `.sky-icon`.
- Layout-specific classes per slide (`sky-bc` Business Case, `sky-cm` CMS, `sky-cj` career journey, `sky-ja` journeys table, `sky-team-*` team slide, `sky-case2` case studies, `sky-detail-table` table slides). Find a slide's CSS by searching `styles.css` for its class.
- Emphasis inside body text is `<b>…</b>` on key words (table slides use it consistently).
- Per-slide CSS overrides use `section[data-title="Title"] …`. Write `&` literally in the selector, not `&amp;`. Put new rules at the END of `styles.css`; later rules win. `!important` is sometimes needed against earlier font-size rules.

### Slide order

1 Cover · 2 Your Presenting Team · 3 Andersen Overview · 4 Business Case · 5 Scope · 6 Translating Skyborn's Brand Strategy · 7 Our design direction · 8 Homepage (design-concept placeholder) · 9 Information Architecture & User Journeys · 10 Make every important journey easy to complete · 11 Editorial independence through a module library · 12 One career journey · 13 Architecture · 14 Why WordPress for Skyborn (WordPress vs Sanity table) · 15 Project Phases · 16 Discovery to go-live · 17 Keep the current site stable · 18 Responsibilities and decision points · 19 Measure success · 20 Meet the team behind delivery · 21 Investment and running costs · 22 Beyond go-live · 23 Your website. Your content. Your control. · 24–28 Case studies · 29 Why Andersen for Skyborn · 30 Next step · 31 Contact · 32 Appendix divider · 33 Implementation Cost Breakdown · 34 Recurring Costs & Cost Overview · 35 Optional Add-On Packages · 36 Content Migration & SEO Protection · 37 QA, Accessibility & Release Acceptance · 38 Security Controls & IT Assessment · 39 Post-Launch Service Levels.

## Rules when changing slides

1. **After inserting, deleting or moving a slide, renumber** every `id="slide-N"` and the `aria-label="Slide N · …"` so they are 1..N in order. Slide links and the slide list depend on it.
2. Do not leave slides overflowing: the content must fit inside 1280x720. Check by opening the slide, or screenshot it (Playwright, viewport 1280x720). Note the viewer scales the slide to the window, so measure in CSS px, not screenshot pixels.
3. Keep fonts consistent between sibling blocks (same size for equal-level text); arrows/icons in circles must be centred on the text height.
4. Capitalisation and punctuation follow the existing slides ("Core Web Vitals", headings without final period unless already there).
5. Images: add files to `assets/media/`, reference with a relative `src`. Do not embed base64 in `index.html` or `styles.css`.
6. Content decisions come from the PowerPoint `Skyborn_Andersen Pitch_reworked.pptx` (kept outside the repo) plus later edits; when unsure, ask the owner instead of inventing figures. Prices, SLAs and the commercial terms in slides 21, 33–35 and 36–39 must not be changed without confirmation.
7. Do not add personal names or photos of the project manager on the team slide (slide 20): the PM card is intentionally generic.

## Commands

```bash
# one self-contained HTML (CSS, JS, fonts, images inlined) -> dist/
python3 tools/build_single_file.py

# PDF (once: pip install playwright && playwright install chromium) -> dist/
python3 tools/export_pdf.py
```

"Save HTML" in the viewer downloads `index.html` only. Put it back into `pitch/skyborn/`, keeping the `css/`, `js/` and `assets/` folders next to it.
