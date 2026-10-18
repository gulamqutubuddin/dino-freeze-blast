import React, { useState } from 'react';
import { ArrowLeft, Lock, Play, Star } from 'lucide-react';
import { LEVELS } from '../game/GameData';
import { LevelDefinition, SaveData } from '../types/game';

interface LevelSelectProps {
  saveData: SaveData;
  initialFilter?: 'ALL' | 'DINO' | 'DRAGON';
  onSelectLevel: (level: LevelDefinition) => void;
  onBack: () => void;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({
  saveData,
  initialFilter = 'ALL',
  onSelectLevel,
  onBack,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'DINO' | 'DRAGON'>(initialFilter);

  const filteredLevels = LEVELS.filter((lvl) => {
    if (filter === 'ALL') return true;
    if (filter === 'DINO') return lvl.worldCategory === 'DINO' || lvl.worldCategory === 'MIXED';
    return lvl.worldCategory === 'DRAGON' || lvl.worldCategory === 'MIXED';
  });

  const worldEmoji: Record<number, string> = {
    1: '🌴',
    2: '❄️',
    3: '🐉',
    4: '🌋',
    5: '💎',
  };

  return (
    <div className="h-full w-full bg-slate-950 text-white flex flex-col justify-between overflow-y-auto p-6">
      <div className="w-full max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Main Menu</span>
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight">
                Select Arcade World
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Complete worlds to unlock new arenas and earn bonus crystals
              </p>
            </div>
          </div>

          {/* Interactive Filter Controls */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => setFilter('ALL')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'ALL'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              All Worlds
            </button>
            <button
              type="button"
              onClick={() => setFilter('DINO')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'DINO'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              🦖 Dino Worlds
            </button>
            <button
              type="button"
              onClick={() => setFilter('DRAGON')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'DRAGON'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              🐉 Dragon Worlds
            </button>
          </div>
        </div>

        {/* World Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {filteredLevels.map((lvl) => {
            const isUnlocked = lvl.id <= saveData.unlockedLevels;
            const stars = saveData.levelStars[lvl.id] || 0;
            const bestScore = saveData.levelScores[lvl.id] || 0;

            return (
              <div
                key={lvl.id}
                className={`rounded-3xl border p-6 flex flex-col justify-between transition-transform ${
                  isUnlocked
                    ? 'bg-slate-900 border-white/15 hover:-translate-y-1 shadow-xl'
                    : 'bg-slate-900/45 border-white/5 opacity-75'
                }`}
              >
                <div>
                  {/* Visual World Preview Header */}
                  <div
                    className="h-32 rounded-2xl p-4 flex items-end justify-between relative overflow-hidden mb-5"
                    style={{
                      background: `linear-gradient(135deg, ${lvl.skyTop}, ${lvl.skyBottom})`,
                    }}
                  >
                    <div className="text-4xl drop-shadow">{worldEmoji[lvl.id]}</div>
                    <div className="flex items-center gap-1 bg-slate-950/75 px-3 py-1 rounded-xl">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= stars
                              ? 'text-amber-300 fill-amber-300'
                              : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-cyan-300">
                    World 0{lvl.id} · {lvl.waves} Waves · Boss: {lvl.bossName}
                  </div>
                  <h2 className="text-2xl font-black font-display text-white mt-1">
                    {lvl.title}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                    {lvl.subtitle}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-400">
                    Best Score:{' '}
                    <span className="font-mono-num text-white font-bold">
                      {bestScore.toLocaleString()}
                    </span>
                  </div>

                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectLevel(lvl)}
                      className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-black text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>LAUNCH</span>
                    </button>
                  ) : (
                    <div className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Complete World 0{lvl.id - 1}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
