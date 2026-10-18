import React, { useEffect, useState } from 'react';
import { ExternalLink, Info, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { AdMobConfig } from '../config/adConfig';

interface AdSidebarProps {
  side: 'LEFT' | 'RIGHT';
  config: AdMobConfig;
  onBonusCrystalAdClick?: () => void;
}

interface MockCampaign {
  brand: string;
  title: string;
  subtitle: string;
  cta: string;
  badge: string;
  accent: string;
  bgGrad: string;
  rating: string;
}

const SAMPLE_ADMOB_CAMPAIGNS: MockCampaign[] = [
  {
    brand: 'Google Play Pass',
    title: 'Play 1,000+ Premium Games',
    subtitle: 'Zero interrupts. Family sharing included.',
    cta: 'Install Now',
    badge: '4.9 ★ FREE',
    accent: '#38bdf8',
    bgGrad: 'from-sky-950 via-slate-900 to-indigo-950',
    rating: 'Everyone · Family Friendly',
  },
  {
    brand: 'Jurassic Park Builder 3D',
    title: 'Hatch & Train Giant T-Rex!',
    subtitle: 'Build your own prehistoric dinosaur park today.',
    cta: 'Play Free',
    badge: 'EDITOR CHOICE',
    accent: '#4ade80',
    bgGrad: 'from-emerald-950 via-slate-900 to-teal-950',
    rating: '4.8 ★ · 10M+ Downloads',
  },
  {
    brand: 'Dragon Sky Legends',
    title: 'Soar Across 7 Kingdoms',
    subtitle: 'Collect ancient fire & ice dragons in 3D.',
    cta: 'Download',
    badge: 'NEW SEASON',
    accent: '#f472b6',
    bgGrad: 'from-purple-950 via-slate-900 to-rose-950',
    rating: '4.7 ★ · Arcade Action',
  },
  {
    brand: 'Super Racing Kart Turbo',
    title: 'Multiplayer Drift Arena',
    subtitle: 'Unlock 45 turbo karts and custom tracks.',
    cta: 'Race Now',
    badge: 'TOP ARCADE',
    accent: '#facc15',
    bgGrad: 'from-amber-950 via-slate-900 to-orange-950',
    rating: '4.8 ★ · Kids & Family',
  },
];

export const AdSidebar: React.FC<AdSidebarProps> = ({
  side,
  config,
  onBonusCrystalAdClick,
}) => {
  const [adIndex, setAdIndex] = useState<number>(side === 'LEFT' ? 0 : 1);
  const [showSlotDetails, setShowSlotDetails] = useState<boolean>(false);

  // Rotate test ad creatives every 25 seconds like AdMob adaptive banner refresh
  useEffect(() => {
    const timer = window.setInterval(() => {
      setAdIndex((prev) => (prev + 2) % SAMPLE_ADMOB_CAMPAIGNS.length);
    }, 25000);
    return () => clearInterval(timer);
  }, []);

  // Push real Google AdSense / H5 AdMob tag if testMode is disabled
  useEffect(() => {
    if (!config.enabled || config.testMode) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore adblocker or script load errors gracefully
    }
  }, [config.enabled, config.testMode, adIndex]);

  if (!config.enabled) return null;

  const campaign = SAMPLE_ADMOB_CAMPAIGNS[adIndex % SAMPLE_ADMOB_CAMPAIGNS.length];
  const slotId = side === 'LEFT' ? config.leftAdUnitId : config.rightAdUnitId;
  const nativeUnitId =
    side === 'LEFT'
      ? config.nativeAndroidBannerLeftId
      : config.nativeAndroidBannerRightId;

  return (
    <aside
      aria-label={`${side === 'LEFT' ? 'Left' : 'Right'} AdMob Sidebar`}
      className="hidden lg:flex flex-col justify-between items-center w-[190px] xl:w-[230px] shrink-0 h-screen bg-slate-950 border-x border-white/10 p-3 select-none z-30"
    >
      {/* Top AdMob Header Label */}
      <div className="w-full flex items-center justify-between text-[11px] text-slate-400 font-medium pb-2 border-b border-white/10">
        <span className="flex items-center gap-1 font-mono-num">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          AdMob · {side}
        </span>
        <button
          type="button"
          onClick={() => setShowSlotDetails((s) => !s)}
          title="View AdMob Slot Configuration"
          className="text-slate-400 hover:text-white cursor-pointer p-0.5"
        >
          <Info className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Skyscraper Ad Container (160x600 / Responsive Vertical Banner) */}
      <div className="w-full flex-1 my-3 flex flex-col">
        {!config.testMode ? (
          /* Real Production Google AdMob / H5 Games AdSense Slot */
          <div className="w-full h-full rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center overflow-hidden">
            <ins
              className="adsbygoogle"
              style={{ display: 'block', width: '100%', height: '100%' }}
              data-ad-client={config.publisherId}
              data-ad-slot={slotId}
              data-ad-format="vertical"
              data-full-width-responsive="false"
            />
          </div>
        ) : (
          /* Interactive AdMob Test Mode Skyscraper Banner */
          <div
            className={`w-full h-full rounded-2xl bg-gradient-to-b ${campaign.bgGrad} border border-white/15 p-4 flex flex-col justify-between relative overflow-hidden shadow-xl`}
          >
            {/* Google AdChoices Badge */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wider bg-slate-950/80 text-amber-300 px-2 py-0.5 rounded border border-amber-400/30">
                Ad · Test Mode
              </span>
              <button
                type="button"
                onClick={() =>
                  setAdIndex((prev) => (prev + 1) % SAMPLE_ADMOB_CAMPAIGNS.length)
                }
                title="Refresh Test Ad"
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>

            {/* Center Visual Showcase */}
            <div className="my-auto text-center space-y-3 py-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-950/70 border border-white/15 flex items-center justify-center shadow-inner">
                <Sparkles
                  className="w-8 h-8"
                  style={{ color: campaign.accent }}
                />
              </div>

              <div className="text-[11px] font-bold text-cyan-300">
                {campaign.brand}
              </div>

              <h3 className="font-display font-black text-lg text-white leading-snug">
                {campaign.title}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                {campaign.subtitle}
              </p>

              <div className="text-[11px] font-mono-num text-amber-300 font-semibold">
                {campaign.rating}
              </div>
            </div>

            {/* Bottom Call To Action &Slot Inspector */}
            <div className="space-y-2">
              {showSlotDetails ? (
                <div className="bg-slate-950/90 border border-white/15 rounded-xl p-2.5 text-[10px] font-mono-num text-left text-slate-300 space-y-1">
                  <div className="text-cyan-300 font-bold">AdMob Unit Config:</div>
                  <div className="truncate">Pub: {config.publisherId}</div>
                  <div className="truncate">Slot: {slotId}</div>
                  <div className="truncate">APK: {nativeUnitId}</div>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setShowSlotDetails((s) => !s)}
                className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                <span>{campaign.cta}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Optional Rewarded Ad Mob Button (+25 Free Crystals) */}
      {onBonusCrystalAdClick && (
        <button
          type="button"
          onClick={onBonusCrystalAdClick}
          className="w-full py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-400/40 text-amber-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>🎬 Rewarded Ad (+25 💎)</span>
        </button>
      )}
    </aside>
  );
};
