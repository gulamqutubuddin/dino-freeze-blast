import React from 'react';
import { Pause, Shield, Snowflake, Zap } from 'lucide-react';
import { HudSnapshot } from '../game/GameCanvas';
import { LevelDefinition } from '../types/game';

interface HUDProps {
  hud: HudSnapshot;
  level: LevelDefinition;
  totalCrystals: number;
  onTriggerSuperFreeze: () => void;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  hud,
  level,
  totalCrystals,
  onTriggerSuperFreeze,
  onPause,
}) => {
  const isSuperReady = hud.superFreezeCharge >= 100;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar: 3 Arcade Zones */}
      <div className="flex items-start justify-between gap-3 w-full max-w-7xl mx-auto">
        {/* TOP-LEFT: Player 1 Score, Accuracy & Crystals */}
        <div className="bg-slate-900/85 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 shadow-xl min-w-[175px] sm:min-w-[220px]">
          <div className="flex items-center justify-between text-xs font-semibold text-cyan-300 tracking-wide">
            <span>PLAYER 1</span>
            <span className="font-mono-num">ACC {hud.accuracy}%</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-display font-mono-num text-white tracking-tight leading-none mt-1">
            {hud.score.toLocaleString()}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300 mt-1.5 font-medium">
            <span className="text-amber-300 font-mono-num">
              💎 {(totalCrystals + hud.crystalsEarnedThisRun).toLocaleString()}
            </span>
            <span aria-hidden="true">·</span>
            <span>{level.title}</span>
          </div>
        </div>

        {/* TOP-CENTER: Wave Counter & Boss Freeze Meter */}
        <div className="flex flex-col items-center">
          <div className="bg-slate-900/85 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-2 shadow-xl text-center">
            <div className="text-xs font-semibold text-sky-300">
              {hud.isBossWave ? 'BOSS ENCOUNTER' : 'ARENA WAVE'}
            </div>
            <div className="text-xl sm:text-2xl font-black font-display text-white tracking-tight font-mono-num whitespace-nowrap">
              {hud.isBossWave
                ? 'BOSS WAVE'
                : `WAVE 0${hud.wave} / 0${hud.totalWaves}`}
            </div>
          </div>

          {hud.bossName && hud.bossFreezePct !== undefined && (
            <div className="mt-2 bg-slate-950/90 border border-cyan-400/40 rounded-xl px-4 py-2 w-60 sm:w-72 shadow-lg">
              <div className="flex justify-between text-xs font-bold text-cyan-200 mb-1">
                <span>❄️ {hud.bossName.toUpperCase()}</span>
                <span className="font-mono-num">{hud.bossFreezePct}% FROZEN</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-white transition-all duration-100"
                  style={{ width: `${hud.bossFreezePct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* TOP-RIGHT: Shield, Super Freeze Meter & Pause Button */}
        <div className="flex items-start gap-2.5">
          <div className="bg-slate-900/85 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 shadow-xl w-44 sm:w-56">
            {/* Shield Meter */}
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1 text-emerald-300">
                <Shield className="w-3.5 h-3.5" /> SHIELD
              </span>
              <span className="font-mono-num text-white">{hud.shield}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full transition-all duration-150 ${
                  hud.shield > 50
                    ? 'bg-emerald-400'
                    : hud.shield > 25
                    ? 'bg-amber-400'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${hud.shield}%` }}
              />
            </div>

            {/* Super Freeze Meter */}
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1 text-cyan-300">
                <Snowflake className="w-3.5 h-3.5" /> SUPER FREEZE
              </span>
              <span className="font-mono-num text-white">{hud.superFreezeCharge}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-amber-300 transition-all duration-150"
                style={{ width: `${hud.superFreezeCharge}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause Game"
            className="pointer-events-auto h-12 w-12 rounded-2xl bg-slate-900/90 hover:bg-slate-800 active:scale-95 border border-white/20 flex items-center justify-center text-white shadow-xl transition-transform cursor-pointer"
          >
            <Pause className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* CENTER WAVE ANNOUNCEMENT BANNER */}
      {hud.waveBannerText && (
        <div className="self-center my-auto bg-slate-900/90 border-2 border-cyan-400 rounded-3xl px-8 py-4 shadow-2xl text-center animate-bounce">
          <div className="text-xs font-bold text-cyan-300 tracking-widest">
            GET YOUR ICE CANNON READY
          </div>
          <div className="text-3xl sm:text-5xl font-black font-display text-white mt-1">
            {hud.waveBannerText}
          </div>
        </div>
      )}

      {/* BOTTOM BAR: Combo Indicator (Left) & Giant Super Freeze Blast Button (Right) */}
      <div className="flex items-end justify-between w-full max-w-7xl mx-auto">
        {/* Bottom-Left: Combo Streak & Active Power-Up Timers */}
        <div className="flex flex-col gap-2">
          {hud.combo >= 2 && (
            <div className="bg-slate-900/90 border border-amber-400/50 rounded-2xl px-4 py-2 shadow-xl">
              <div className="text-xs font-bold text-amber-300">
                {hud.combo >= 10
                  ? 'SUPER COMBO!'
                  : hud.combo >= 5
                  ? 'MEGA STREAK!'
                  : 'FREEZE COMBO'}
              </div>
              <div className="text-2xl sm:text-3xl font-black font-display text-white font-mono-num">
                COMBO x{hud.combo}{' '}
                <span className="text-sm text-cyan-300">({hud.multiplier}x PTS)</span>
              </div>
            </div>
          )}

          {/* Active Power-Up Timers */}
          <div className="flex flex-wrap gap-2">
            {hud.activeBuffs.waterStorm > 0 && (
              <div className="bg-sky-950/90 border border-sky-400/40 rounded-xl px-3 py-1.5 text-xs font-bold text-sky-200 font-mono-num">
                💧 WATER STORM {Math.ceil(hud.activeBuffs.waterStorm)}s
              </div>
            )}
            {hud.activeBuffs.rapidFreeze > 0 && (
              <div className="bg-amber-950/90 border border-amber-400/40 rounded-xl px-3 py-1.5 text-xs font-bold text-amber-200 font-mono-num">
                ⚡ RAPID FREEZE {Math.ceil(hud.activeBuffs.rapidFreeze)}s
              </div>
            )}
            {hud.activeBuffs.scoreMultiplier > 0 && (
              <div className="bg-pink-950/90 border border-pink-400/40 rounded-xl px-3 py-1.5 text-xs font-bold text-pink-200 font-mono-num">
                ⭐ 2X SCORE {Math.ceil(hud.activeBuffs.scoreMultiplier)}s
              </div>
            )}
          </div>
        </div>

        {/* Bottom-Right: Touch-Friendly SUPER FREEZE BLAST Button */}
        <div className="pointer-events-auto">
          <button
            type="button"
            disabled={!isSuperReady}
            onClick={onTriggerSuperFreeze}
            className={`px-5 py-3.5 rounded-2xl font-display font-black text-sm sm:text-base flex items-center gap-2.5 shadow-2xl transition-transform whitespace-nowrap shrink-0 cursor-pointer ${
              isSuperReady
                ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-300 text-slate-950 scale-105 hover:scale-110 active:scale-95 ring-4 ring-cyan-300/60'
                : 'bg-slate-900/80 text-slate-400 border border-white/15 opacity-80 cursor-not-allowed'
            }`}
          >
            <Zap className="w-5 h-5" />
            <span>
              {isSuperReady
                ? '❄ SUPER FREEZE BLAST! (SPACE)'
                : `❄ SUPER FREEZE ${hud.superFreezeCharge}%`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
