import './ui/ui.css';
import { UI } from './content/ui';
import type { GameEvent } from './core/events';
import { createGame, createNextNight, type GameState } from './core/state';
import { step } from './core/step';
import { CHANNELS_PER_NIGHT, type PlayerAction } from './core/systems/channels';
import { createAudio } from './engine/audio';
import { fitCanvas } from './engine/canvas';
import { bindInput } from './engine/input';
import { createLoop } from './engine/loop';
import { loadBestScore, saveBestScore } from './engine/storage';
import { platform } from './platform';
import { createEffects, fadeEffects, showEvent, type Effects } from './render/effects';
import type { Theme, ThemeChannel } from './render/theme';
import { themedLineup } from './render/view';
import { DEFAULT_THEME, THEMES } from './themes/registry';
import { el } from './ui/dom';
import { createFullscreenButton, createHomeLink, createMuteButton } from './ui/iconButtons';
import { createMenu } from './ui/menu';
import { createPause } from './ui/pause';
import { createClearCard, createOverCard } from './ui/results';
import { createTouchPad } from './ui/touchPad';

/** One night in progress, or its result. There is none while the menu is open. */
interface Session {
  readonly state: GameState;
  readonly lineup: readonly ThemeChannel[];
  readonly effects: Effects;
}

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio = createAudio();
const canvas = el('canvas');
canvas.setAttribute('aria-label', UI.canvas);

let theme: Theme | null = null;
let session: Session | null = null;
let paused = false;
let best = loadBestScore();
const actions: PlayerAction[] = [];

const { surface } = fitCanvas(canvas, () => theme?.prepare());

const menu = createMenu({
  themes: THEMES,
  theme: DEFAULT_THEME,
  onPickTheme: useTheme,
  onStart: () => void startGame(),
});
const pause = createPause({ onResume: () => void resume(), onQuit: openMenu });
const clearCard = createClearCard(() => void startNextNight());
const overCard = createOverCard(() => void startGame(), openMenu);
const cards = [menu, pause, clearCard, overCard];
const { fullscreen } = platform;
const home = platform.hasLandingPage ? createHomeLink() : null;
const corner = el(
  'div',
  'corner',
  createMuteButton((muted) => audio.setMuted(muted)),
);
if (fullscreen) corner.prepend(createFullscreenButton(fullscreen));
if (home) corner.prepend(home);
const pad = createTouchPad({
  channels: CHANNELS_PER_NIGHT,
  onSelect: (channel) => act({ type: 'select', channel }),
  onPause: pauseIfPlaying,
});
pad.update(null);

const stage = el('div', 'stage', canvas, corner, ...cards.map((card) => card.element));
document.querySelector('#game')?.append(el('div', 'stage-area', stage), pad.element);

bindInput(canvas, {
  isPlaying,
  onAction: act,
  onPauseKey() {
    if (paused) setPaused(false);
    else pauseIfPlaying();
  },
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseIfPlaying();
});
fullscreen?.onChange((full) => {
  if (!full) pauseIfPlaying();
});
document.addEventListener('click', (event) => {
  const leaving = (event.target as Element).closest('a');
  if (!leaving) void fillScreen();
});
platform.onBackButton(goBack);

/** On a phone every tap fills the screen, and a night waits until it is full. */
async function fillScreen(): Promise<void> {
  await fullscreen?.fill({ landscape: true });
}

function act(action: PlayerAction): void {
  if (!isPlaying()) return;
  audio.unlock();
  actions.push(action);
}

function pauseIfPlaying(): void {
  if (isPlaying()) setPaused(true);
}

function isPlaying(): boolean {
  return session?.state.mode === 'play' && !paused;
}

/** Playing, then the pause card, then the menu. Returns false in the menu. */
function goBack(): boolean {
  if (isPlaying()) setPaused(true);
  else if (session) openMenu();
  else return false;
  return true;
}

function hideCards(): void {
  for (const card of cards) card.hide();
  if (home) home.hidden = true;
}

function openMenu(): void {
  session = null;
  paused = false;
  hideCards();
  menu.show();
  if (home) home.hidden = false;
}

async function startGame(): Promise<void> {
  hideCards();
  await fillScreen();
  if (theme) openNight(createGame(theme.channels, Math.random));
}

async function startNextNight(): Promise<void> {
  const finished = session;
  if (!finished) return;
  await fillScreen();
  await platform.ads.betweenNights();
  // The player may have left for the menu in the meantime.
  if (session === finished) openNight(createNextNight(finished.state, Math.random));
}

function openNight(state: GameState): void {
  if (!theme) return;
  const lineup = themedLineup(state, theme.channels);
  audio.unlock();
  hideCards();
  actions.length = 0;
  paused = false;
  session = { state, lineup, effects: createEffects() };
}

async function resume(): Promise<void> {
  await fillScreen();
  setPaused(false);
}

function setPaused(value: boolean): void {
  paused = value;
  if (paused) pause.show();
  else pause.hide();
}

function handle(event: GameEvent, { state, lineup, effects }: Session): void {
  audio.play(event);
  platform.haptics.play(event);
  showEvent(effects, event, lineup);
  if (event.type !== 'nightCleared' && event.type !== 'gameOver') return;

  if (state.score > best) {
    best = state.score;
    saveBestScore(best);
  }
  if (event.type === 'nightCleared') clearCard.show(state);
  else overCard.show(state, event.reason, best);
}

function frame(dt: number, time: number): void {
  if (!theme) return;
  if (session && isPlaying()) {
    const events = step(session.state, actions.splice(0), dt, Math.random);
    fadeEffects(session.effects, dt);
    for (const event of events) handle(event, session);
  }

  stage.classList.toggle('is-playing', isPlaying());
  pad.update(session && isPlaying() ? session.state.channel : null);

  const { ctx, scale } = surface;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (!session) theme.drawScreen('title', time);
  else if (session.state.mode === 'play') theme.drawGame(session, time);
  else theme.drawScreen(session.state.mode, time);
}

/** Canvas text needs its fonts ready before the sprites are painted. A slow font does not block the game. */
async function loadFonts(fonts: readonly string[]): Promise<void> {
  const timeout = new Promise((resolve) => setTimeout(resolve, 2500));
  await Promise.race([Promise.allSettled(fonts.map((font) => document.fonts.load(font))), timeout]);
}

async function useTheme(id: string): Promise<void> {
  const entry = THEMES.find((candidate) => candidate.id === id);
  if (!entry) throw new Error(`Unknown theme: ${id}`);
  const create = await entry.load();
  const next = create({ surface, calm });
  await loadFonts(next.fonts);
  next.prepare();
  theme?.dispose();
  theme = next;
  document.documentElement.dataset.theme = id;
}

async function start(): Promise<void> {
  await useTheme(DEFAULT_THEME);
  openMenu();
  createLoop(frame).start();
}

void start();
