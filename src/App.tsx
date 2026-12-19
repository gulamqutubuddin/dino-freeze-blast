import React, { useCallback, useEffect, useRef, useState } from 'react';
import { initRewardedVideo, showRewardedVideo } from './ads/rewardedVideo';
import { AdSidebar } from './components/AdSidebar';
import { CannonShop } from './components/CannonShop';
import { HUD } from './components/HUD';
import { LevelSelect } from './components/LevelSelect';
import { MainMenu } from './components/MainMenu';
import {
  AchievementsModal,
  ControlsGuideModal,
  HighScoresModal,
  LevelResultModal,
  PauseModal,
  SettingsModal,
} from './components/Modals';
import { ShortBreak, SuperFreezeOffer, SuperFreezeOfferReason } from './components/RewardedVideo';
import { DEFAULT_ADMOB_CONFIG } from './config/adConfig';
import { audioManager } from './game/AudioManager';
import { GameCanvas, HudSnapshot } from './game/GameCanvas';
import {
  DEFAULT_SAVE_DATA,
  LEVELS,
  loadSaveData,
  persistSaveData,
  videosForNextStep,
} from './game/GameData';
import {
  CannonId,
  GameScreen,
  LevelDefinition,
  LevelResultSummary,
  SaveData,
} from './types/game';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<GameScreen>('MAIN_MENU');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'DINO' | 'DRAGON'>('ALL');
  const [activeLevel, setActiveLevel] = useState<LevelDefinition>(LEVELS[0]);
  const [runKey, setRunKey] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [superFreezeTriggerCount, setSuperFreezeTriggerCount] = useState<number>(0);
  const [levelResult, setLevelResult] = useState<LevelResultSummary | null>(null);

  // Rewarded videos
  const [superFreezeOffer, setSuperFreezeOffer] = useState<SuperFreezeOfferReason | null>(null);
  const [isWatchingVideo, setIsWatchingVideo] = useState<boolean>(false);
  const [shortBreak, setShortBreak] = useState<{ finish: (earned: boolean) => void } | null>(null);
  const videoBusyRef = useRef<boolean>(false);
  const saveDataRef = useRef<SaveData>(saveData);
  saveDataRef.current = saveData;

  useEffect(initRewardedVideo, []);

  // Secondary menu modals
  const [showAchievements, setShowAchievements] = useState<boolean>(false);
  const [showHighScores, setShowHighScores] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(false);

  const [hud, setHud] = useState<HudSnapshot>({
    score: 0,
    wave: 1,
    totalWaves: 4,
    isBossWave: false,
    shield: 100,
    canSuperFreeze: false,
    combo: 0,
    multiplier: 1,
    accuracy: 100,
    crystalsEarnedThisRun: 0,
    activeBuffs: {
      waterStorm: 0,
      rapidFreeze: 0,
      scoreMultiplier: 0,
    },
    waveBannerText: 'WAVE 01',
  });

  // Sync SaveData to localStorage & AudioManager
  useEffect(() => {
    persistSaveData(saveData);
    audioManager.setConfig(
      saveData.settings.soundEnabled,
      saveData.settings.musicEnabled
    );
  }, [saveData]);

  // Global keyboard shortcut M to toggle mute
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        setSaveData((prev) => ({
          ...prev,
          settings: {
            ...prev.settings,
            soundEnabled: !prev.settings.soundEnabled,
            musicEnabled: !prev.settings.musicEnabled,
          },
        }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const updateSettings = (partial: Partial<SaveData['settings']>) => {
    audioManager.playClick();
    setSaveData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  };

  const handleRewardedAdBonus = () => {
    audioManager.playPowerUp();
    setSaveData((prev) => ({
      ...prev,
      crystals: prev.crystals + 25,
      stats: {
        ...prev.stats,
        totalCrystalsEarned: prev.stats.totalCrystalsEarned + 25,
      },
    }));
  };

  const launchLevel = (lvl: LevelDefinition) => {
    audioManager.playClick();
    setActiveLevel(lvl);
    setLevelResult(null);
    setIsPaused(false);
    setSuperFreezeOffer(null);
    setRunKey((k) => k + 1);
    setScreen('PLAYING');

    if (!saveData.settings.hasSeenControls) {
      setIsPaused(true);
      setShowControls(true);
      setSaveData((prev) => ({
        ...prev,
        settings: { ...prev.settings, hasSeenControls: true },
      }));
    }
  };

  const handlePlayQuick = () => {
    const highestUnlocked =
      LEVELS.find((l) => l.id === saveData.unlockedLevels) || LEVELS[0];
    launchLevel(highestUnlocked);
  };

  const handleLevelEnd = useCallback(
    (summary: LevelResultSummary) => {
      setLevelResult(summary);
      setIsPaused(true);

      const achievementBonus = summary.newAchievements.reduce(
        (acc, a) => acc + a.rewardCrystals,
        0
      );

      setSaveData((prev) => {
        const nextHigh = Math.max(prev.highScore, summary.score);
        const prevBestLvlScore = prev.levelScores[summary.levelId] || 0;
        const prevBestStars = prev.levelStars[summary.levelId] || 0;
        const nextUnlocked =
          summary.victory && summary.levelId >= prev.unlockedLevels
            ? Math.min(LEVELS.length, summary.levelId + 1)
            : prev.unlockedLevels;

        return {
          ...prev,
          highScore: nextHigh,
          levelScores: {
            ...prev.levelScores,
            [summary.levelId]: Math.max(prevBestLvlScore, summary.score),
          },
          levelStars: {
            ...prev.levelStars,
            [summary.levelId]: Math.max(prevBestStars, summary.starsEarned),
          },
          unlockedLevels: nextUnlocked,
          crystals:
            prev.crystals + summary.crystalsEarned + achievementBonus,
          claimedAchievements: [
            ...prev.claimedAchievements,
            ...summary.newAchievements.map((a) => a.id),
          ],
          stats: {
            ...prev.stats,
            dinosFrozen: prev.stats.dinosFrozen + summary.frozenCount,
            dragonsFrozen:
              prev.stats.dragonsFrozen + Math.ceil(summary.frozenCount * 0.45),
            maxComboReached: Math.max(
              prev.stats.maxComboReached,
              summary.maxCombo
            ),
            bossesDefeated:
              prev.stats.bossesDefeated + (summary.victory ? 1 : 0),
            totalCrystalsEarned:
              prev.stats.totalCrystalsEarned +
              summary.crystalsEarned +
              achievementBonus,
            totalShatters: prev.stats.totalShatters + summary.shatteredCount,
            levelsCompleted:
              prev.stats.levelsCompleted + (summary.victory ? 1 : 0),
          },
        };
      });
    },
    []
  );

  /** Resolves to true once the player has earned the reward. The game stays paused and silent meanwhile. */
  const watchVideo = async (name: string): Promise<boolean> => {
    if (videoBusyRef.current) return false;
    videoBusyRef.current = true;
    setIsWatchingVideo(true);
    audioManager.setConfig(false, false);

    const result = await showRewardedVideo(name);
    const earned =
      result === 'unavailable'
        ? await new Promise<boolean>((resolve) => setShortBreak({ finish: resolve }))
        : result === 'viewed';

    setShortBreak(null);
    const { soundEnabled, musicEnabled } = saveDataRef.current.settings;
    audioManager.setConfig(soundEnabled, musicEnabled);
    setIsWatchingVideo(false);
    videoBusyRef.current = false;
    return earned;
  };

  const handleSuperFreezeVideo = async () => {
    const earned = await watchVideo('super-freeze');
    setSuperFreezeOffer(null);
    if (earned) setSuperFreezeTriggerCount((c) => c + 1);
  };

  const handleCannonVideo = async (id: CannonId) => {
    if (!(await watchVideo('cannon'))) return;
    audioManager.playPowerUp();
    setSaveData((prev) => {
      const needed = videosForNextStep(id, prev);
      if (needed === null) return prev;
      const watched = (prev.cannonVideos[id] || 0) + 1;
      if (watched < needed) {
        return { ...prev, cannonVideos: { ...prev.cannonVideos, [id]: watched } };
      }
      const cannonVideos = { ...prev.cannonVideos, [id]: 0 };
      return prev.unlockedCannons.includes(id)
        ? {
            ...prev,
            cannonVideos,
            cannonLevels: { ...prev.cannonLevels, [id]: (prev.cannonLevels[id] || 1) + 1 },
          }
        : {
            ...prev,
            cannonVideos,
            unlockedCannons: [...prev.unlockedCannons, id],
            selectedCannon: id,
          };
    });
  };

  return (
    <div className="w-full h-screen bg-slate-950 text-white overflow-hidden select-none flex items-stretch justify-center">
      {/* LEFT ADMOB SKYSCRAPER SIDEBAR */}
      <AdSidebar
        side="LEFT"
        config={DEFAULT_ADMOB_CONFIG}
        onBonusCrystalAdClick={handleRewardedAdBonus}
      />

      {/* CENTER NARROWED ARCADE CABINET VIEWPORT */}
      <div className="relative flex-1 max-w-5xl h-screen overflow-hidden bg-slate-950 shadow-2xl border-x border-white/10">
        {screen === 'MAIN_MENU' && (
          <MainMenu
            saveData={saveData}
            onPlayQuick={handlePlayQuick}
            onOpenLevelSelect={(filter = 'ALL') => {
              audioManager.playClick();
              setLevelFilter(filter);
              setScreen('LEVEL_SELECT');
            }}
            onOpenCannonShop={() => {
              audioManager.playClick();
              setScreen('CANNON_SHOP');
            }}
            onOpenAchievements={() => {
              audioManager.playClick();
              setShowAchievements(true);
            }}
            onOpenHighScores={() => {
              audioManager.playClick();
              setShowHighScores(true);
            }}
            onOpenSettings={() => {
              audioManager.playClick();
              setShowSettings(true);
            }}
            onOpenControls={() => {
              audioManager.playClick();
              setShowControls(true);
            }}
          />
        )}

        {screen === 'LEVEL_SELECT' && (
          <LevelSelect
            saveData={saveData}
            initialFilter={levelFilter}
            onSelectLevel={launchLevel}
            onBack={() => {
              audioManager.playClick();
              setScreen('MAIN_MENU');
            }}
          />
        )}

        {screen === 'CANNON_SHOP' && (
          <CannonShop
            saveData={saveData}
            onSelectCannon={(id) => {
              audioManager.playClick();
              setSaveData((prev) => ({ ...prev, selectedCannon: id }));
            }}
            onWatchVideo={handleCannonVideo}
            onBack={() => {
              audioManager.playClick();
              setScreen('MAIN_MENU');
            }}
          />
        )}

        {screen === 'PLAYING' && (
          <>
            <GameCanvas
              key={`${activeLevel.id}-${runKey}`}
              level={activeLevel}
              saveData={saveData}
              isPaused={isPaused || superFreezeOffer !== null || isWatchingVideo}
              superFreezeTriggerCount={superFreezeTriggerCount}
              onHudUpdate={setHud}
              onPauseRequest={() => {
                if (!levelResult) setIsPaused(true);
              }}
              onSuperFreezeOffer={setSuperFreezeOffer}
              onLevelEnd={handleLevelEnd}
            />

            <HUD
              hud={hud}
              level={activeLevel}
              totalCrystals={saveData.crystals}
              onRequestSuperFreeze={() => setSuperFreezeOffer('REQUEST')}
              onPause={() => {
                audioManager.playClick();
                setIsPaused(true);
              }}
            />

            {superFreezeOffer && !isPaused && !isWatchingVideo && (
              <SuperFreezeOffer
                reason={superFreezeOffer}
                onWatch={handleSuperFreezeVideo}
                onDecline={() => setSuperFreezeOffer(null)}
              />
            )}

            {isPaused && !levelResult && !showControls && !isWatchingVideo && (
              <PauseModal
                saveData={saveData}
                onResume={() => {
                  audioManager.playClick();
                  setIsPaused(false);
                }}
                onRestart={() => launchLevel(activeLevel)}
                onMainMenu={() => {
                  audioManager.playClick();
                  audioManager.startMusic('MENU');
                  setIsPaused(false);
                  setScreen('MAIN_MENU');
                }}
                onToggleSound={() =>
                  updateSettings({
                    soundEnabled: !saveData.settings.soundEnabled,
                  })
                }
                onToggleMusic={() =>
                  updateSettings({
                    musicEnabled: !saveData.settings.musicEnabled,
                  })
                }
              />
            )}

            {levelResult && (
              <LevelResultModal
                result={levelResult}
                hasNextLevel={activeLevel.id < LEVELS.length}
                onNextLevel={() => {
                  const nextLvl =
                    LEVELS.find((l) => l.id === activeLevel.id + 1) ||
                    activeLevel;
                  launchLevel(nextLvl);
                }}
                onReplay={() => launchLevel(activeLevel)}
                onMainMenu={() => {
                  audioManager.playClick();
                  audioManager.startMusic('MENU');
                  setLevelResult(null);
                  setIsPaused(false);
                  setScreen('MAIN_MENU');
                }}
              />
            )}
          </>
        )}
      </div>

      {/* RIGHT ADMOB SKYSCRAPER SIDEBAR */}
      <AdSidebar
        side="RIGHT"
        config={DEFAULT_ADMOB_CONFIG}
        onBonusCrystalAdClick={handleRewardedAdBonus}
      />

      {shortBreak && (
        <ShortBreak
          onDone={() => shortBreak.finish(true)}
          onCancel={() => shortBreak.finish(false)}
        />
      )}

      {/* Global Overlay Modals */}
      {showAchievements && (
        <AchievementsModal
          saveData={saveData}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showHighScores && (
        <HighScoresModal
          saveData={saveData}
          onClose={() => setShowHighScores(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          saveData={saveData}
          onUpdateSettings={updateSettings}
          onResetSave={() => {
            setSaveData(DEFAULT_SAVE_DATA);
            setShowSettings(false);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showControls && (
        <ControlsGuideModal
          onClose={() => {
            setShowControls(false);
            if (screen === 'PLAYING' && !levelResult) {
              setIsPaused(false);
            }
          }}
        />
      )}
    </div>
  );
}
