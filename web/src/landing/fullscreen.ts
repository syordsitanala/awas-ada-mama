import brand from '../../brand.json';
import { createFullscreen, isTouchScreen } from '../game/platform/fullscreen';
import './fullscreen.css';

const GAME = '/play';

const linkUnder = (event: Event) => (event.target as Element).closest('a');

/**
 * On a phone everything is full screen from the first tap on. A browser ends full screen when it loads another page, so
 * the game opens in a frame on top of this one, under its own address.
 */
export function mountFullscreen(): void {
  const fullscreen = createFullscreen();
  if (!fullscreen || !isTouchScreen()) return;
  let frame: HTMLIFrameElement | null = null;

  function openGame(): void {
    const game = document.createElement('iframe');
    game.className = 'game';
    game.title = brand.name;
    game.src = GAME;
    game.addEventListener('load', () => {
      // The game's own link to this page. It is still here, so there is nothing to load.
      game.contentDocument?.addEventListener('click', (event) => {
        if (linkUnder(event)?.pathname !== '/') return;
        event.preventDefault();
        history.back();
      });
    });
    document.body.append(game);
    frame = game;
  }

  /** Shows what the address says, also after the phone's back button. */
  function follow(): void {
    const playing = location.pathname === GAME;
    document.body.classList.toggle('in-game', playing);
    if (playing && !frame) openGame();
    if (playing || !frame) return;
    frame.remove();
    frame = null;
    fullscreen?.release();
  }

  document.addEventListener('click', (event) => {
    const link = linkUnder(event);
    if (link?.pathname === GAME) {
      event.preventDefault();
      void fullscreen.fill({ landscape: true });
      history.pushState(null, '', GAME);
      follow();
    } else if (!link || link.hash) {
      void fullscreen.fill({ landscape: false });
    }
  });
  window.addEventListener('popstate', follow);
  // Only this page hears that the screen is no longer full, and the game has to pause then.
  fullscreen.onChange(() => frame?.contentDocument?.dispatchEvent(new Event('fullscreenchange')));
}
