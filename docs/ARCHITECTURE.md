# Architecture

Everything the player sees comes from `web/`: TypeScript, Vite and Canvas 2D, without a UI framework or game engine.

```
web/
  index.html, play.html    landing page and game; vite.config.ts fills in everything between {{ and }}
  en.html                  a stand-in: vite.config.ts turns it into index.html with English words
  brand.json               name, slug, app id, service, region
  src/game/
    main.ts                composition root: the only place that wires modules together
    core/                  the rules
    content/               every Indonesian text: shows, dialogue, TV captions, UI copy
    engine/                loop, input, audio, canvas size, seeded random numbers, storage
    render/                the theme contract, and helpers that every theme uses
    themes/                chibi/, ghibli/ (shown as "Pasar Malam"), mungil/, oren/, and registry.ts
    ui/                    HTML on top of the canvas: menu, pause, results, theme picker, touch pad
    platform/              what differs between website and app: full screen, haptics, back button, ads
  src/landing/             the landing page; borrows drawing code from the themes
    copy/                  its words in Indonesian and English: page.ts for index.html, live.ts for the scripts
  tests/                   rules, recorded games, theme contract
  tools/                   `npm run art`
  android/                 Capacitor project
```

## One frame

```
input ─► actions ─► core/step(state, actions, dt, rng) ─► events ─► audio, haptics, effects, result cards
                              │
                              ▼
                    theme.drawGame({ state, lineup, effects }, t)
```

- `step()` changes the `GameState` in place and returns `GameEvent`s. It never calls sound, drawing or the page.
- `render/effects.ts` turns events into things that fade: toasts, Mama's bubble, the red flash, TV noise. They have no
  influence on the rules.
- `render/view.ts` answers questions about the state that every theme asks, such as how far the door is open.
- HTML cards are separate from the canvas. CSS variables from the current theme give them their look.

## Rules, enforced by ESLint

1. `core/` imports nothing outside `core/`, and does not touch `Math.random`, `Date` or any browser global. Randomness
   comes in as a parameter, so tests can replay a night exactly.
2. Themes only draw. They cannot import `step`, the rule systems, `ui/`, `platform/`, audio, input, loop or storage, and
   the view they get is deeply readonly.
3. `game/` never imports `landing/`. The other way round is fine.

Core knows channel roles (`study`, `fun`, `filler`), never show names.

## Balance

`core/config.ts` holds every number: `RULES` is the same every night, and `nightConfig(night)` makes nights harder.

`tests/traces.test.ts` replays games that were recorded on the original one-file prototype and compares every step.
**It fails as soon as balance or rule order changes.** If that was the plan, delete `tests/traces.test.ts` and
`tests/fixtures/`: the prototype is gone, so they cannot be recorded again. `tests/rules.test.ts` describes the rules on
its own and stays.

## Themes

The game opens in `DEFAULT_THEME`, which is part of the main bundle. Other themes load when the player picks them. See
[ADD_A_THEME.md](ADD_A_THEME.md).

The id `ghibli` is internal. Players only ever see "Pasar Malam", and the build replaces the id with `pasarmalam` in all
files and file names (`hideInternalId` in `vite.config.ts`). It stops with an error if a file name still has it.

Backgrounds are painted into sprites in `prepare()` and copied every frame. That keeps a frame of the most detailed
theme, Pasar Malam, at about 5 ms on a CPU slowed down four times. `prepare()` runs again when the size or
pixel density changes.

## Website and app

|          | Website               | App                                               |
| -------- | --------------------- | ------------------------------------------------- |
| Command  | `npm run build`       | `npm run build:android`                           |
| Output   | `dist/`               | `dist-android/`, copied into the APK by Capacitor |
| Entries  | landing page and game | the game, as `index.html`                         |
| Platform | `platform/web.ts`     | `platform/android.ts`                             |

`platform/index.ts` picks one while building, so neither carries the other's code. The app hides links to the landing
page, uses native haptics, and gives the back button to the game: playing → pause → menu → close.

The app always fills the screen. On a phone the website does so from the first tap on, which is when browsers allow it
(`platform/fullscreen.ts`). Loading another page would end it, so there the landing page opens the game in a frame on top
of itself, under the address `/play` (`landing/fullscreen.ts`). Some browsers refuse, such as those on an iPhone. Then the
links load pages as usual, and the game has to fit between the browser's bars: see the end of `ui/ui.css`.

`platform/ads.ts` is the slot for real ads. The game waits for `ads.betweenNights()` before each next night. For now it
resolves at once.

`latest.json` sits next to the APK and holds `version`, `file` and `size`. The deploy script writes it. The landing page
shows its download buttons only when that file exists, so there is never a link to a missing APK.

## Serving

`Dockerfile` copies `web/dist` into nginx on port 8080. `/play` serves `play.html` and `/en` serves `en.html`. Files in
`/assets/` have a hash in their name and are cached for a year. Everything else is checked on every visit, so a release
is live at once.
`.gcloudignore` and `.dockerignore` list what may be uploaded, instead of what may not.
