import React, { useEffect, useRef } from 'react';
import { Award, HelpCircle, Play, Settings, Shield, Sparkles, Trophy } from 'lucide-react';
import { ActiveEnemy, SaveData } from '../types/game';
import { CANNONS, ENEMY_CONFIGS, LEVELS } from '../game/GameData';
import {
  drawEnemyCharacter,
  drawWaterIceCannon,
  drawWorldBackground,
} from '../game/SpriteRenderer';

interface MainMenuProps {
  saveData: SaveData;
  onPlayQuick: () => void;
  onOpenLevelSelect: (filter?: 'ALL' | 'DINO' | 'DRAGON') => void;
  onOpenCannonShop: () => void;
  onOpenAchievements: () => void;
  onOpenHighScores: () => void;
  onOpenSettings: () => void;
  onOpenControls: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  saveData,
  onPlayQuick,
  onOpenLevelSelect,
  onOpenCannonShop,
  onOpenAchievements,
  onOpenHighScores,
  onOpenSettings,
  onOpenControls,
}) => {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animated background canvas with cute Dinosaurs, Flying Dragons, and rotating Cannon
  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateSize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent ? parent.clientWidth : window.innerWidth;
      canvas.height = parent ? parent.clientHeight : window.innerHeight;
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    const demoEnemies: ActiveEnemy[] = [
      {
        id: 'demo-1',
        type: 'TRICERATOPS',
        config: ENEMY_CONFIGS.TRICERATOPS,
        x: -0.55,
        yOffset: 0,
        z: 0.62,
        vx: 0.15,
        vz: 0,
        pattern: 'WALKING',
        phaseTimer: 0,
        jumpPhase: 0,
        freezeAmount: 0,
        freezeStage: 'NORMAL',
        statueTimer: 1,
        hitFlash: 0,
        facing: 1,
        walkCycle: 0,
      },
      {
        id: 'demo-2',
        type: 'TREX',
        config: ENEMY_CONFIGS.TREX,
        x: 0.52,
        yOffset: 0,
        z: 0.68,
        vx: -0.15,
        vz: 0,
        pattern: 'JUMPING',
        phaseTimer: 1.2,
        jumpPhase: 0,
        freezeAmount: 100,
        freezeStage: 'STATUE',
        statueTimer: 1,
        hitFlash: 0,
        facing: -1,
        walkCycle: 1,
      },
      {
        id: 'demo-3',
        type: 'RAINBOW_DRAGON',
        config: ENEMY_CONFIGS.RAINBOW_DRAGON,
        x: -0.35,
        yOffset: 15,
        z: 0.44,
        vx: 0.2,
        vz: 0,
        pattern: 'FLYING',
        phaseTimer: 2.1,
        jumpPhase: 0,
        freezeAmount: 35,
        freezeStage: 'CHILLED',
        statueTimer: 1,
        hitFlash: 0,
        facing: 1,
        walkCycle: 2,
      },
      {
        id: 'demo-4',
        type: 'ICE_DRAGON',
        config: ENEMY_CONFIGS.ICE_DRAGON,
        x: 0.42,
        yOffset: 18,
        z: 0.48,
        vx: -0.2,
        vz: 0,
        pattern: 'FLYING',
        phaseTimer: 0.5,
        jumpPhase: 0,
        freezeAmount: 0,
        freezeStage: 'NORMAL',
        statueTimer: 1,
        hitFlash: 0,
        facing: -1,
        walkCycle: 3,
      },
    ];

    let animId = 0;
    let time = 0;
    const render = () => {
      animId = requestAnimationFrame(render);
      time += 0.016;
      const w = canvas.width;
      const h = canvas.height;

      drawWorldBackground(
        ctx,
        w,
        h,
        LEVELS[0],
        time,
        0.5 + Math.sin(time * 0.6) * 0.2
      );

      demoEnemies.forEach((e, idx) => {
        e.walkCycle += 0.05;
        e.x += Math.sin(time * 0.9 + idx) * 0.0025;
        if (e.pattern === 'JUMPING') {
          e.yOffset = Math.abs(Math.sin(time * 3)) * 28;
        }
        drawEnemyCharacter(ctx, e, w, h, time);
      });

      const cannonDef = CANNONS[saveData.selectedCannon];
      const cannonLvl = saveData.cannonLevels[cannonDef.id] || 1;
      const sweepX = w * 0.5 + Math.sin(time * 1.3) * (w * 0.25);
      const sweepY = h * 0.45 + Math.cos(time * 0.9) * 40;
      drawWaterIceCannon(
        ctx,
        w,
        h,
        sweepX,
        sweepY,
        cannonDef,
        cannonLvl,
        false,
        0,
        time,
        false
      );

      // Subtle dark scrim so foreground UI has crisp contrast
      const scrim = ctx.createLinearGradient(0, 0, 0, h);
      scrim.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
      scrim.addColorStop(0.5, 'rgba(15, 23, 42, 0.48)');
      scrim.addColorStop(1, 'rgba(15, 23, 42, 0.78)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
    };
  }, [saveData.selectedCannon, saveData.cannonLevels]);

  const activeCannon = CANNONS[saveData.selectedCannon];

  return (
    <div className="relative w-full h-full overflow-y-auto flex flex-col justify-between">
      <canvas
        ref={bgCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Top Bar Contract: 3 Zones separated by gap-8 */}
      <header className="relative z-10 w-full max-w-7xl mx-auto flex items-center justify-between gap-8 px-6 py-4 border-b border-white/15">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
          }}
          className="text-xl font-black font-display tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Dino Freeze Blast
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-200">
          <button
            type="button"
            onClick={() => onOpenLevelSelect('ALL')}
            className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Worlds
          </button>
          <button
            type="button"
            onClick={onOpenCannonShop}
            className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cannons
          </button>
          <button
            type="button"
            onClick={onOpenAchievements}
            className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Achievements
          </button>
          <button
            type="button"
            onClick={onOpenHighScores}
            className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            High Scores
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Settings
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPlayQuick}
            className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
          >
            Play Now
          </button>
        </div>
      </header>

      {/* Main Arcade Hero & Control Deck */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 my-auto flex flex-col items-center text-center">
        <p className="text-xs sm:text-sm font-bold text-cyan-300 tracking-wide">
          2.5D Water &amp; Ice Arcade Blaster · Ages 6–12 · 5 Magical Worlds
        </p>

        <h1
          className="font-display font-black text-4xl sm:text-6xl lg:text-7xl text-white tracking-tight mt-2 drop-shadow-lg"
          style={{ textWrap: 'balance' }}
        >
          ❄️ DINO FREEZE BLAST 🦖
        </h1>

        <p className="text-slate-200 text-base sm:text-lg max-w-2xl mt-3 leading-relaxed">
          Aim your magical hydro-blaster to splash, chill, and transform playful dinosaurs
          and flying dragons into sparkling crystal ice statues!
        </p>

        {/* Primary Play CTA */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onPlayQuick}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 font-display font-black text-xl sm:text-2xl shadow-2xl flex items-center gap-3 transition-transform hover:scale-105 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-7 h-7 fill-slate-950" />
            <span>🎮 PLAY ARCADE</span>
          </button>

          <button
            type="button"
            onClick={onOpenCannonShop}
            className="px-6 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-white/20 text-white font-display font-bold text-lg shadow-xl flex items-center gap-2.5 transition-transform hover:scale-105 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-cyan-300" />
            <span>Cannons ({activeCannon.name})</span>
          </button>
        </div>

        {/* Arcade Mode & World Selection Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full max-w-4xl mt-8">
          <button
            type="button"
            onClick={() => onOpenLevelSelect('DINO')}
            className="p-4 rounded-2xl bg-slate-900/85 hover:bg-slate-800/95 border border-white/15 text-left transition-transform hover:-translate-y-1 cursor-pointer"
          >
            <div className="text-2xl">🦖</div>
            <div className="font-display font-extrabold text-white text-base mt-1 whitespace-nowrap">
              DINO WORLD
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              Jungle &amp; Glacier Valley
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenLevelSelect('DRAGON')}
            className="p-4 rounded-2xl bg-slate-900/85 hover:bg-slate-800/95 border border-white/15 text-left transition-transform hover:-translate-y-1 cursor-pointer"
          >
            <div className="text-2xl">🐉</div>
            <div className="font-display font-extrabold text-white text-base mt-1 whitespace-nowrap">
              DRAGON WORLD
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              Sky Castle &amp; Crystal Cave
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenHighScores}
            className="p-4 rounded-2xl bg-slate-900/85 hover:bg-slate-800/95 border border-white/15 text-left transition-transform hover:-translate-y-1 cursor-pointer"
          >
            <div className="text-2xl">🏆</div>
            <div className="font-display font-extrabold text-white text-base mt-1 whitespace-nowrap">
              HIGH SCORES
            </div>
            <div className="text-xs text-amber-300 font-mono-num mt-0.5">
              Best: {saveData.highScore.toLocaleString()}
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="p-4 rounded-2xl bg-slate-900/85 hover:bg-slate-800/95 border border-white/15 text-left transition-transform hover:-translate-y-1 cursor-pointer"
          >
            <div className="text-2xl">⚙</div>
            <div className="font-display font-extrabold text-white text-base mt-1 whitespace-nowrap">
              SETTINGS
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              Sound, Music &amp; Motion
            </div>
          </button>
        </div>

        {/* Player Progress Summary Bar (Unboxed Clean Metadata) */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-slate-200 font-medium">
          <span className="font-mono-num text-amber-300 font-bold">
            💎 {saveData.crystals.toLocaleString()} Crystals
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            Unlocked Worlds: {saveData.unlockedLevels} / {LEVELS.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            Statues Shattered: {saveData.stats.totalShatters.toLocaleString()}
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenAchievements}
            className="text-cyan-300 hover:underline font-bold cursor-pointer"
          >
            View Missions &amp; Rewards
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenControls}
            className="text-sky-300 hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" /> How to Play
          </button>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-3 text-center text-xs text-slate-400">
        Mouse or Touch to Aim &amp; Shoot · Press Space for Super Freeze Blast · Non-Violent Kids Arcade Action
      </footer>
    </div>
  );
};
