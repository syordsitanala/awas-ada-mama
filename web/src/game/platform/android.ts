import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { noAds } from './ads';
import { createHaptics, type Buzz } from './haptics';
import type { Platform } from './platform';

const STYLES: Record<Buzz, ImpactStyle> = {
  light: ImpactStyle.Light,
  medium: ImpactStyle.Medium,
  heavy: ImpactStyle.Heavy,
};

export function createAndroidPlatform(): Platform {
  return {
    hasLandingPage: false,
    fullscreen: null,
    haptics: createHaptics((buzz) => void Haptics.impact({ style: STYLES[buzz] })),
    ads: noAds,
    onBackButton(goBack) {
      void App.addListener('backButton', () => {
        if (!goBack()) void App.exitApp();
      });
    },
  };
}
