import { REWARDED_VIDEO_CONFIG } from '../config/adConfig';

/** viewed: reward earned. dismissed: closed early. unavailable: no video to show right now. */
export type RewardedVideoResult = 'viewed' | 'dismissed' | 'unavailable';

type AdsWindow = Window & { adsbygoogle?: unknown[] };

const { adsenseClient, testAds } = REWARDED_VIDEO_CONFIG;
// Long enough for the ad script to answer. Without it, a blocked script would leave the player waiting forever.
const RESPONSE_TIMEOUT_MS = 4000;

export const hasVideoProvider = Boolean(adsenseClient);

const push = (command: object) => {
  const w = window as AdsWindow;
  (w.adsbygoogle = w.adsbygoogle || []).push(command);
};

/** Loads Google's H5 Games Ads script. Does nothing until an AdSense ID is set in adConfig.ts. */
export function initRewardedVideo() {
  if (!hasVideoProvider) return;
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`;
  if (testAds) script.setAttribute('data-adbreak-test', 'on');
  (window as AdsWindow).adsbygoogle = (window as AdsWindow).adsbygoogle || [];
  // Children may play too, so personalised ads stay off.
  ((window as AdsWindow).adsbygoogle as unknown as { requestNonPersonalizedAds: number }).requestNonPersonalizedAds = 1;
  document.head.appendChild(script);
  push({ preloadAdBreaks: 'on', sound: 'on' });
}

export function showRewardedVideo(name: string): Promise<RewardedVideoResult> {
  if (!hasVideoProvider) return Promise.resolve('unavailable');

  return new Promise((resolve) => {
    let result: RewardedVideoResult = 'unavailable';
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      resolve('unavailable');
    }, RESPONSE_TIMEOUT_MS);

    push({
      type: 'reward',
      name,
      beforeReward: (showAd: () => void) => {
        if (timedOut) return;
        window.clearTimeout(timer);
        showAd();
      },
      adViewed: () => {
        result = 'viewed';
      },
      adDismissed: () => {
        result = 'dismissed';
      },
      adBreakDone: () => {
        window.clearTimeout(timer);
        resolve(result);
      },
    });
  });
}
