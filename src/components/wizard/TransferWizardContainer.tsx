"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { StepIndicator } from './StepIndicator';
import { Step1SourceSelection } from './Step1SourceSelection';
import { Step2TargetSelection } from './Step2TargetSelection';
import { Step3SmartMatchReviewer } from './Step3SmartMatchReviewer';
import { Step4TransferProgress } from './Step4TransferProgress';
import { MatchCandidate } from '@/core/matching/scorer';
import { INDIAN_PLAYLISTS_DATA } from '@/data/indianPlaylists';

interface WizardContainerProps {
  onOpenMonetizationModal: () => void;
  onViewDashboard: () => void;
}

export const TransferWizardContainer: React.FC<WizardContainerProps> = ({
  onOpenMonetizationModal,
  onViewDashboard,
}) => {
  const [step, setStep] = useState(1);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>('in-pl-1');
  const [selectedTrackIds, setSelectedTrackIds] = useState<string[]>(
    INDIAN_PLAYLISTS_DATA[0].tracks.map((t) => t.id)
  );
  const [targetProvider, setTargetProvider] = useState<'youtube_music' | 'prime_music'>('youtube_music');
  const [isRecurringSync, setIsRecurringSync] = useState(true);
  const [syncFrequency, setSyncFrequency] = useState<'daily' | 'weekly'>('daily');
  const [customTrackSelections, setCustomTrackSelections] = useState<Record<string, MatchCandidate>>({});

  const handleSelectPlaylist = (playlistId: string) => {
    setSelectedPlaylistId(playlistId);
    const pl = INDIAN_PLAYLISTS_DATA.find((p) => p.id === playlistId);
    if (pl) {
      setSelectedTrackIds(pl.tracks.map((t) => t.id));
    }
  };

  const handleReset = () => {
    setStep(1);
    setSelectedPlaylistId('in-pl-1');
    setSelectedTrackIds(INDIAN_PLAYLISTS_DATA[0].tracks.map((t) => t.id));
    setCustomTrackSelections({});
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Wizard Step Indicator */}
      <StepIndicator currentStep={step} setStep={setStep} />

      {/* Wizard Steps */}
      <div className="min-h-[500px]">
        {step === 1 && (
          <Suspense fallback={<div className="p-8 text-center text-zinc-400">Loading Spotify Source Selection...</div>}>
            <Step1SourceSelection
              selectedPlaylistId={selectedPlaylistId}
              onSelectPlaylist={handleSelectPlaylist}
              selectedTrackIds={selectedTrackIds}
              onSelectTracks={setSelectedTrackIds}
              onNext={() => setStep(2)}
            />
          </Suspense>
        )}

        {step === 2 && (
          <Step2TargetSelection
            targetProvider={targetProvider}
            setTargetProvider={setTargetProvider}
            isRecurringSync={isRecurringSync}
            setIsRecurringSync={setIsRecurringSync}
            syncFrequency={syncFrequency}
            setSyncFrequency={setSyncFrequency}
            onPrev={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <Step3SmartMatchReviewer
            selectedPlaylistId={selectedPlaylistId}
            selectedTrackIds={selectedTrackIds}
            targetProvider={targetProvider}
            onPrev={() => setStep(2)}
            onNext={() => setStep(4)}
            onOpenMonetizationModal={onOpenMonetizationModal}
            customTrackSelections={customTrackSelections}
            setCustomTrackSelections={setCustomTrackSelections}
          />
        )}

        {step === 4 && (
          <Step4TransferProgress
            selectedPlaylistId={selectedPlaylistId}
            selectedTrackIds={selectedTrackIds}
            targetProvider={targetProvider}
            isRecurringSync={isRecurringSync}
            syncFrequency={syncFrequency}
            onReset={handleReset}
            onViewDashboard={onViewDashboard}
          />
        )}
      </div>
    </div>
  );
};
