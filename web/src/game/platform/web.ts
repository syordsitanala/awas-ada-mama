import { noAds } from './ads';
import { createFullscreen } from './fullscreen';
import { createHaptics, type Buzz } from './haptics';
import type { Platform } from './platform';

const MILLISECONDS: Record<Buzz, number> = { light: 12, medium: 28, heavy: 90 };

export function createWebPlatform(): Platform {
  return {
    hasLandingPage: true,
    fullscreen: createFullscreen(),
    // Safari has no vibrate().
    haptics: createHaptics((buzz) => 'vibrate' in navigator && navigator.vibrate(MILLISECONDS[buzz])),
    ads: noAds,
    // The browser's own back button already does the right thing.
    onBackButton() {},
  };
}
