export interface AdMobConfig {
  enabled: boolean;
  testMode: boolean;
  /**
   * Google AdMob / AdSense Publisher ID (for Web / H5 Games Ads)
   * Replace with your real ID, e.g. "ca-pub-XXXXXXXXXXXXXXXX"
   */
  publisherId: string;
  /**
   * Left Sidebar Vertical Skyscraper Ad Unit Slot ID (160x600 / 300x600)
   */
  leftAdUnitId: string;
  /**
   * Right Sidebar Vertical Skyscraper Ad Unit Slot ID (160x600 / 300x600)
   */
  rightAdUnitId: string;
  /**
   * Optional Cordova / Capacitor / React Native WebView AdMob Bridge IDs
   * (Used automatically if the web game is wrapped in an Android/iOS APK)
   */
  nativeAndroidBannerLeftId: string;
  nativeAndroidBannerRightId: string;
}

export const DEFAULT_ADMOB_CONFIG: AdMobConfig = {
  // Off until a real AdSense ID is set: test mode shows made-up ads, which must not be on a live page.
  enabled: false,
  testMode: true,
  publisherId: 'ca-pub-3940256099942544', // Official Google Test Publisher ID
  leftAdUnitId: '6300978111',             // Official Google Test Banner Slot
  rightAdUnitId: '6300978112',            // Official Google Test Banner Slot
  nativeAndroidBannerLeftId: 'ca-app-pub-3940256099942544/6300978111',
  nativeAndroidBannerRightId: 'ca-app-pub-3940256099942544/6300978111',
};

/**
 * Rewarded videos (Super Freeze and cannons) use Google's H5 Games Ads.
 * They need an approved AdSense account with H5 Games Ads access.
 * While adsenseClient is empty, players get a short wait instead of a video.
 */
export const REWARDED_VIDEO_CONFIG = {
  adsenseClient: '', // e.g. 'ca-pub-1234567890123456'
  testAds: true, // set to false on the live site, after testing
};
