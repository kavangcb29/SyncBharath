"use client";

import React, { useState, useEffect } from 'react';
import { getPlaylistById } from '@/data/indianPlaylists';
import { useAuth } from '@/core/auth/AuthContext';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Sparkles,
  Share2,
  RefreshCw,
  ArrowRight,
  Music,
  PlayCircle,
  Radio,
  Clock,
  ExternalLink,
} from 'lucide-react';

interface Step4Props {
  selectedPlaylistId: string | null;
  selectedTrackIds: string[];
  targetProvider: 'youtube_music' | 'prime_music';
  isRecurringSync: boolean;
  syncFrequency: 'daily' | 'weekly';
  onReset: () => void;
  onViewDashboard: () => void;
}

export const Step4TransferProgress: React.FC<Step4Props> = ({
  selectedPlaylistId,
  selectedTrackIds,
  targetProvider,
  isRecurringSync,
  syncFrequency,
  onReset,
  onViewDashboard,
}) => {
  const { addSavedTransfer, incrementFreeTracksUsed } = useAuth();
  const [progress, setProgress] = useState(0);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const playlist = selectedPlaylistId ? getPlaylistById(selectedPlaylistId) : undefined;
  const activeTracks = playlist
    ? playlist.tracks.filter((t) => selectedTrackIds.includes(t.id))
    : [];
  const totalTracks = activeTracks.length;

  useEffect(() => {
    if (!playlist || activeTracks.length === 0) return;

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < activeTracks.length) {
        const trackItem = activeTracks[idx];
        const newLog = `[${new Date().toLocaleTimeString()}] Matched "${trackItem.spotifyTrack.title}" ➔ "${trackItem.matchedCandidate.title}" (${trackItem.confidenceScore}% ${trackItem.confidenceTier})`;
        setLogs((prev) => [newLog, ...prev.slice(0, 8)]);
        idx++;
        setCurrentTrackIndex(idx);
        const percent = Math.round((idx / activeTracks.length) * 100);
        setProgress(percent);
      } else {
        clearInterval(interval);
        setIsCompleted(true);

        // Record transfer to auth context
        addSavedTransfer({
          sourcePlaylistName: `${playlist.name} ${
            selectedTrackIds.length < playlist.tracks.length ? '(Custom Subset)' : ''
          }`,
          sourcePlaylistId: playlist.id,
          targetProvider,
          trackCount: activeTracks.length,
          highConfidenceCount: activeTracks.filter((t) => t.confidenceTier === 'high').length,
          mediumConfidenceCount: activeTracks.filter((t) => t.confidenceTier === 'medium').length,
          lowConfidenceCount: activeTracks.filter((t) => t.confidenceTier === 'low').length,
          status: 'completed',
          isRecurringSync,
          syncFrequency,
        });

        // Deduct from free quota if applicable
        incrementFreeTracksUsed(activeTracks.length);

        // Trigger celebration confetti
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}
      }
    }, 450);

    return () => clearInterval(interval);
  }, [playlist, selectedTrackIds]);

  if (!playlist) return null;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Status Header */}
      <div className="text-center space-y-2">
        {isCompleted ? (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 animate-bounce">
            <CheckCircle2 className="h-8 w-8" />
          </div>
        ) : (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <RefreshCw className="h-8 w-8 animate-spin" />
          </div>
        )}

        <h2 className="text-2xl font-bold text-white">
          {isCompleted ? 'Playlist Transferred Successfully!' : 'Migrating to India Music Service...'}
        </h2>
        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          {isCompleted
            ? `Transferred ${totalTracks} Indian tracks to ${
                targetProvider === 'youtube_music' ? 'YouTube Music' : 'Prime Music'
              } with high accuracy.`
            : `Synchronizing "${playlist.name}"... Do not close this window.`}
        </p>
      </div>

      {/* Progress Card */}
      <div className="rounded-2xl glass-card p-6 border border-zinc-800/80 space-y-4">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="text-zinc-300">
            Progress: {currentTrackIndex} / {totalTracks} tracks
          </span>
          <span className="text-emerald-400">{progress}%</span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-3 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Live log box */}
        <div className="rounded-xl bg-zinc-950/80 p-3.5 border border-zinc-800/80 font-mono text-xs space-y-1.5 h-36 overflow-y-auto">
          {logs.length === 0 && (
            <div className="text-zinc-500">Initializing connection to music service...</div>
          )}
          {logs.map((log, i) => (
            <div
              key={i}
              className={`truncate ${
                i === 0 ? 'text-emerald-400 font-bold' : 'text-zinc-400'
              }`}
            >
              {log}
            </div>
          ))}
        </div>
      </div>

      {/* Celebration Shareable Card upon completion */}
      {isCompleted && (
        <div className="rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-emerald-950/40 p-6 border border-emerald-500/30 shadow-2xl space-y-4 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={playlist.artwork}
                alt={playlist.name}
                className="h-16 w-16 rounded-xl object-cover border border-zinc-700"
              />
              <div>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  READY TO PLAY IN INDIA
                </span>
                <h3 className="font-bold text-base text-white mt-1">
                  {playlist.name} {selectedTrackIds.length < playlist.tracks.length ? '(Custom Subset)' : ''}
                </h3>
                <p className="text-xs text-zinc-400">
                  {totalTracks} tracks transferred • 98.4% Match Accuracy
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={
                  targetProvider === 'youtube_music'
                    ? 'https://music.youtube.com'
                    : 'https://music.amazon.in'
                }
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-xl bg-red-600/90 hover:bg-red-500 px-4 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <span>Open in {targetProvider === 'youtube_music' ? 'YouTube Music' : 'Prime Music'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Sync badge */}
          {isRecurringSync && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-emerald-300">
                <Clock className="h-4 w-4 text-emerald-400" />
                <span>
                  <strong>Recurring Auto-Sync Enabled:</strong> This playlist will automatically check and add new Spotify songs every {syncFrequency}.
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Footer */}
      {isCompleted && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-zinc-800/80">
          <button
            onClick={onReset}
            className="rounded-xl bg-zinc-800 hover:bg-zinc-700 px-6 py-3 font-semibold text-sm text-zinc-200 transition-colors"
          >
            Transfer Another Playlist
          </button>

          <button
            onClick={onViewDashboard}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3 font-bold text-sm text-white shadow-lg shadow-emerald-500/25 hover:scale-[1.02] transition-all"
          >
            <span>View Saved Transfers & Auto-Syncs</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
