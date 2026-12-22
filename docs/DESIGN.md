# Trace: design sheet

A browser-native assistant for software engineers. It scans career pages, tailors a resume from real experience and keeps your claims honest. The interface should feel like a developer tool (calm, exact, fast), not a recruiting site.

Source of truth for every value below: `src/ui/styles/app.css` (tokens at `:root`) and `src/ui/components/primitives.tsx` (logo). If this sheet and the code disagree, the code wins; fix the sheet.

## 1. Idea

> Find the role. Fit the resume.

Two jobs, one tool: it finds entry-level openings on company career pages, then tailors your resume to each one. The line says both. Underneath is one rule that the interface keeps visible: the tailor only rewrites what is already in your profile, and it flags any number it cannot find there.

The mark is a single line that leaves one node, turns back on itself and ends at another: a path from an opening to an application.

Tone: precise, quiet, a little technical. Plain sentences. No exclamation marks, no hype words.

## 2. Logo

| Piece | Spec |
|---|---|
| Mark | One continuous 1.7 px round-capped line on a 32 px grid, drawn from the brand sheet. It leaves a hollow node at the top right, runs left and makes a U-turn, runs right across the full width and makes a second U-turn, turns down into a stem, hooks round the bottom and ends in a second hollow node. Path: `M18.38 5.08H8.2A2.75 2.75 0 0 0 8.2 10.59H24A2.51 2.51 0 0 1 24 15.61H15.61A2.66 2.66 0 0 0 12.95 18.27V25.87A2.89 2.89 0 0 0 18.72 25.87V24.43`. Nodes `r=1.9` at `(20.28, 5.08)` and `(18.72, 22.53)`. Single source: `LOGO_PATH` and `LOGO_NODES` in `primitives.tsx`; the favicon and `public/brand/*.svg` copy the same numbers. |
| Wordmark | `trace`, lower case, Inter 650, tracking -0.035em, as drawn on the brand sheet. Only the logo lockup is lower case. In running text (browser tab, README, descriptions, messages) the name is written "Trace". |
| Lockup | Mark then wordmark, gap 9 px, mark 26 px high in the app header. |
| App icon / favicon | Mark in `#3b82f6` on a `#0b1220` tile, corner radius 25% (`public/favicon.svg`). |
| Colour | Mark follows `--accent`. Single-colour use: ink on light, white on navy. |
| Clear space | At least the height of one node ring (about 3 px at header size) on every side. |
| Minimum size | Mark 16 px, lockup 24 px high. |
| Files | `public/brand/trace-mark.svg` (inherits `currentColor`), `public/brand/trace-lockup.svg`, `public/favicon.svg`. |
| Do not | Recolour outside the palette, stretch, add glows or shadows, outline the wordmark, put the mark on a busy photo. |

## 3. Colour

Quiet premium: soft neutral surfaces, deep ink type, cobalt as the only accent. Light and dark both follow the system setting.

### Brand palette

| Name | Hex | Use |
|---|---|---|
| Midnight | `#0b1220` | Dark background, light-mode ink |
| Graphite | `#1f2937` | Secondary dark surfaces |
| Cobalt | `#2563eb` | The one accent in light mode |
| Soft blue | `#4f83f5` | Accent in dark mode |
| Mist | `#f2f4f7` | Light background |

### Tokens (`:root` in `app.css`)

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#f2f4f7` | `#0b1220` |
| `--surface` (`--card`) | `#ffffff` | `#131c2f` |
| `--surface-secondary` | `#f7f8fa` | `#19243a` |
| `--surface-input` (`--fill`) | `#f1f3f6` | `#1b263b` |
| `--surface-hover` (`--fill2`) | `#e9eef7` | `#202e48` |
| `--line` | `#e5e8ef` | `#27344a` |
| `--ink` (headings) | `#0b1220` | `#eef2f8` |
| `--text-secondary` (body) | `#344054` | `#d0d7e4` |
| `--muted` | `#606a7e` | `#98a3ba` |
| `--disabled` | `#98a2b3` | `#64718a` |
| `--accent` / `--accent-hover` | `#2563eb` / `#1d4ed8` | `#4f83f5` / `#7aa2ff` |
| `--link` | `#2563eb` | `#7aa2ff` |
| `--on-accent` | `#ffffff` | `#06102a` |

Status colours carry meaning and are never decoration. Each has a solid tinted background.

| Status | Text light / dark | Background light / dark | Meaning |
|---|---|---|---|
| Success | `#157a54` / `#52c892` | `#eaf6ef` / `#163629` | Requirement matched, check passed |
| Warning | `#986008` / `#e8b35c` | `#fff5e5` / `#382b19` | Needs attention |
| Error | `#c3342a` / `#f08078` | `#fceeed` / `#3b2226` | Failed, or a gap |
| Info | `#2563eb` / `#7aa2ff` | `#edf3ff` / `#1a2b4b` | Informational |

