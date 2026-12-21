import type { CapacitorConfig } from '@capacitor/cli';
import brand from './brand.json';

const config: CapacitorConfig = {
  appId: brand.appId,
  appName: brand.name,
  // Built on its own, so the landing page and the APK file never end up inside the APK.
  webDir: 'dist-android',
  server: { androidScheme: 'https' },
  android: { backgroundColor: '#2a1a33' },
};

export default config;
