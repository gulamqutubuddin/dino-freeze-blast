import React from 'react';
import {
  Award,
  Home,
  Music,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS, LEVELS } from '../game/GameData';
import { LevelResultSummary, SaveData } from '../types/game';

interface PauseModalProps {
  saveData: SaveData;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  saveData,
  onResume,
  onRestart,
  onMainMenu,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-white/15 rounded-3xl p-7 text-center shadow-2xl">
        <div className="text-xs font-bold text-cyan-300 tracking-widest">
          ARCADE PAUSED
        </div>
        <h2 className="text-3xl font-black font-display text-white mt-1">
          PAUSED
        </h2>

        <div className="flex flex-col gap-3 mt-6">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>▶ RESUME</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onToggleSound}
              className="py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {saveData.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-400" />
              )}
              <span>SOUND: {saveData.settings.soundEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              className="py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Music
                className={`w-4 h-4 ${
                  saveData.settings.musicEnabled ? 'text-cyan-400' : 'text-rose-400'
                }`}
              />
              <span>MUSIC: {saveData.settings.musicEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>🔄 RESTART LEVEL</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>🏠 MAIN MENU</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface LevelResultModalProps {
  result: LevelResultSummary;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onMainMenu: () => void;
}

export const LevelResultModal: React.FC<LevelResultModalProps> = ({
  result,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-white/15 rounded-3xl p-7 text-center shadow-2xl my-auto">
        {result.victory ? (
          <>
            <div className="text-xs font-bold text-cyan-300 tracking-widest">
              WORLD 0{result.levelId} CLEARED
            </div>
            <h2 className="text-3xl sm:text-4xl font-black font-display text-white mt-1">
              🎉 LEVEL COMPLETE! 🎉
            </h2>

            {/* Stars Row */}
            <div className="flex items-center justify-center gap-3 my-5">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-11 h-11 transition-transform ${
                    s <= result.starsEarned
                      ? 'text-amber-300 fill-amber-300 scale-110'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="text-4xl mb-2">🦖💦</div>
            <h2 className="text-3xl sm:text-4xl font-black font-display text-white">
              OH NO! TRY AGAIN!
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              The playful dinos bumped your splash shield! Ready for another round?
            </p>
          </>
        )}

        {/* Arcade Score Breakdown Table */}
        <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">SCORE</span>
            <span className="font-mono-num font-black text-xl text-white">
              {result.score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">MAX COMBO</span>
            <span className="font-mono-num font-bold text-cyan-300">
              x{result.maxCombo}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">ACCURACY</span>
            <span className="font-mono-num font-bold text-emerald-300">
              {result.accuracy}%
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">FROZEN STATUES</span>
            <span className="font-mono-num font-bold text-white">
              {result.frozenCount}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">SHATTERED</span>
            <span className="font-mono-num font-bold text-white">
              {result.shatteredCount}
            </span>
          </div>
          <div className="pt-2 border-t border-white/10 flex justify-between items-center">
            <span className="text-amber-300 font-bold">CRYSTALS EARNED</span>
            <span className="font-mono-num font-black text-lg text-amber-300">
              +{result.crystalsEarned} 💎
            </span>
          </div>
        </div>

        {/* Newly Unlocked Achievements */}
        {result.newAchievements.length > 0 && (
          <div className="mt-4 bg-emerald-950/60 border border-emerald-400/40 rounded-2xl p-3 text-left">
            <div className="text-xs font-bold text-emerald-300">
              🏆 MISSION COMPLETED!
            </div>
            {result.newAchievements.map((ach) => (
              <div
                key={ach.id}
                className="flex items-center justify-between text-xs text-white mt-1"
              >
                <span className="font-bold">{ach.title}</span>
                <span className="font-mono-num text-amber-300">
                  +{ach.rewardCrystals} 💎
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          {result.victory && hasNextLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex-1 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-black text-base cursor-pointer"
            >
              CONTINUE TO NEXT WORLD
            </button>
          ) : null}

          <button
            type="button"
            onClick={onReplay}
            className="flex-1 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-black text-base cursor-pointer"
          >
            PLAY AGAIN
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="px-5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm cursor-pointer"
          >
            MENU
          </button>
        </div>
      </div>
    </div>
  );
};

interface OverlayModalProps {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<OverlayModalProps> = ({
  title,
  subtitle,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
    <div className="w-full max-w-2xl bg-slate-900 border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto">
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-white">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  </div>
);

export const AchievementsModal: React.FC<{
  saveData: SaveData;
  onClose: () => void;
}> = ({ saveData, onClose }) => (
  <ModalShell
    title="🏆 Arcade Missions & Achievements"
    subtitle="Complete playful challenges to earn bonus crystals for cannon upgrades"
    onClose={onClose}
  >
    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
      {ACHIEVEMENTS.map((ach) => {
        const currentVal = saveData.stats[ach.statKey] || 0;
        const done =
          saveData.claimedAchievements.includes(ach.id) ||
          currentVal >= ach.target;
        const pct = Math.min(100, Math.round((currentVal / ach.target) * 100));

        return (
          <div
            key={ach.id}
            className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
              done
                ? 'bg-emerald-950/40 border-emerald-400/40'
                : 'bg-slate-950/70 border-white/10'
            }`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Award
                  className={`w-4 h-4 ${
                    done ? 'text-emerald-400' : 'text-cyan-400'
                  }`}
                />
                <span className="font-bold text-white text-sm sm:text-base">
                  {ach.title}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{ach.description}</p>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-cyan-400"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="font-mono-num text-xs font-bold text-amber-300">
                +{ach.rewardCrystals} 💎
              </div>
              <div className="font-mono-num text-xs text-slate-400 mt-1">
                {done ? 'COMPLETED' : `${currentVal} / ${ach.target}`}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </ModalShell>
);

export const HighScoresModal: React.FC<{
  saveData: SaveData;
  onClose: () => void;
}> = ({ saveData, onClose }) => (
  <ModalShell
    title="🏆 Arcade High Scores"
    subtitle="Your best scores and star ratings across all 5 worlds"
    onClose={onClose}
  >
    <div className="bg-slate-950/90 border border-amber-400/30 rounded-2xl p-4 mb-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Trophy className="w-7 h-7 text-amber-300" />
        <div>
          <div className="text-xs text-slate-400">ALL-TIME BEST SCORE</div>
          <div className="text-2xl font-black font-display font-mono-num text-white">
            {saveData.highScore.toLocaleString()}
          </div>
        </div>
      </div>
      <div className="text-right text-xs text-slate-300 font-mono-num">
        <div>Max Combo: x{saveData.stats.maxComboReached}</div>
        <div>Total Shatters: {saveData.stats.totalShatters}</div>
      </div>
    </div>

    <div className="space-y-2.5">
      {LEVELS.map((lvl) => {
        const score = saveData.levelScores[lvl.id] || 0;
        const stars = saveData.levelStars[lvl.id] || 0;
        return (
          <div
            key={lvl.id}
            className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-bold text-white">
                0{lvl.id}. {lvl.title}
              </div>
              <div className="text-xs text-slate-400">Boss: {lvl.bossName}</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= stars
                        ? 'text-amber-300 fill-amber-300'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
              <div className="font-mono-num font-bold text-white w-24 text-right">
                {score.toLocaleString()}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </ModalShell>
);

export const SettingsModal: React.FC<{
  saveData: SaveData;
  onUpdateSettings: (partial: Partial<SaveData['settings']>) => void;
  onResetSave: () => void;
  onClose: () => void;
}> = ({ saveData, onUpdateSettings, onResetSave, onClose }) => (
  <ModalShell
    title="⚙ Arcade Settings & Accessibility"
    subtitle="Customize sound, music, aim preview, and motion comfort"
    onClose={onClose}
  >
    <div className="space-y-3">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/70 border border-white/10">
        <div>
          <div className="font-bold text-white">Sound Effects (SFX)</div>
          <div className="text-xs text-slate-400">
            Water splashes, crystal chimes, and shatter audio
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ soundEnabled: !saveData.settings.soundEnabled })
          }
          className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer ${
            saveData.settings.soundEnabled
              ? 'bg-emerald-400 text-slate-950'
              : 'bg-slate-800 text-slate-300'
          }`}
        >
          {saveData.settings.soundEnabled ? 'ENABLED' : 'MUTED'}
        </button>
      </div>

      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/70 border border-white/10">
        <div>
          <div className="font-bold text-white">Arcade Background Music</div>
          <div className="text-xs text-slate-400">
            Cheerful themed melodies for each world
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ musicEnabled: !saveData.settings.musicEnabled })
          }
          className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer ${
            saveData.settings.musicEnabled
              ? 'bg-cyan-400 text-slate-950'
              : 'bg-slate-800 text-slate-300'
          }`}
        >
          {saveData.settings.musicEnabled ? 'ENABLED' : 'MUTED'}
        </button>
      </div>

      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/70 border border-white/10">
        <div>
          <div className="font-bold text-white">Water Trajectory Aim Line</div>
          <div className="text-xs text-slate-400">
            Show magical aiming beam from the cannon to the reticle
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({
              showTrajectory: !saveData.settings.showTrajectory,
            })
          }
          className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer ${
            saveData.settings.showTrajectory
              ? 'bg-cyan-400 text-slate-950'
              : 'bg-slate-800 text-slate-300'
          }`}
        >
          {saveData.settings.showTrajectory ? 'SHOWN' : 'HIDDEN'}
        </button>
      </div>

      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/70 border border-white/10">
        <div>
          <div className="font-bold text-white">Reduced Motion Mode</div>
          <div className="text-xs text-slate-400">
            Disables screen shake and bright screen flashes
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({
              reducedMotion: !saveData.settings.reducedMotion,
            })
          }
          className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer ${
            saveData.settings.reducedMotion
              ? 'bg-amber-400 text-slate-950'
              : 'bg-slate-800 text-slate-300'
          }`}
        >
          {saveData.settings.reducedMotion ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="pt-4 border-t border-white/10 flex justify-between items-center">
        <span className="text-xs text-slate-400">
          Progress is saved automatically in your browser
        </span>
        <button
          type="button"
          onClick={onResetSave}
          className="px-4 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs font-bold cursor-pointer"
        >
          Reset Save Data
        </button>
      </div>
    </div>
  </ModalShell>
);

export const ControlsGuideModal: React.FC<{ onClose: () => void }> = ({
  onClose,
}) => (
  <ModalShell
    title="🎮 How to Play Dino Freeze Blast"
    subtitle="Easy controls for Desktop Mouse, Keyboard, Tablets & Mobile Touch"
    onClose={onClose}
  >
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
      <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-2">
        <div className="font-display font-black text-cyan-300 text-base">
          🖱️ Desktop Controls
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Mouse Move</span>
          <span className="font-bold">Aim Water Cannon</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Left Click / Hold</span>
          <span className="font-bold">Shoot Ice Stream</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Spacebar</span>
          <span className="font-bold text-amber-300">Super Freeze Blast</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">P / Esc</span>
          <span className="font-bold">Pause Game</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">M</span>
          <span className="font-bold">Mute Audio</span>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-2">
        <div className="font-display font-black text-emerald-300 text-base">
          📱 Mobile &amp; Tablet Touch
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Touch &amp; Drag</span>
          <span className="font-bold">Aim &amp; Continuous Fire</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Tap Floating Orbs</span>
          <span className="font-bold">Collect Power-Ups</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Super Freeze Button</span>
          <span className="font-bold text-amber-300">Freeze All Enemies</span>
        </div>
      </div>
    </div>

    <div className="mt-4 p-4 rounded-2xl bg-cyan-950/40 border border-cyan-400/30 text-xs sm:text-sm text-cyan-100 leading-relaxed">
      <strong>❄️ The Freeze Loop:</strong> Splash Dinosaurs &amp; Dragons to chill them (25%),
      freeze them (60%), and transform them into <strong>100% Frozen Crystal Statues</strong>!
      After a brief sparkle, they shatter into ice cubes for huge combo points and crystals!
    </div>

    <button
      type="button"
      onClick={onClose}
      className="w-full mt-5 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-black text-base cursor-pointer"
    >
      LET&apos;S BLAST!
    </button>
  </ModalShell>
);