Two values differ from the first proposal so they pass 4.5:1: success text `#157a54` (was `#16845b`, 4.2:1 on its tint) and muted `#606a7e` (was `#667085`, 4.3:1 on hover surfaces).

### Appearance control

The half-filled circle in the top bar opens Appearance. Three choices, kept in this browser and applied as attributes on `<html>` before first paint:

| Choice | Options | Attribute |
|---|---|---|
| Theme | Light (default), Dark, System | `data-theme` |
| Background | Default (mist / navy), Neutral (paper / graphite), Deep (slate / black) | `data-tone` |
| Button colour | Graphite (default), Green, Vermilion, Cobalt | `data-accent` |

The logo stays brand cobalt whatever button colour is chosen (`--brand-mark`). Every accent and tone was checked for 4.5:1 text contrast in both themes.

### Backgrounds and depth

- The workspace background is flat: `--bg`, no gradient. The only gradient in the product is a faint blue glow behind the first-open intro.
- Hierarchy comes from surface steps and 1 px borders, not shadows. Cards, groups, panels and inputs carry a `--line` border. Shadows remain only on floating chrome (tab bar, sheets, toasts) and the resume paper.
- Company monograms are neutral (`--surface-input`, ink initial), never coloured per company.
- Violet is not used anywhere in the interface.
- Dark mode is built from navy surfaces, not a light layout with black fills.

Rules
- One accent at a time (cobalt by default): primary button, focus ring, active filter and link. Nothing else carries the accent colour.
- Body copy is graphite, headings are ink, secondary text is muted. Do not use ink for everything.
- Numbers (counts, scores, dates) use tabular figures so they line up.

## 4. Type

| Role | Font | Notes |
|---|---|---|
| Interface and headings | Inter Variable (bundled, self-hosted) | System stack is the fallback. No request leaves the browser for fonts. |
| Numbers, keys, code | `ui-monospace`, SF Mono, Cascadia Mono, Consolas | Counts, the key field, paths. |
| Resume paper and PDF | Helvetica (PDF built-in) | Chosen for ATS text extraction, not for looks. |

Scale (px)

| Use | Size / weight | Tracking |
|---|---|---|
| Page title | 32 to 44 fluid (`clamp(32px,5vw,44px)`) / 700 | -0.035em |
| Sheet title, job title | 22 / 700 | -0.025em |
| Row title | 16.5 / 600 | -0.01em |
| Body | 15.5 to 16 / 400 | 0 |
| Button | 15 / 600 (13.5 small) | 0 |
| Meta, hints | 13 to 13.5 / 400 | 0 |
| Labels, pills | 11.5 / 600 | 0 |
| Tab label | 10.5 / 600 | 0 |

Lines of prose stay under 58 characters wide (`max-width:58ch` on intros).

## 5. Space, shape, elevation

- Page: content column max 1040 px, 20 px side padding, top offset below a 52 px bar, 80 px bottom room for the tab bar.
- Base unit 4 px. Common steps: 6, 8, 10, 12, 14, 18, 20, 24.
- Radius: 8 px segmented thumb, 10 px small button, 12 px buttons and fields, 16 px tab thumb, 18 px cards and panels, 22 px floating tab bar, 999 px pills.
- Elevation is almost flat. Surfaces are separated by 1 px `--line` borders; row separators are 0.5 px hairlines. Shadows appear only on floating chrome and the resume paper.
- Safe areas: the tab bar and sheets respect `env(safe-area-inset-bottom)`.

## 6. Layout

| Width | Behaviour |
|---|---|
| 760 px and below | Floating glass tab bar at the bottom (64 px, 4 tabs). Top bar shows the logo, a collapsing page title and the key button. |
| 761 px and above | Centred segmented tab strip in the top bar; the page title lives in the page. The collapsing title is hidden so it never sits on the tabs. |
| 1000 px and above | Tailor is two columns: the form (sticky, 380 px) beside the score, actions and the resume document. Below that it stacks. |

Pages
- Openings: a quiet stat line, then one bordered list with hairline rows grouped by company. No card per job.
- Companies: a compact directory, one row per company with its status, a star and a muted Careers button.
- Tailor, below the ATS check: "Where each line comes from". Bullets grouped by role, each with a chip (green: your words or reworded; amber: loosely based; red: no close source) and a collapsible quote of the matched line.
- Tailor: form on the left, the resume as a document on the right (white page on a neutral workspace). An empty dashed page marks where it will appear.
- Profile: one 760 px settings column. Sections are panels; entries inside them are separated by hairlines, never nested cards. All single-line inputs are 42 px tall.

 Routing is hash-based so it runs on static hosting.

