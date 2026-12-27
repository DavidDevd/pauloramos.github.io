# Design system: Studio

The site is a photo studio. The backdrop is emerald, the props are paper,
plastic and metal, and every control is an object on the set: tags with
punched holes, a lanyard badge, a brick phone, a stack of slabs.

## Colour

Tokens are RGB channel triplets in `src/styles/globals.css`, exposed to
Tailwind in `tailwind.config.ts` so opacity modifiers work. The studio props
use these named values:

| Value         | Hex       | Use                                                  |
| ------------- | --------- | ---------------------------------------------------- |
| `--green-900` | `#0b2f20` | Deepest backdrop, dark sections                      |
| `--green-800` | `#11402c` | Backdrop, focus rings on paper                       |
| `--mint`      | `#cfeee0` | Light end of the backdrop, hover on paper            |
| `--ink`       | `#0d0f0e` | Text on paper                                        |
| `BURGUNDY`    | `#6d1a30` | The tie in the portrait: one object on each 3D layer |

## Type

- **Inter Tight** (900 for the wordmark and section titles): all interface text.
- **Anton**: printed matter only, such as tickets, dossiers and the contact card.
- **Caveat Brush**: handwriting on the set. At most once per screen.
- **IBM Plex Mono**: code identifiers and the phone display.

## Structure

- The stage comes first: portrait, then one laptop screen per project.
- Each section below it has its own form (dossiers, 3D stack, large rows,
  timeline, phone). Do not turn them all into the same card grid.
- No section numbering. Numbers appear only where they mean something, such
  as the speed dial keys.

## Motion

- Scrolling is native. It selects the laptop screen; it is never intercepted.
- Depth uses the `translate` property, so it can run together with the
  `transform` animations of the stage.
- The badge is a damped pendulum: drag, throw or flip it.
- Entrances below the stage are scroll-linked and move only `transform`. Text
  never fades: an E2E test rejects any animation that lowers its opacity.
- `prefers-reduced-motion` removes decorative movement, including the idle
  motion of the 3D stack.

## Accessibility

The canvas is decorative for assistive technology: the layer buttons and the
evidence panel carry the same content and work without WebGL. The badge is a
real button. Skip link, landmarks, visible focus rings and live regions are
kept, and automated axe checks run in CI.
