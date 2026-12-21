---
name: Cover Turned Up
chosen: 2026-12-17
canvas: https://pcsaur.tail7a7f12.ts.net/empowher/design-directions/#chosen
colors:
  ground: "#ffffff"
  surface: "#ffffff"
  band: "#f7e9ef"           # the blush band behind EmpowHER Women
  ink: "#1b1217"
  ink-muted: "#5f5158"
  ink-faint: "#a3979d"      # disabled controls only
  line: "#d9cfd3"
  line-strong: "#1b1217"    # opens a list, underlines inputs
  primary: "#b80a66"        # also the pink band and the cover's top strip
  on-primary: "#ffffff"
  on-ink-accent: "#ff8cc6"  # the "HER" of the footer wordmark, on ink only
  link: "#1b1217"           # links are ink with a 2px primary underline
  cover-scrim: "#1b1217"    # gradient over photos; at least 75% where text sits
  brand-pink: "#e0097f"     # the logo's pink; logo artwork only, never text
dark: refused
typography:
  scale: { base: 18, ratio: 1.25 }
  masthead:
    fontFamily: Fraunces
    fontSize: min(19.5vw, 330px)          # "EmpowHER" or the event date across the cover; 19vw below 360px
    fontWeight: "500"
    lineHeight: "0.95"
    letterSpacing: -0.045em
  display:
    fontFamily: Fraunces
    fontSize: 64px                        # 46px on phones; event title 72px / 44px
    fontWeight: "400"
    lineHeight: "1"
  heading:
    fontFamily: Fraunces
    fontSize: 60px                        # 42px on phones; one size for every section heading
    fontWeight: "400"
    lineHeight: "1"
  title:
    fontFamily: Fraunces
    fontSize: 26px                        # 21px on phones
    fontWeight: "600"
    lineHeight: "1.15"
  body:
    fontFamily: Source Sans 3
    fontSize: 18px
    fontWeight: "400"
    lineHeight: "1.55"
  lede:
    fontFamily: Source Sans 3
    fontSize: 20px
    fontWeight: "400"
    lineHeight: "1.5"
  small:
    fontFamily: Source Sans 3
    fontSize: 16px
    fontWeight: "400"
    lineHeight: "1.4"
  label:
    fontFamily: Oswald
    fontSize: 15px
    fontWeight: "500"
    lineHeight: "1.3"
    textTransform: uppercase
    letterSpacing: 0.05em
rounded:
  base: 4px
  multiplier: 0             # square corners everywhere
  pill: 0
  card: 0
  input: 0
  image: 0
spacing:
  unit: 4px
  density: roomy
  gutter: 20px              # phone; 40px from 801px up
  page-max: 1240px          # content; the header runs to 1440px, covers and bands run full width
  section-gap: 88px         # 48px on phones; sections are padded blocks, not ruled
motion:
  fast: 175ms
  medium: 410ms
  slow: 975ms
  reduce: 200ms
adaptations:
  contrast-more: ink-muted → ink
  pointer-coarse: 44px minimum target
---

# Cover Turned Up

The site opens like a magazine cover blown up to the whole screen: a full-width photo of
EmpowHER women, the name "EmpowHER" set enormous across its top edge, and the welcome,
the Join button and the next events on the photo itself. It was chosen on 2026-12-17
from four looks on the canvas above (Full Room, Poster Wall and Circles were turned
down). It replaces E + A · Front Cover (2026-11-24), which read as calm but quiet: cream
paper, small type and one cover photo, with the event photos unused.

## Brand and style

**Tone.** EmpowHER's own words, unchanged: "Empowering women. Building futures.", "A
safe and supportive space where women can connect, grow, and achieve their dreams
together.", "Join the growing community". Warm and plain. Never corporate jargon, never
invented marketing claims, never emoji in headings.

**The one thing to remember.** The cover. The home page's masthead is "EmpowHER"; an
event page's masthead is its date ("29 *Aug*"). One cover per page, at the top, and
only the home page and event pages have one.

**Motifs.** (1) The masthead overlapping the top edge of a photo, half on the pink strip
and half on the photo; (2) big serif date numerals with a pink Oswald label; (3) full-width
colour bands (pink, blush, ink) that change the room between sections; (4) the 2px pink
underline under text links. On event pages, time, place and what's included are drawn
as a clock showing the start time, a map pin and a ticket.

## Colors

- **Ground** `#ffffff`: the page, and most sections.
- **Primary** `#b80a66`: the filled button, labels, the italic "HER", link underlines, the
  cover's top strip and the pink band (magazine on the home page, "What to expect" on
  event pages). Primary on white 6.42:1; white on primary 6.42:1.
- **Band** `#f7e9ef`: the blush band behind EmpowHER Women. Ink on it 15.59:1, ink-muted
  6.37:1, primary 5.46:1.
- **Ink** `#1b1217` (18.33:1 on white): text, the rule that opens a list, the footer band.
  **Ink-muted** `#5f5158` (7.49:1 on white): secondary text.
- **On-ink accent** `#ff8cc6` (8.57:1 on ink): the footer wordmark's "HER" only.
- **Cover scrim**: `#1b1217` fading from 0% to 75% then 96% down the photo. White text
  sits only where the scrim is at least 75%: white on 75% ink over a white photo is
  8.21:1 (60% would be 4.79:1, too close for body text). The masthead is the exception:
  at 100px and more it is large text (3:1 minimum), so it sits on a lighter band of 60%
  ink (4.79:1 over a white photo) held to the bottom of its overlap with the photo, then
  fading out.
- **Line** `#d9cfd3` between rows. Contrast is computed, not eyeballed: a new text
  colour gets its WCAG ratio against every surface it sits on before it enters this list.

