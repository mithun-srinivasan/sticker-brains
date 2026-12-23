---
name: Sticker Brains
description: A kolam doorstep where every locked sticker is an unfinished loop.
colors:
  turmeric: "#f2b33d"
  turmeric-light: "#ffc65c"
  wet-earth: "#231812"
  earth-raised: "#2f211a"
  earth-control: "#3d2b21"
  rice-flour: "#f3ece0"
  rice-flour-dim: "#c9bba8"
  rice-flour-faint: "rgb(243 236 224 / 0.16)"
  kumkum: "#ff6f61"
  ink-teal: "#50c8c8"
  ink-coral: "#f87868"
  ink-green: "#9ccf8f"
  ink-lavender: "#b9a6e0"
typography:
  display:
    fontFamily: "'Baloo Thambi 2', 'Mukta Malar', system-ui, sans-serif"
    fontSize: "clamp(3rem, 9vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "'Baloo Thambi 2', 'Mukta Malar', system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 5vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Baloo Thambi 2', 'Mukta Malar', system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.1
  riddle:
    fontFamily: "'Baloo Thambi 2', 'Mukta Malar', system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "'Mukta Malar', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Mukta Malar', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
rounded:
  piece: "12px"
  field: "14px"
  panel: "20px"
  cell: "22px"
  sheet: "28px"
  pill: "999px"
spacing:
  pitch: "24px"
  row: "36px"
components:
  button-sun:
    backgroundColor: "{colors.turmeric}"
    textColor: "{colors.wet-earth}"
    rounded: "{rounded.pill}"
    padding: "0 1.1rem"
    height: "2.75rem"
  button-sun-hover:
    backgroundColor: "{colors.turmeric-light}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.rice-flour}"
    rounded: "{rounded.pill}"
    padding: "0 1.1rem"
    height: "2.75rem"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.rice-flour-dim}"
    rounded: "{rounded.pill}"
    padding: "0 0.8rem"
    height: "2.75rem"
  button-quiet-hover:
    backgroundColor: "{colors.earth-control}"
    textColor: "{colors.rice-flour}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.rice-flour-dim}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "2.5rem"
  chip-selected:
    backgroundColor: "{colors.rice-flour}"
    textColor: "{colors.wet-earth}"
  sticker-cell:
    backgroundColor: "{colors.earth-raised}"
    rounded: "{rounded.cell}"
  badge:
    backgroundColor: "{colors.wet-earth}"
    textColor: "{colors.rice-flour}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
  badge-kept:
    backgroundColor: "{colors.turmeric}"
    textColor: "{colors.wet-earth}"
  field:
    backgroundColor: "{colors.wet-earth}"
    textColor: "{colors.rice-flour}"
    rounded: "{rounded.field}"
    padding: "0.65rem 0.9rem"
  sheet:
    backgroundColor: "{colors.earth-raised}"
    textColor: "{colors.rice-flour}"
    rounded: "{rounded.sheet}"
    width: "520px"
  option:
    backgroundColor: "{colors.earth-control}"
    textColor: "{colors.rice-flour}"
    rounded: "{rounded.field}"
    padding: "0.5rem 0.75rem"
  game-piece:
    backgroundColor: "{colors.earth-control}"
    textColor: "{colors.rice-flour}"
    rounded: "{rounded.piece}"
---

# Design System: Sticker Brains

## Overview

**Creative North Star: "The Kolam Doorstep"**

Sticker Brains looks like a doorstep early in the morning: dark, wet earth with a grid of rice-flour dots, ready for a kolam. Everything on the page is drawn on that ground in chalk-white line. A locked sticker sits inside an open loop. Solve its riddle and the loop draws itself shut in turmeric yellow, and the sticker is yours.

The interface stays quiet so the stickers can be loud. Stickers bring their own colours, faces and jokes; the page around them uses earth, flour and one yellow. The shapes are round and friendly, the type is chunky and carries Tamil as comfortably as English, and the dark ground makes die-cut stickers pop.

It rejects the white-card meme gallery, where stickers sit in plain white boxes, and the neon gamer look, with its black backgrounds, glowing edges and arcade effects. The puzzles are playful without dressing up as a video game.

**Key Characteristics:**
- Dark umber ground with a visible 24px rice-flour dot grid
- Open chalk loop means locked; closed turmeric loop means yours
- One action colour, turmeric, across the whole site
- Chunky rounded display type that supports Tamil script
- Stickers supply the colour; the interface holds back

## Colors

Wet earth, rice flour and turmeric, with kumkum red kept for things that went wrong.

