# Andersen Commercial Proposal

[Open the presentation](https://pavlusenko-designer.github.io/andersen-commercial-proposal/)

An editable, self-contained HTML proposal deck with 29 slides. Fonts and artwork are embedded in `Commercial Proposal.html`.

## Editing

Open the presentation and select **Edit text**. Use **Save HTML** to download your edited copy, replace `Commercial Proposal.html` in this repository with that file, and commit the change to `main`.

You can also edit the HTML and CSS directly. The root `index.html` opens the deck and preserves slide links such as `#slide-12`.

## Skyborn Renewables pitch deck

`pitch/skyborn/` holds the 39-slide Skyborn pitch as separate files (HTML, CSS, JS, images, font), so it can be edited with an AI agent or any code editor. Open `pitch/skyborn/index.html` in a browser. See `CLAUDE.md` for the slide structure and editing rules.

- `python3 tools/build_single_file.py` builds one self-contained HTML in `dist/`.
- `python3 tools/export_pdf.py` exports a PDF in `dist/` (needs Playwright and Chromium).

## Template content

Keep recipient-specific content generic until preparing a proposal for a particular customer. The partner logos, Design Concept example, Yokohama case study and Yuliya's Andersen contact details are approved standard content.

- Hypercare: 7 days, followed by 3 months of warranty.
- SEO package: USD 1,290/month for 30 hours.
- PPC package: USD 1,800/month for 40 hours.
- Both marketing packages: 3-month minimum, 10% off a 6-month plan, 20% off annually.
- Keep the performance commitment layout with four yellow 90+ gauges and a separate GEO & LLM card.
- Keep the five-phase Project Phases version.

## Hosting

GitHub Pages publishes from the root of the `main` branch. Changes pushed to `main` automatically update the site after deployment completes.

The repository contains the published presentation and site entry files. Source PowerPoint files, historical backups and local build artifacts are excluded by `.gitignore`.