Inside a pink or ink band, text is white and the one button is white with primary text.
No gradients except the cover scrim and the large portrait's caption scrim. Dark mode
stays refused.

## Typography

- **Fraunces** (variable, SIL OFL): the masthead, headings, names, dates, prices, quotes.
  400 for display sizes, 600 for titles; italic for "HER" and quotes. Never uppercase.
- **Source Sans 3** (variable, SIL OFL): running text at 18px, ledes at 20px, 600 for
  link text.
- **Oswald 500** (SIL OFL): labels, buttons and the main navigation, uppercase, 0.05em
  tracking. Never for sentences.
- Self-hosted through `@fontsource-variable/fraunces`, `@fontsource-variable/source-sans-3`
  and `@fontsource/oswald`, fallbacks Georgia, "Helvetica Neue", "Arial Narrow".
- Headings get `text-wrap: balance`; running text stays near 65 characters wide.

## Layout and spacing

Content is one column up to 1240px with a 40px side gutter (20px on phones). Sections are
88px blocks (48px on phones). Bands and covers run the full width of the window.

- **Header**: wordmark left, navigation in Oswald right, one small filled "Join". Phones
  get the wordmark, "Join" and a menu.
- **Cover** (home and events): 880px high on desktop. A 225px primary strip on top; the
  photo fills the rest, full width, `object-fit: cover`. The masthead is centred and
  overlaps the strip's bottom edge. The scrim darkens the photo's lower part, where the
  h1, the lede, the one filled button and (home only) three next-event lines sit, the
  lines to the right from 801px. On phones the photo is 350px high from 66px, the strip
  above it 100px of primary, and the text continues below on ink.
- **Event cover**: the date is the masthead ("29" upright, "Aug" italic). Below it: a
  white "Events" crumb link, the event name at 72px, the summary, and "Register" at the
  right. An event without a date shows "Date TBC" as its masthead.
- **Event facts**: a row of three under the cover (stacked on phones), each a 68px line
  drawing in primary with a Fraunces title and a small muted line: a clock whose hands
  show the start time, a map pin with the venue and address, and a ticket with the
  booking state (open, sold out, closed, cancelled, ended). Events have no price field,
  so price and inclusions stay in the event's own text. The cover carries "Register"
  only when booking is open; the ticket is the one place the state is written.
- **Date rows** (home "What's on", "More to come", the events list): an ink rule opens the
  list, 1px lines between rows; each row is a 58px date numeral with a pink month · day
  label, a 26px title with a small muted line (time and place, then the event's
  summary), and a "Register" or arrow link.
- **EmpowHER Women** on the blush band: one large portrait spanning two rows with its
  name on a scrim, and four smaller ones with name and role below. Phones: the large one
  full width, then two by two.
- **Magazine** on the pink band: words left, three issue covers right, the middle one
  raised 26px. One white button.
- **Membership**: three columns, each opened by a 3px ink rule; the plan name as a pink
  label, the price at 84px, benefits as ruled rows.
- **Photo strip**: three event photos edge to edge, 420px high (190px, two up then one,
  on phones).
- **Buttons**: one filled primary per screen (Oswald, 15px by 26px padding, square).
  Every other action is an underlined link.
- **Inputs**: no box; a 2px ink underline.
- **Footer**: the ink band, wordmark with a pink "HER", the organisation links, the
  copyright line.
- **Focus**: 3px solid outline in the current text colour, 3px offset, so it shows on
  white, pink and ink.

## Screens

| Screen | Notes |
| --- | --- |
| `/` | Cover (home photo, "EmpowHER" masthead, Join now, next three events; the monthly Coffee Meetup line when nothing is coming up), What's on (photo + next five date rows), EmpowHER Women band, magazine band, membership, photo strip, sponsors, quote + newsletter. |
| `/events/[slug]` | Event cover with the date, facts row, the event's own text with one photo, "What to expect" pink band with three photos, "More to come" date rows. An event whose only picture is a poster shows the poster whole beside its text. |
| `/events` | Page heading, then date rows. |
| `/membership` | The three plans as ruled columns; each "Join" links to the Wix plan checkout. |
| `/women`, `/women/[slug]` | Portrait grid in the women section's style; a profile is a large portrait plus her details. |
| `/volunteer` | Intro, then the volunteer application in one column on a blush panel opened by the ink rule (white input boxes; the Contact form uses the same panel), with numbered sections and a single filled Submit button. |
| `/keynote-speaker` | Intro, then the keynote speaker application in one column on the same blush panel, with numbered sections, optional image uploads and a single filled Submit button. |
| Other pages | The same heading sizes, 18px text, section spacing and bands; no cover. |

## Assets

- `src/assets/`: EmpowHER's own photos, from the current site and its galleries. Covers and
  strips use the largest original available, since they run full width.
- Each gallery's hand-picked cover and "What to expect" photos live in
  `src/data/gallery-picks.ts`, matched by Wix address; the larger cover files are in
  `src/assets/covers/`. Neither is touched by the Wix importer, so re-importing a gallery
  keeps the picks.
- The logo is only available as a CMYK JPEG in a circle; until a clean SVG exists the
  wordmark is set in type.

## Do not

- A card per list item. Lists are rows with dividers.
- A second filled button on a screen, or a second cover on a page.
- White text on a photo where the scrim is under 75%.
- A literal colour, size or spacing value in page code; use the theme tokens.
- Rounded corners or blurred shadows.
- A second serif, or Oswald for anything longer than a label.
- A poster (an image with words on it) as a full-width cover; it is shown whole.
- Stock photos: only EmpowHER's own photos of real members and events.
