import React, { useEffect, useState } from 'react';
import { PlayCircle, Snowflake } from 'lucide-react';

export type SuperFreezeOfferReason = 'CROWD' | 'BOSS' | 'REQUEST';

const OFFER_TITLES: Record<SuperFreezeOfferReason, string> = {
  CROWD: 'Too many dinos!',
  BOSS: 'The boss is here!',
  REQUEST: 'Super Freeze',
};

interface SuperFreezeOfferProps {
  reason: SuperFreezeOfferReason;
  onWatch: () => void;
  onDecline: () => void;
}

export const SuperFreezeOffer: React.FC<SuperFreezeOfferProps> = ({ reason, onWatch, onDecline }) => {
  // The dialog can open mid-tap, so ignore taps briefly. Nobody should start a video by accident.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="super-freeze-title"
      className="absolute inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-slate-900 border-2 border-cyan-400 rounded-3xl p-6 sm:p-8 text-center shadow-2xl">
        <Snowflake className="w-14 h-14 mx-auto text-cyan-300" aria-hidden="true" />
        <h2 id="super-freeze-title" className="text-3xl font-black font-display text-white mt-3">
          {OFFER_TITLES[reason]}
        </h2>
        <p className="text-base text-slate-200 mt-2 leading-relaxed">
          Watch a video to get Super Freeze. It freezes and shatters every dino and dragon on screen,
          even the boss.
        </p>
        <button
          type="button"
          disabled={!ready}
          onClick={onWatch}
          className="w-full mt-6 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-60 text-slate-950 font-display font-black text-base flex items-center justify-center gap-2 cursor-pointer"
        >
          <PlayCircle className="w-5 h-5" />
          <span>Watch video</span>
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={onDecline}
          className="w-full mt-3 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
        >
          Keep playing
        </button>
      </div>
    </div>
  );
};

const BREAK_SECONDS = 5;

/** Shown when no video can be played, so players are never locked out of a reward. */
export const ShortBreak: React.FC<{ onDone: () => void; onCancel: () => void }> = ({ onDone, onCancel }) => {
  const [seconds, setSeconds] = useState(BREAK_SECONDS);

  useEffect(() => {
    if (seconds === 0) {
      onDone();
      return;
    }
    const timer = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Short break"
      className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm text-center">
        <div className="text-7xl font-black font-display font-mono-num text-cyan-300">{seconds}</div>
        <h2 className="text-2xl font-black font-display text-white mt-4">No video right now</h2>
        <p className="text-base text-slate-300 mt-2">Wait a few seconds and the reward is yours.</p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-6 px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
