import type { Ads } from './ads';
import type { Fullscreen } from './fullscreen';
import type { Haptics } from './haptics';

/** What differs between the website and the Android app. */
export interface Platform {
  /** The app has no landing page to go back to. */
  readonly hasLandingPage: boolean;
  /** Null where there is nothing to choose: the app is always full screen, and some browsers never are. */
  readonly fullscreen: Fullscreen | null;
  readonly haptics: Haptics;
  readonly ads: Ads;
  /** Runs `goBack` for the phone's back button. When it returns false there is nowhere left to go, and the app closes. */
  onBackButton(goBack: () => boolean): void;
}
