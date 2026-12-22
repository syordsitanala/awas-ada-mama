/** Filling the whole screen. A browser's own bars can leave a phone on its side with half its height. */
export interface Fullscreen {
  /** For when a night starts or goes on: fills a touch screen, unless the player turned that off. */
  fill(): Promise<void>;
  /** The player's own choice. */
  toggle(): void;
  /** Also hears about the phone's back button and Esc, which both leave full screen. */
  onChange(listener: (full: boolean) => void): void;
}

/** TypeScript leaves lock() out, because only Android has it. */
type LockableOrientation = ScreenOrientation & { lock?(orientation: 'landscape'): Promise<void> };

/** In milliseconds. The night starts after this, also when the browser never answers. */
const LONGEST_WAIT = 1200;

/** Null where a page cannot do this, such as on an iPhone. */
export function createFullscreen(): Fullscreen | null {
  if (!document.fullscreenEnabled) return null;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  let automatic = touch;

  async function enter(): Promise<void> {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await (screen.orientation as LockableOrientation).lock?.('landscape');
    } catch {
      // Refused, or a computer, which has nothing to turn. The game plays in any window.
    }
  }

  return {
    async fill() {
      if (!automatic || document.fullscreenElement) return;
      await Promise.race([enter(), new Promise((resolve) => setTimeout(resolve, LONGEST_WAIT))]);
    },
    toggle() {
      const full = !document.fullscreenElement;
      automatic = touch && full;
      void (full ? enter() : document.exitFullscreen());
    },
    onChange(listener) {
      document.addEventListener('fullscreenchange', () => listener(document.fullscreenElement !== null));
    },
  };
}