### Primary
- **Turmeric** (#f2b33d): Main buttons, kept and won states, closed loops, focus rings, text selection and the highlighted words in headlines. Text on top of it is always Wet Earth.
- **Turmeric Light** (#ffc65c): The hover state of turmeric buttons, and nothing else.

### Secondary
- **Kumkum** (#ff6f61): Wrong answers, error messages and the delete link. Always as text, never as a large fill.

### Tertiary
- **Ink Teal** (#50c8c8), **Ink Coral** (#f87868), **Ink Green** (#9ccf8f), **Ink Lavender** (#b9a6e0): The sticker ink. Used in sticker art and for the pieces inside games, where players must tell things apart.

### Neutral
- **Wet Earth** (#231812): The page ground, sunken areas such as input fields, and text on turmeric or flour.
- **Earth Raised** (#2f211a): Sticker cells, the search field and sheets.
- **Earth Control** (#3d2b21): Answer options, game pieces, hint boxes and quiet button hovers.
- **Rice Flour** (#f3ece0): Main text, open loops and selected chips.
- **Rice Flour Dim** (#c9bba8): Secondary text, quiet buttons and unselected chips.
- **Rice Flour Faint** (rgb(243 236 224 / 0.16)): Hairline outlines and dividers.

### Named Rules
**The One Yellow Rule.** Turmeric means "you can do this" or "this is yours". If something yellow is neither, change its colour.

**The Ink Stays in the Sticker Rule.** Teal, coral, green and lavender belong to sticker art and game pieces. They never colour buttons, headings, page backgrounds or navigation on the sticker wall.

**The Guest Brand Rule.** A page made for a partner community wears that community's colours and font, and keeps our layout, kolam loop and stickers. It changes shared colour names in its own stylesheet, never in the sticker wall's.

Puzzle Kadai does this for SheBuilds Tamil Nadu: cream (#f8f0e0) ground, maroon (#981020) headings, coral (#f87868) buttons, 2px dark (#14100e) outlines, hard shadows and Space Grotesk, with Mukta Malar for Tamil. Their logo is used unchanged, on cream.

## Logo

The full logo is the kolam knot with the name beside it. The files are in `public/brand/`, with the lettering saved as shapes, so no font is needed.

| Use | File |
| --- | --- |
| On a light background | `logo-on-light.svg` |
| On a dark background | `logo-on-dark.svg` |
| One-colour printing | `logo-one-colour.svg` |
| Knot only, 32px and up, where the name is already nearby | `mark-on-light.svg`, `mark-on-dark.svg`, `mark-one-colour.svg` |
| Below 32px, and app icons | `public/favicon.svg`, a simpler drawing made for small sizes |
| Profile pictures, such as a GitHub organization | `profile-picture.png` |
| Link previews | `public/link-preview.png` |

- Use the full logo the first time people meet the product: the site header, the README, posters and link previews.
- Keep clear space around it of at least a quarter of the knot's height.
- Don't recolour, stretch or tilt it, or add effects.
- The site header draws the same knot in `src/components/Kolam.tsx`. If it changes, change these files too.

## Typography

**Display Font:** Baloo Thambi 2 (with Mukta Malar, system-ui)
**Body Font:** Mukta Malar (with system-ui)

Baloo Thambi 2 is round, heavy and cheerful, like hand-painted shop lettering. Mukta Malar is plain and easy to read at small sizes. Both include Tamil script, which is why they were chosen.

### Hierarchy
- **Display** (800, clamp(3rem, 9vw, 5.75rem), 0.95): The name of a campaign. One per page.
- **Headline** (800, clamp(1.9rem, 5vw, 3.25rem), 1.02): The opening line of the sticker wall, kept to about 22 characters a line.
- **Title** (800, 1.75rem, 1.1): Sheet titles and section headings.
- **Riddle** (600, 1.3rem, 1.3): Riddle questions, with balanced line breaks.
- **Body** (400, 1rem, 1.55): Everything else. Longer text stops at 70 characters a line; a campaign introduction may rise to 1.1875rem and stops at 42.
- **Label** (700, 0.8125rem): Badges and counts. Sticker details use the same size at regular weight.

### Named Rules
**The Tamil First Rule.** Any new font must include Tamil script. If it can't set "குழி" properly, it can't be used.

## Layout

The page is a single column of content up to 1400px wide, with side padding of clamp(1rem, 4vw, 2.5rem). Stickers sit in a grid that fills itself with cells at least 156px wide (42vw on small phones), so phones show two across. Gaps follow the dot grid: one pitch (24px) between columns and one and a half (36px) between rows.

There is one breakpoint, at 720px. Below it, the search field moves to its own row, two-column sheets and campaign introductions stack, and sheets attach to the bottom of the screen at full width.

Tap targets are 2.75rem tall for buttons and 2.5rem for chips and the smallest game pieces.

## Elevation & Depth

Depth comes mostly from tone: ground, raised, control, each a step lighter than the last. Outlines are drawn inside the shape with Rice Flour Faint. Real shadows are soft, dark and always fall downwards, and they are saved for things that could be picked up: stickers, and sheets that open over the page.

### Shadow Vocabulary
- **Hairline** (`box-shadow: inset 0 0 0 1px rgb(243 236 224 / 0.16)`): The resting outline of cells, fields and tags.
- **Sticker Lift** (`filter: drop-shadow(0 6px 10px rgb(0 0 0 / 0.45))`): Follows the cut edge of a sticker in the gallery.
- **Cell Hover** (`box-shadow: inset 0 0 0 1px #c9bba8, 0 14px 28px -12px rgb(0 0 0 / 0.7)`): A sticker cell under the pointer, raised by 3px.
- **Sheet** (`box-shadow: 0 30px 80px -20px rgb(0 0 0 / 0.8), inset 0 0 0 1px rgb(243 236 224 / 0.16)`): Dialogs.

### Named Rules
**The No Glow Rule.** Shadows are dark and fall downwards. Nothing gives off coloured light.

## Shapes

Everything is rounded, and the size of the curve tells you what the thing is. Buttons, chips, badges and search are full pills. Game pieces and hints are gently curved (12px), fields and answer options slightly more (14px), riddle panels more again (20px), sticker cells generous (22px) and sheets the most (28px).

Lines have rounded ends and corners. Icons are drawn as 2px strokes on a 24px grid, never filled. The kolam loop is the signature shape: one wavering line around four dots.

Stickers are die-cut: a thick dark outline inside a white border, on a transparent background.

## Components

### Buttons
Round, sturdy and easy to hit with a thumb.
- **Shape:** Full pill (999px), 2.75rem tall, bold label, often with an icon on the left.
- **Sun (main action):** Turmeric with Wet Earth text. Hover turns Turmeric Light.
- **Line (second action):** Transparent with a 2px Rice Flour Faint outline. Hover strengthens the outline to Rice Flour Dim; switched on, both text and outline turn turmeric.
- **Quiet (everything else):** Dim text with no outline. Hover fills with Earth Control.
- **States:** Pressing shrinks the button slightly (scale 0.98). Disabled drops to 55% opacity. Focus shows a 2px turmeric ring, 3px away.

### Chips
Small pills for filtering the wall.
- **Style:** Transparent, dim text, 1.5px faint outline, 2.5rem tall.
- **State:** Selected fills with Rice Flour and dark text, so it never competes with the turmeric button.

### Sticker Cell
The heart of the site: a square patch of doorstep with one sticker on it.
- **Corner Style:** 22px.
- **Background:** Earth Raised with a hairline outline; the sticker fills 76% of it.
- **Locked:** The art is blurred, dimmed and wrapped in an open chalk loop, with a small dark badge at the bottom.
- **Kept or won:** The art is clear and the loop is closed in turmeric. Campaign stickers drop the badge so it can't cover the caption.
- **Hover:** The cell rises 3px and the sticker tilts a little.

### Kolam Loop
The signature component. Open and chalk-white means there is something to solve. On a correct answer the line draws itself shut and turns turmeric over 1.1 seconds while the sticker lifts into place. This is the one big moment of motion on the site.

### Inputs
Sunken into the ground rather than sitting on top of it.
- **Style:** Dark fill with a hairline outline. Form fields are 14px; search and riddle answers are pills.
- **Focus:** The outline becomes 2px turmeric.
- **Error:** The message appears below in bold kumkum text. A wrong riddle answer also gives the panel a short shake.

### Sheets
Dialogs for solving, viewing and posting.
- **Style:** Earth Raised, 28px corners, round close button at the top right. 520px wide, or 880px when showing a sticker beside its details.
- **On phones:** Full width, attached to the bottom, with only the top corners rounded.

### Navigation
A slim bar that stays at the top: the kolam knot and name on the left, search in the middle, actions on the right. It is mostly opaque Wet Earth with a slight blur behind it and a hairline below.

### Game Pieces
Plain Earth Control tiles with 12px corners. Picked turns Rice Flour; solved turns turmeric. Use sticker ink only when pieces need telling apart.

## Do's and Don'ts

### Do:
- **Do** keep turmeric (#f2b33d) for actions and for things people have kept or won.
- **Do** show locked and unlocked with the kolam loop: open and chalk-white, or closed and turmeric.
- **Do** keep the 24px dot grid visible on the page ground.
- **Do** let stickers be the most colourful thing on the screen.
- **Do** check that Tamil text fits and renders well wherever text can appear.
- **Do** honour reduced motion: the loop should simply appear closed.
- **Do** give every sticker a white die-cut border so it reads on any chat background.

### Don't:
- **Don't** build a white-card meme gallery. Stickers sit on dark earth, never in plain white boxes.
- **Don't** drift into the neon gamer look: no glowing edges, pure black backgrounds or arcade effects.
- **Don't** use teal, coral, green or lavender outside sticker art and game pieces, except on a partner's page where they are the partner's own colours.
- **Don't** use kumkum (#ff6f61) for anything except wrong answers, errors and deleting.
- **Don't** place badges or buttons over a sticker's caption once it has been won.
- **Don't** use emoji or text symbols as icons. Draw them as 2px rounded strokes.
