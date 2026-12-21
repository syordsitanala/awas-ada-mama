import { createAndroidPlatform } from './android';
import { createWebPlatform } from './web';

/** Decided while building, so the website never ships app code and the app never ships website code. */
export const platform = import.meta.env.MODE === 'android' ? createAndroidPlatform() : createWebPlatform();
