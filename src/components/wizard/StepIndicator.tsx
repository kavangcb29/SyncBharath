"use client";

import React from 'react';
import { Check, Music, ArrowRightLeft, Sparkles, CheckCircle2 } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  setStep?: (step: number) => void;
}

const STEPS = [
  { id: 1, label: 'Source & Playlist', sub: 'Select Spotify Playlists' },
  { id: 2, label: 'Target & Mode', sub: 'YT Music or Prime Music' },
  { id: 3, label: 'Smart Match Review', sub: 'Indian Music AI Matcher' },
  { id: 4, label: 'Transfer & Sync', sub: 'Live Progress & Report' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, setStep }) => {
  return (
    <div className="w-full mb-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {STEPS.map((step) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const isClickable = setStep && step.id < currentStep;

          return (
            <div
              key={step.id}
              onClick={() => isClickable && setStep(step.id)}
              className={`relative rounded-xl p-3.5 border transition-all ${
                isCurrent
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10'
                  : isCompleted
                  ? 'border-zinc-700/80 bg-zinc-800/60 cursor-pointer hover:border-zinc-600'
                  : 'border-zinc-800/60 bg-zinc-900/40 opacity-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                    isCompleted
                      ? 'bg-emerald-500 text-white'
                      : isCurrent
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : step.id}
                </div>
                <div className="min-w-0">
                  <div className={`text-xs font-bold truncate ${isCurrent ? 'text-white' : 'text-zinc-300'}`}>
                    {step.label}
                  </div>
                  <div className="text-[10px] text-zinc-400 truncate">{step.sub}</div>
                </div>
              </div>

              {/* Glowing active indicator dot */}
              {isCurrent && (
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
