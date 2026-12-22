/** Filling the whole screen. A browser's own bars can leave a phone on its side with half its height. */
export interface Fullscreen {
  /** Fills a touch screen, unless the player turned that off. Browsers allow this only right after a tap. */
  fill(options: { readonly landscape: boolean }): Promise<void>;
  /** Lets the picture turn with the phone again. */
  release(): void;
  /** The player's own choice. */
  toggle(): void;
  /** Also hears about the phone's back button and Esc, which both leave full screen. */
  onChange(listener: (full: boolean) => void): void;
}

/** TypeScript leaves lock() out, because only Android has it. */
type LockableOrientation = ScreenOrientation & { lock?(orientation: 'landscape'): Promise<void> };

/** In milliseconds. The night starts after this, also when the browser never answers. */
const LONGEST_WAIT = 1200;

export const isTouchScreen = (): boolean => window.matchMedia('(pointer: coarse)').matches;

/** The page that fills the screen: this one, or the landing page when that shows the game in a frame. */
function outerPage(): Window {
  try {
    // Throws when the frame is on somebody else's website.
    if (window.top?.document) return window.top;
  } catch {
    // Then this page is all we have.
  }
  return window;
}

/** Null where a page cannot do this, such as on an iPhone. */
export function createFullscreen(): Fullscreen | null {
  const outer = outerPage();
  const page = outer.document;
  const orientation: LockableOrientation = outer.screen.orientation;
  if (!page.fullscreenEnabled) return null;

  let automatic = isTouchScreen();
  let turned = false;
  let entering: Promise<void> | null = null;
  const isFull = () => page.fullscreenElement !== null;

  async function request(landscape: boolean): Promise<void> {
    try {
      if (!isFull()) await page.documentElement.requestFullscreen({ navigationUI: 'hide' });
      if (!landscape || turned) return;
      await orientation.lock?.('landscape');
      turned = true;
    } catch {
      // Refused, or a computer, which has nothing to turn. The game plays in any window.
    }
  }

  /** One request at a time: a tap on a button also counts as a tap on the page. */
  function enter(landscape: boolean): Promise<void> {
    const giveUp = () => new Promise<void>((resolve) => setTimeout(resolve, LONGEST_WAIT));
    entering ??= Promise.race([request(landscape), giveUp()]).finally(() => {
      entering = null;
    });
    return entering;
  }

  const listeners = [
    (full: boolean) => {
      // Leaving full screen also ends the lock.
      if (!full) turned = false;
    },
  ];
  document.addEventListener('fullscreenchange', () => listeners.forEach((listener) => listener(isFull())));

  return {
    async fill({ landscape }) {
      if (automatic) await enter(landscape);
    },
    release() {
      turned = false;
      orientation.unlock();
    },
    toggle() {
      const full = !isFull();
      automatic = isTouchScreen() && full;
      void (full ? enter(true) : page.exitFullscreen());
    },
    onChange(listener) {
      listeners.push(listener);
    },
  };
}