## 7. Components

| Component | Spec |
|---|---|
| Button | 12 px radius, 10/18 padding. `primary` (cobalt), default (`--fill`), `dark` (ink on bg), `sm`, `wide`. Press scales to 0.96. Disabled at 50%. |
| Field | `--fill` background, no border, 12 px radius. Focus shows a 2 px cobalt ring and lifts to `--card`. |
| Row (`.item`) | 44 px avatar, title, meta line, chevron. Hairline separator starts after the avatar. Hover and press use `--fill`. |
| Pill | 999 px radius, 11.5 px, `--fill` or a status tint. |
| Segmented control | 10 px radius, a sliding thumb that animates between options. Reused for the tab strip and the status filter. |
| Tab bar | Floating, 22 px radius, blurred glass, sliding thumb under the active tab. |
| Sheet | Bottom sheet on mobile; from 900 px a centred panel (max 860 px, 24 px radius). Drag the header to dismiss, or press Esc. `role="dialog"`, `aria-modal`. |
| Score ring | Match percentage drawn as a ring beside the job title. |
| ATS check | List of pass/warn rows with a 22 px round status mark and a one-line fix underneath. |
| Resume paper | White US-Letter page, always light, one page. Auto-shrinks from 10.5 pt to 8.75 pt to fit. Editable in place. |
| Toast | Short, bottom, auto-dismiss; announces to screen readers (`role="status"`). |

## 8. Motion

| Token | Value | Use |
|---|---|---|
| `--ease` | `cubic-bezier(.32,.72,0,1)` | Sheets, view changes, thumbs. Fast start, soft landing. |
| `--spring` | `cubic-bezier(.34,1.45,.5,1)` | Small overshoots: star toggle, chips. |
| Press | scale 0.96, 180 ms | Buttons and rows. |
| Intro | 5000 ms, once per tab session | Point, line drawn through the path, wordmark and tagline, then the camera pushes into the mark until it fills the screen and dissolves into the app. Skippable with Esc or a tap. Reduced motion shows the finished lockup for 0.7 s. `TraceIntro.tsx`. |
| Loader | 1.1 s loop | The mark draws itself. Used while Openings loads. |
| View change | 300 to 460 ms | Page cross-fade through the View Transitions API. |
| Sheet | 420 to 550 ms | Open and close. |

Rules
- Motion explains a change of state (where something came from, where it went). It is never decoration.
- `prefers-reduced-motion` cuts every transition and animation to about 0 ms.
- Nothing loops except the single progress indicator while Gemini is working.

## 9. Voice

- Say what happened and what to do next, in one sentence. "Add a Gemini key in Settings to tailor." not "Oops! Something went wrong."
- No model names in the interface. The app picks one from the key.
- Numbers are exact or absent. A figure that is not in the profile is flagged, not softened.
- Resume language: past-tense action verbs, one idea per bullet, the posting's own nouns where they are true.

## 10. Accessibility

Measured contrast (WCAG ratio)

| Pair | Light | Dark |
|---|---|---|
| Ink on background | 17.0 | 16.7 |
| Body on card | 10.5 | 11.8 |
| Muted on background / on input | 4.9 / 4.9 | 7.4 / 6.0 |
| Accent or link as text on background | 4.7 | 5.3 (card: 6.8 for the link colour) |
| Button text on accent | 5.2 | 5.3 |
| Success / warning / error / info on their tint | 4.8 / 4.9 / 4.8 / 4.6 | 6.3 / 7.2 / 5.6 / 5.7 |
| Disabled text on card | 2.6 | 3.5 |

- Status colours are never the only signal; each comes with an icon or a label.
- Focus ring: 2 px accent, 2 px offset, on interactive elements.
- Sheets are modal dialogs that close on Esc. The tab bar is a `nav` with `aria-current`.
- The key never appears in a URL, and the profile never leaves the browser.

Known gaps
- Disabled text is below 4.5:1 by design (disabled controls are exempt) but is faint in light mode.
- Sheets do not yet trap focus or return it to the opener on close.
- Primary buttons are about 40 px tall. Small buttons, the star toggle and the sheet close button are below the 44 px touch guideline.
- Icons are Lucide (`lucide-react`, imported one by one so only the used ones ship), drawn at a 1.7 px stroke to match the mark. Sizes: 23 px tab bar, 18 px top bar and row chevrons, 13-16 px inline. They inherit `currentColor`. A starred company fills its star.

## 11. Assets

| File | Purpose |
|---|---|
| `public/favicon.svg` | Browser tab icon |
| `src/ui/components/primitives.tsx` | `Logo` component (inline SVG, follows `--accent`) |
| `src/ui/styles/app.css` | All tokens and component styles |
| `src/main.tsx` | Loads the Inter font bundle |
