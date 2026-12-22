# Add a theme

A theme is a folder of drawing code. Every frame it gets a read-only view of the game and paints it. Rules, input,
sound, menus and texts are shared, so a new theme changes nothing in `core/`, `engine/`, `render/` or `ui/`.

The example here has the id `wayang` and is shown to players as "Wayang". All paths are inside `web/`.

## 1. Make the folder

Copy `src/game/themes/chibi` to `src/game/themes/wayang`, rename `createChibi` and `ChibiPen`, and set `id` and
`displayName` in `index.ts`. You then have a theme that runs, and can replace it piece by piece.

| File           | Job                                                                            |
| -------------- | ------------------------------------------------------------------------------ |
| `index.ts`     | `createWayang`: puts the layers together. The only file with state of its own  |
| `palette.ts`   | Colours, the two typefaces and `FONTS`                                         |
| `pen.ts`       | A class that extends `Pen` from `render/pen.ts` with the strokes of this style |
| `channels.ts`  | The channel list                                                               |
| `room.ts`      | The background, painted once                                                   |
| `door.ts`      | Door, foot shadows and Mama in the doorway                                     |
| `props.ts`     | TV set, table and other things that move or cover the kid                      |
| `characters/`  | The kid, Mama and Kapten Kucing                                                |
| `tv/`          | One scene per channel                                                          |
| `hud.ts`       | Meters, clock, hearts, toast and speech bubble                                 |
| `keyvisual.ts` | The pictures behind the menu and both result cards                             |
| `theme.css`    | Fonts and the look of the HTML cards                                           |

The other three themes have the same layout and more to copy from:

- `themes/ghibli` (shown as "Pasar Malam"): painted backgrounds, and one wind that moves everything.
- `themes/mungil`: a pencil line that trembles (`pen.ts`), watercolour (`wash.ts`), and moods written as data
  (`characters/kidPoses.ts`).
- `themes/oren`: puppets put together from parts that are painted once (`parts.ts`, `characters/cat.ts`). Fur, hair
  and cloth are too slow to draw per frame, so the cast is painted large and then copied to smaller sizes.

In all three, characters ease from pose to pose with `PoseRig` from `render/pose.ts`.

## 2. Keep the contract

`src/game/render/theme.ts` defines it. `index.ts` exports a function of type `CreateTheme`:

```ts
export const createWayang: CreateTheme = ({ surface, calm }) => ({
  id: 'wayang',
  displayName: 'Wayang',
  channels: CHANNELS,
  fonts: FONTS, // CSS shorthands such as "700 20px 'Zen Maru Gothic'"
  prepare() {}, // paint the sprites
  drawGame(view, t) {},
  drawScreen(screen, t) {}, // 'title', 'clear' or 'over'
  dispose() {}, // drop the sprites
});
```

- The stage is always 960 x 540 units. `surface.ctx` is already scaled to real pixels.
- `prepare()` runs before the first frame, and again when the size or pixel density changes. Paint everything that stands
  still here, with `paintSprite(width, height, surface.scale, paint)`. Read `surface.scale` inside `prepare()`: it changes.
- Never paint a detailed background per frame. The goal is 60 fps on a mid-range Android phone. On a desktop CPU slowed
  down four times in Chrome's dev tools, `drawGame` takes 2 to 3 ms in Chibi, Mungil and Oren, and 4 to 5 ms in Pasar
  Malam: stay near that.
  Avoid `ctx.filter` and `shadowBlur`.
- `t` is a clock in seconds that never stops, not even while the game is paused. Two calls can lie far apart, so treat a
  big jump as a fresh start.
- Use `createRng` from `engine/rng.ts` for random strokes in sprites. Otherwise the room changes when the window does.
- `calm` means that the player asked for less motion: no shaking, no big moving backgrounds, softer flashes.
- Create nothing that draws outside `prepare()` and the draw calls. The tests create themes without a real canvas.

## 3. Show what the player needs

