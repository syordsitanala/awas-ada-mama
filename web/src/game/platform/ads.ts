/**
 * Real ads come later and only in the app: between nights, or as "watch an ad to continue". Never during play. An
 * implementation must always resolve, also when there is no ad or no connection.
 */
export interface Ads {
  betweenNights(): Promise<void>;
}

export const noAds: Ads = { betweenNights: () => Promise.resolve() };
