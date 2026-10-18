import React from 'react';
import { ArrowLeft, Check, Lock, Sparkles, Zap } from 'lucide-react';
import { CANNONS } from '../game/GameData';
import { CannonId, SaveData } from '../types/game';

interface CannonShopProps {
  saveData: SaveData;
  onSelectCannon: (id: CannonId) => void;
  onUnlockCannon: (id: CannonId) => void;
  onUpgradeCannon: (id: CannonId) => void;
  onBack: () => void;
}

export const CannonShop: React.FC<CannonShopProps> = ({
  saveData,
  onSelectCannon,
  onUnlockCannon,
  onUpgradeCannon,
  onBack,
}) => {
  const cannonList = Object.values(CANNONS);

  return (
    <div className="h-full w-full bg-slate-950 text-white p-6 overflow-y-auto">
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
                Water &amp; Ice Cannon Hangar
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Unlock and upgrade futuristic cryo-blasters using gameplay crystals
              </p>
            </div>
          </div>

          <div className="bg-slate-900 border border-amber-400/40 rounded-2xl px-5 py-2.5 text-base font-black font-mono-num text-amber-300">
            💎 {saveData.crystals.toLocaleString()} Crystals Available
          </div>
        </div>

        {/* Cannon Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {cannonList.map((cannon) => {
            const isUnlocked = saveData.unlockedCannons.includes(cannon.id);
            const isSelected = saveData.selectedCannon === cannon.id;
            const currentLvl = saveData.cannonLevels[cannon.id] || 1;
            const nextUpgradeCost =
              currentLvl < 3 ? cannon.upgradeCosts[currentLvl] : null;

            return (
              <div
                key={cannon.id}
                className={`rounded-3xl border p-6 flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'bg-slate-900 border-cyan-400 ring-2 ring-cyan-400/30 shadow-2xl'
                    : 'bg-slate-900/80 border-white/15'
                }`}
              >
                <div>
                  {/* Visual Cannon Preview Box */}
                  <div
                    className="h-28 rounded-2xl p-4 flex items-center justify-between mb-5 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${cannon.primaryColor}, #0f172a)`,
                    }}
                  >
                    <div>
                      <div className="text-xs font-bold text-white/80">
                        LEVEL {currentLvl} / 3
                      </div>
                      <div className="text-lg font-black font-display text-white mt-0.5">
                        {cannon.spreadCount === 1
                          ? 'Single Hydro Stream'
                          : cannon.spreadCount === 2
                          ? 'Twin Cryo Jets'
                          : 'Triple Dragon Spiral'}
                      </div>
                    </div>

                    {/* Stylized Cannon Barrel Graphic */}
                    <div className="flex items-end gap-1.5">
                      {Array.from({ length: cannon.spreadCount }).map((_, idx) => (
                        <div
                          key={idx}
                          className="w-4 h-16 rounded-t-lg border-2 border-white shadow-lg"
                          style={{ backgroundColor: cannon.secondaryColor }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-cyan-300">
                    {cannon.subtitle}
                  </div>
                  <h2 className="text-xl font-black font-display text-white mt-0.5">
                    {cannon.name}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                    {cannon.description}
                  </p>

                  {/* Stats */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-3 text-xs text-slate-300 font-mono-num">
                    <span>
                      Freeze Power:{' '}
                      <strong className="text-cyan-300">
                        {(cannon.freezePowerBase * (1 + (currentLvl - 1) * 0.2)).toFixed(1)}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Fire Rate:{' '}
                      <strong className="text-emerald-300">
                        {Math.round(cannon.fireRateBase * (1 + (currentLvl - 1) * 0.14))}/s
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex flex-col gap-2.5">
                  {!isUnlocked ? (
                    <button
                      type="button"
                      disabled={saveData.crystals < cannon.unlockCost}
                      onClick={() => onUnlockCannon(cannon.id)}
                      className={`w-full py-3 rounded-xl font-display font-black text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        saveData.crystals >= cannon.unlockCost
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Lock className="w-4 h-4" />
                      <span>UNLOCK FOR 💎 {cannon.unlockCost}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectCannon(cannon.id)}
                        className={`flex-1 py-2.5 rounded-xl font-display font-black text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-400 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 text-white'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>{isSelected ? 'EQUIPPED' : 'EQUIP'}</span>
                      </button>

                      {nextUpgradeCost !== null ? (
                        <button
                          type="button"
                          disabled={saveData.crystals < nextUpgradeCost}
                          onClick={() => onUpgradeCannon(cannon.id)}
                          className={`px-4 py-2.5 rounded-xl font-display font-black text-xs flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            saveData.crystals >= nextUpgradeCost
                              ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>UPGRADE 💎 {nextUpgradeCost}</span>
                        </button>
                      ) : (
                        <span className="px-3 py-2 text-xs font-bold text-amber-300 whitespace-nowrap">
                          MAX LVL 3
                        </span>
                      )}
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