The view has `state` (see `core/state.ts`), `lineup` (tonight's five channels) and `effects`. Every cue below has to read
as clearly as in Chibi, also on a phone.

| Cue                                    | Where it comes from                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| What is on                             | `currentChannel(view)`, `state.channel`, `effects.channelFlash` (TV noise, 1 to 0)   |
| Mama is coming: shadows under the door | `doorPose(view).shadow`                                                              |
| Footsteps can be heard                 | `doorPose(view).audible`                                                             |
| The door, and Mama                     | `doorPose(view).open` and `.furious`                                                 |
| What Mama says                         | `effects.bubble`                                                                     |
| Caught                                 | `effects.flash`, `effects.shake`                                                     |
| Homework and fun meters                | `state.homework`, `state.fun`, from 0 to 100                                         |
| Multiplier, Adegan Seru countdown      | `comboView(view)`, `state.hotScene.on`. `isHotNow(view)`: it is on and being watched |
| Clock                                  | `clock(view)`                                                                        |
| Hearts, score, night                   | `state.hearts`, `state.score + state.nightScore`, `state.night`                      |
| Short messages                         | `effects.toast`, with its `kind`                                                     |

**Style never delays or leaks play.** Channel and door change on the same frame as the state. On a silent visit `audible`
is false, and then the foot shadows are the only sign allowed: no worried kid, no sound words, no swinging lamp.

Leave the top right corner free (x above 890, y below 64) for the sound button. On the title picture the home button
sits left of it, so start at x 835 there.

Texts come from `src/game/content/`. Do not write any inside a theme.

## 4. Choose the channels

```ts
export const CHANNELS: readonly ThemeChannel[] = [
  { id: 'rumus', ...SHOWS.rumus, tint: '#5fae86' }, // role 'study'
  { id: 'kucing', ...SHOWS.kucing, tint: '#57b8f5' }, // role 'fun'
  // at least three with role 'filler'
];
```

Exactly one `study`, exactly one `fun`, at least three `filler`. Each night uses both and three random fillers. `tint` is
the light that the show throws into the room. A brand new show goes into `content/shows.ts` first, with its name and
what Mama says about it, and into `SHOW_BLURBS` in `src/landing/copy/live.ts`. The landing page gallery draws the
channels of Chibi, so Chibi needs a scene for it too, or the show stays in your theme only.

## 5. Dress the menus

`theme.css` imports the fonts and sets these variables under `[data-theme='wayang']`. All of them are needed.

| Variables                                                        | For                                                      |
| ---------------------------------------------------------------- | -------------------------------------------------------- |
| `--page`                                                         | Page around the picture                                  |
| `--ink`, `--muted`, `--accent`                                   | Text, quiet text, emphasis                               |
| `--focus`                                                        | Keyboard focus ring                                      |
| `--dim`                                                          | Layer over the picture while paused                      |
| `--body-font`, `--body-weight`, `--bold-weight`                  | Running text                                             |
| `--display-font`, `--display-weight`                             | Headings                                                 |
| `--stage-radius`, `--stage-shadow`                               | Frame of the picture                                     |
| `--card`, `--card-border`, `--card-radius`, `--card-shadow`      | Cards                                                    |
| `--key`, `--key-border`                                          | Key hints and theme choices                              |
| `--star`, `--star-off`                                           | Stars on the result card                                 |
| `--button`, `--button-ink`, `--button-border`, `--button-shadow` | Main button                                              |
| `--ghost`                                                        | Second button                                            |
| `--icon-border`, `--icon-shadow`                                 | Sound and home buttons                                   |
| `--title-place`, `--title-padding`, `--title-card`               | Where the menu card sits on the title picture, and width |
| `--pad`, `--pad-border`, `--pad-key`, `--pad-ink`, `--pad-on`    | Channel buttons on touch screens                         |

Fonts come from npm (`npm install @fontsource/<name>`), never from a CDN. Import only the latin files of the weights you
use. Check that the licence allows it. Google Fonts are fine.

Draw the title picture so that the logo and the menu card do not cover each other or a face. On a phone held sideways
the card takes up the lower 60% of the height. Make it wide enough for the names of all themes on one line, or it grows
taller.

## 6. Register it

In `src/game/themes/registry.ts`:

```ts
{ id: 'wayang', displayName: 'Wayang', load: async () => (await import('./wayang')).createWayang },
```

`load` must be a dynamic import, so players only download the theme when they pick it. The menu now offers it.

## 7. Add it to the landing page

1. `THEME_BLURBS` in `src/landing/copy/live.ts`: one or two sentences, by theme id.
2. A picture for before the live preview starts: add a `screenshot(...)` line and the fonts to `tools/art.ts`, then run
   `npm run art`.
3. `src/landing/sections/themes.css`: `--wall-5`, and `.theme-5` with that picture and a frame. On wide screens the cards
   stand two by two, so a fifth one needs a row of its own.
4. `themes` in `src/landing/copy/page.ts`: the heading and the remote say "Empat tema" and "Four themes".

## 8. Check it

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. The tests load every theme in the registry and check
its id, name and channels. Then play a night and look at each of these, on a desktop and on a phone:

- title, night cleared and game over, with their cards
- all channels, on the TV and on the kid's face
- foot shadows, the door opening, Mama in a good mood, and Mama furious
- a silent visit (from night 4): nothing but the shadows
- Adegan Seru, watched and missed
- every toast, x6, 100% on both meters, one heart left, five digits of score
