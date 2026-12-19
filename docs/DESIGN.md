# trace: design sheet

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
| Wordmark | `trace`, lower case, Inter 650, tracking -0.035em. Never capitalised, never "Trace" in the UI. |
| Lockup | Mark then wordmark, gap 9 px, mark 26 px high in the app header. |
| App icon / favicon | Mark in `#3b82f6` on a `#0b1220` tile, corner radius 25% (`public/favicon.svg`). |
| Colour | Mark follows `--accent`. Single-colour use: ink on light, white on navy. |
| Clear space | At least the height of one node ring (about 3 px at header size) on every side. |
| Minimum size | Mark 16 px, lockup 24 px high. |
| Files | `public/brand/trace-mark.svg` (inherits `currentColor`), `public/brand/trace-lockup.svg`, `public/favicon.svg`. |
| Do not | Recolour outside the palette, stretch, add glows or shadows, outline the wordmark, put the mark on a busy photo. |

## 3. Colour

All colour goes through tokens. No hex values inside components.

### Brand palette

| Name | Hex | Use |
|---|---|---|
| Navy | `#0b1220` | Dark background, light-mode ink |
| Graphite | `#1f2937` | Secondary dark surfaces, borders on navy |
| Mist | `#f2f4f7` | Light background |
| Cobalt | `#2563eb` | The one accent in light mode |
| Violet (alt) | `#7c3aed` | Background wash only, never on controls |

### Tokens

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#f2f4f7` | `#0b1220` |
| `--card` | `#ffffff` | `#131c2f` |
| `--ink` | `#0b1220` | `#eef2f8` |
| `--muted` | `#59627a` | `#98a3ba` |
| `--accent` | `#2563eb` | `#4f83f5` |
| `--on-accent` | `#ffffff` | `#06102a` |
| `--line` | `rgba(11,18,32,.12)` | `rgba(160,185,235,.14)` |
| `--fill` / `--fill2` | accent at 7% / 14% | `rgba(120,150,230,.10)` / `.18` |
| `--green` | `#17895a` | `#52c892` |
| `--amber` | `#a96a08` | `#e8b35c` |
| `--red` | `#c3342a` | `#f08a80` |

Rules
- Cobalt is the only accent. Use it for the primary button, focus ring, active tab, links and the logo. Nothing else is blue.
- Green, amber and red mean status only: matched, check this, failed. Each has a tinted `-bg` token for pills and rows.
- The page background carries a faint blue and violet wash (`--wash`), fixed to the viewport. It is the only gradient in the product.
- The dark accent is lighter than cobalt on purpose: `#2563eb` on navy is 3.6:1, too low for text; `#4f83f5` is 5.3:1.
- Dark mode follows the system setting. There is no manual toggle.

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
- Elevation is almost flat. Cards are filled surfaces, separated by `--line` hairlines (0.5 px). Shadows appear only on the floating tab bar and the sheet.
- Safe areas: the tab bar and sheets respect `env(safe-area-inset-bottom)`.

## 6. Layout

| Width | Behaviour |
|---|---|
| 760 px and below | Floating glass tab bar at the bottom (64 px, 4 tabs). Top bar shows the logo, a collapsing page title and the key button. |
| 761 px and above | Centred segmented tab strip in the top bar; the page title lives in the page. The collapsing title is hidden so it never sits on the tabs. |
| 900 px and above | Two-column layouts on Tailor and Profile (form beside preview). |

Pages: Openings (feed), Companies (careers pages), Tailor (paste a posting), Profile (master details). Routing is hash-based so it runs on static hosting.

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
| Intro | 3000 ms, once per tab session | Point, line drawn through the path, wordmark and tagline, then the camera pushes into the mark until it fills the screen and dissolves into the app. Skippable with Esc or a tap. Reduced motion shows the finished lockup for 0.7 s. `TraceIntro.tsx`. |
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
| Muted on background | 5.5 | 7.4 |
| Muted on card | 6.1 | 6.7 |
| Accent as text or link on background | 4.7 | 5.3 |
| Button text on accent | 5.2 | 5.3 |
| Green / amber text on white | 4.4 / 4.4 | n/a |
| Red text on white | 5.5 | n/a |

- Status colours are never the only signal; each comes with an icon or a label.
- Focus ring: 2 px accent, 2 px offset, on interactive elements.
- Sheets are modal dialogs that close on Esc. The tab bar is a `nav` with `aria-current`.
- The key never appears in a URL, and the profile never leaves the browser.

Known gaps
- Light-mode green and amber status text is 4.4:1, just under 4.5. Darken both a step.
- Sheets do not yet trap focus or return it to the opener on close.
- Primary buttons are about 40 px tall. Small buttons, the star toggle and the sheet close button are below the 44 px touch guideline.

## 11. Assets

| File | Purpose |
|---|---|
| `public/favicon.svg` | Browser tab icon |
| `src/ui/components/primitives.tsx` | `Logo` component (inline SVG, follows `--accent`) |
| `src/ui/styles/app.css` | All tokens and component styles |
| `src/main.tsx` | Loads the Inter font bundle |
