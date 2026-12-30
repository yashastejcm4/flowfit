# Flowfit design guideline

One look across every screen, in dark and light. The rules live in `src/css/30-system.css`; if something new doesn't fit, change the rule there first.

## The four rules
1. **Light comes from the top, always.** Every surface is brighter at its top edge. Nothing glows from below. The light (`--g-sky`) is fixed to the screen and cards scroll through it.
2. **Three depths only.** A *well* is pressed in (inputs, tracks behind a choice). *Glass* sits on the page (cards, bars). *Raised* glass is what you press or have picked.
3. **The accent means "do this" or "this is done".** Main button, today, a finished set, progress. Everything else is neutral. Lime `#DCF25B` is the default; people can pick another in Settings and everything follows it.
4. **Quiet.** Things inside a card get a flat tint and no edge, so frames never stack up.

## Tokens
| Token | Use |
|---|---|
| `--g-glass` / `--g-glass-e` | Cards and lists: fill and edge |
| `--g-tint` | A box inside a card |
| `--g-well` / `--g-well-e` | Inputs, steppers, the track behind tabs and switches |
| `--g-up` / `--g-up-e` | Secondary and round buttons |
| `--g-lit` / `--g-lit-e` | The picked tab, chip or switch |
| `--g-bar`, `--g-float` | Nav bar, workout bar, messages |

## Type
Sora for headings, big numbers and main buttons. Inter for everything you read, regular or semi-bold only.
Sizes: 12, 13, 14, 16, 18, 20, 22, 28. Big numbers 40 and up.

## Sizes
Main button 54, secondary 44 to 48, small 40. Round buttons 44. Cards 24 radius, inner boxes 14, buttons fully round.

## Motion
Subtle and calm: 0.2 to 0.35 s, no bounce, no staggered entrances. The streak screen is the one big moment.

## Home pictures
`www/img/hero/<name>.webp` for dark, `<name>-light.webp` for light. Add the name to `HERO`, `HERO_M` (muscles) and, when it has a light version, `HERO_L` in `src/js/10a-home-poster.js`. Without a light version, light mode shows the dark picture in a framed card.

## Body, line icons and motion

- **Body** (`src/js/14-body.js`, `src/css/31-muscles.css`): one drawn figure, front and back, in `www/img/body`. A muscle lights up in the accent colour through its mask, so lines and shading stay. Front/Back and a swipe turn it; picking from the list only cross-fades.
- **Icons** (`26c-icon-set.js`, `48-icons.css`): every icon is drawn for Flowfit, never from an icon library. Chunky soft shapes, a see-through part tucked behind a solid one, a clear gap between them. Small marks (plus, minus, arrows, close, tick) are 2.6 thick. Minus is always on the left, plus on the right. Each icon acts out what it is, once.
- **Motion** (`29d-motion.js`, `40-motion.css`): one curve, no bounce. Only the thing under the finger reacts; the box around it stays still.
- **Alignment** (`33-align.css`): every line in a card starts at the same left edge. The page glow covers the whole page and the clock sits on a cover of the same glow (`html.native::before`).
- **Video player**: our buttons sit above and below the YouTube player, never on top of it.
- **Icon motion** (`29e-icon-motion.js`): each menu and button icon moves once, in its own way, when tapped or first shown. Pages slide without fading. Numbers count up to the exact saved value.
- **Workout time** (`sessMins`): a rest longer than 6 minutes counts as 6, so long breaks don't inflate the time.
- **Sharing** (`trackOn`): off until the user turns it on.
- **First-run setup** (`27-setup.js`, `35-setup.css`, `img/setup`): four screens (name and email, goal, days, Free or Plus) over one figure that lights up with every answer. Always dark. The ending is `ready.mp4` (3 s, first frame = `3.webp`); the words on top are live text. `index.html#setup` shows it in a browser without saving anything.

## The 27 Dec 2026 look

- `60-improved.css` sits on top of the older layers: flat background with no glow, glass cards and buttons, one type scale, no box in a box, bottom bar without names. Use `var(--fg)`, `var(--bg)` and `var(--accent)` there, never a fixed colour, so light mode and other accents keep working.
- **Streak** has its own colours, not the accent: yellow from 1, red from 7, pink from 21, blue from 50, green from 100 (`FLAMES` in `29b-streak.js`).
- A drop set is extra work: it never counts as a set or teaches the weight step. Correcting a finished set never changes the sets after it.

## Settings, Developer and medals (31 Dec 2026)

- **Settings** (`29p-settings.js`, `69-settings.css`): a grouped list on Profile. Every row opens a full page (`SETP`, `setGo`, `setBack`), above the tabs and below the sheets. Build rows with the `st…` helpers.
- **Developer** (`29q-dev.js`): a page only in Flowfit Dev. `DT` holds switches that go off on restart. Tests that need other data go through `dtRun`: `TRIAL` is on, nothing is saved or sent, and End restores the copy. Anything new that saves, sends or schedules must check `TRIAL`, also inside timers.
- **Medals in the calendars** (`29o-cal-medals.js`): streak, showing-up and secret medals only. Only the inside of the date circle turns.
- **Text that moves** never moves by layout. Lay the page out once, then glide with transforms (`pfGlide`).
