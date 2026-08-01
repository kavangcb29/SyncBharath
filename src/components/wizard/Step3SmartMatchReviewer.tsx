"use client";

import React, { useState, useMemo } from 'react';
import { INDIAN_PLAYLISTS_DATA, PlaylistTrackItem, getPlaylistById } from '@/data/indianPlaylists';
import { evaluateIndianTrackMatch, MatchCandidate, ConfidenceTier } from '@/core/matching/scorer';
import { useAuth } from '@/core/auth/AuthContext';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  RefreshCw,
  PlayCircle,
  Radio,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';

interface Step3Props {
  selectedPlaylistId: string | null;
  selectedTrackIds: string[];
  targetProvider: 'youtube_music' | 'prime_music';
  onPrev: () => void;
  onNext: () => void;
  onOpenMonetizationModal: () => void;
  customTrackSelections: Record<string, MatchCandidate>;
  setCustomTrackSelections: React.Dispatch<React.SetStateAction<Record<string, MatchCandidate>>>;
}

export const Step3SmartMatchReviewer: React.FC<Step3Props> = ({
  selectedPlaylistId,
  selectedTrackIds,
  targetProvider,
  onPrev,
  onNext,
  onOpenMonetizationModal,
  customTrackSelections,
  setCustomTrackSelections,
}) => {
  const { subscription } = useAuth();
  const [filterTier, setFilterTier] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [openSwapTrackId, setOpenSwapTrackId] = useState<string | null>(null);

  const playlist = useMemo(
    () => (selectedPlaylistId ? getPlaylistById(selectedPlaylistId) : undefined),
    [selectedPlaylistId]
  );

  // Compute matched tracks with user overrides AND filter by user's custom track selection
  const tracksWithMatches = useMemo(() => {
    if (!playlist) return [];
    const selectedSubset = playlist.tracks.filter((t) =>
      selectedTrackIds.includes(t.id)
    );
    return selectedSubset.map((item) => {
      const customCandidate = customTrackSelections[item.id];
      if (customCandidate) {
        // Re-evaluate score for custom candidate
        const evaluated = evaluateIndianTrackMatch(
          item.spotifyTrack.title,
          item.spotifyTrack.artist,
          item.spotifyTrack.durationSeconds,
          item.spotifyTrack.id,
          [customCandidate, ...item.alternatives]
        );
        return {
          ...item,
          matchedCandidate: customCandidate,
          confidenceScore: evaluated.score,
          confidenceTier: evaluated.tier,
          reasons: [...evaluated.reasons, 'User Custom Selection'],
        };
      }
      return item;
    });
  }, [playlist, selectedTrackIds, customTrackSelections]);

  const counts = useMemo(() => {
    let high = 0;
    let medium = 0;
    let low = 0;
    for (const t of tracksWithMatches) {
      if (t.confidenceTier === 'high') high++;
      else if (t.confidenceTier === 'medium') medium++;
      else low++;
    }
    return { high, medium, low, total: tracksWithMatches.length };
  }, [tracksWithMatches]);

  const filteredTracks = useMemo(() => {
    if (filterTier === 'all') return tracksWithMatches;
    return tracksWithMatches.filter((t) => t.confidenceTier === filterTier);
  }, [tracksWithMatches, filterTier]);

  if (!playlist) return null;

  const handleSwapCandidate = (trackItemId: string, candidate: MatchCandidate) => {
    setCustomTrackSelections((prev) => ({
      ...prev,
      [trackItemId]: candidate,
    }));
    setOpenSwapTrackId(null);
  };

  const handleStartTransferClick = () => {
    // Monetization check: Free limit is 50 tracks
    if (!subscription.isPro && subscription.singlePassesAvailable === 0) {
      if (counts.total + subscription.freeTracksUsed > subscription.freeTracksLimit) {
        // Exceeds free limit -> trigger Razorpay UPI Modal!
        onOpenMonetizationModal();
        return;
      }
    }
    onNext();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner: Indian Music Smart Matcher Explanation */}
      <div className="rounded-2xl glass-card p-5 border border-zinc-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              <h3 className="font-bold text-base text-white">
                Indian Music AI Match Reviewer
              </h3>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                {counts.total} Tracks {selectedTrackIds.length < playlist.tracks.length ? '(Custom Subset)' : ''}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Our engine automatically cleans Bollywood movie names, lyric tags & record label noise. Review Medium or Low confidence matches below and 1-click swap any alternative version.
            </p>
          </div>

          {/* Target provider pill */}
          <div className="flex items-center gap-2 rounded-xl bg-zinc-800/80 border border-zinc-700/80 px-3 py-2 shrink-0">
            {targetProvider === 'youtube_music' ? (
              <>
                <PlayCircle className="h-4 w-4 text-red-500" />
                <span className="text-xs font-bold text-white">YouTube Music India</span>
              </>
            ) : (
              <>
                <Radio className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-bold text-white">Prime Music India</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Confidence Tiers Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/60 p-2 rounded-xl border border-zinc-800/80">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterTier('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              filterTier === 'all'
                ? 'bg-zinc-700 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            All Tracks ({counts.total})
          </button>
          <button
            onClick={() => setFilterTier('high')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              filterTier === 'high'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>High Confidence ({counts.high})</span>
          </button>
          <button
            onClick={() => setFilterTier('medium')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              filterTier === 'medium'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            <span>Review Suggested ({counts.medium})</span>
          </button>
          <button
            onClick={() => setFilterTier('low')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              filterTier === 'low'
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 text-red-400" />
            <span>Manual Selection ({counts.low})</span>
          </button>
        </div>

        <div className="text-xs text-zinc-400 font-medium px-2">
          Average Confidence:{' '}
          <span className="text-emerald-400 font-bold">
            {Math.round(
              tracksWithMatches.reduce((acc, t) => acc + t.confidenceScore, 0) /
                (counts.total || 1)
            )}
            %
          </span>
        </div>
      </div>

      {/* Tracks Match List */}
      <div className="space-y-3">
        {filteredTracks.map((item) => {
          const isSwapOpen = openSwapTrackId === item.id;

          const tierBg =
            item.confidenceTier === 'high'
              ? 'border-emerald-500/30 bg-emerald-500/5'
              : item.confidenceTier === 'medium'
              ? 'border-amber-500/40 bg-amber-500/10'
              : 'border-red-500/40 bg-red-500/10';

          const tierBadge =
            item.confidenceTier === 'high' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="h-3 w-3" /> {item.confidenceScore}% High
              </span>
            ) : item.confidenceTier === 'medium' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30">
                <AlertTriangle className="h-3 w-3" /> {item.confidenceScore}% Review Suggested
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400 border border-red-500/30">
                <HelpCircle className="h-3 w-3" /> {item.confidenceScore}% Low Confidence
              </span>
            );

          return (
            <div
              key={item.id}
              className={`relative rounded-xl p-4 border transition-all ${tierBg} hover:border-zinc-700`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Left: Spotify Source Track */}
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <img
                    src={item.spotifyTrack.artwork}
                    alt={item.spotifyTrack.title}
                    className="h-12 w-12 rounded-lg object-cover bg-zinc-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-zinc-500">Spotify</span>
                      {tierBadge}
                    </div>
                    <div className="font-bold text-sm text-white truncate">
                      {item.spotifyTrack.title}
                    </div>
                    <div className="text-xs text-zinc-400 truncate">
                      {item.spotifyTrack.artist} • {item.spotifyTrack.album}
                    </div>
                  </div>
                </div>

                {/* Arrow Divider */}
                <div className="hidden lg:flex items-center justify-center text-zinc-600 px-2">
                  <ArrowRight className="h-5 w-5" />
                </div>

                {/* Right: Matched Target Candidate */}
                <div className="flex items-center justify-between lg:justify-end gap-3 flex-1 min-w-0">
                  <div className="min-w-0 text-left lg:text-right">
                    <div className="flex items-center lg:justify-end gap-1.5">
                      <span className="text-[10px] uppercase font-bold text-zinc-500">
                        {targetProvider === 'youtube_music' ? 'YouTube Music' : 'Prime Music'}
                      </span>
                      {item.matchedCandidate.isOfficial && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[9px] font-bold text-emerald-400">
                          OFFICIAL LABEL
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-sm text-white truncate">
                      {item.matchedCandidate.title}
                    </div>
                    <div className="text-xs text-zinc-400 truncate">
                      {item.matchedCandidate.artist}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">
                      {item.reasons.join(' • ')}
                    </div>
                  </div>

                  {/* Swap button */}
                  {item.alternatives.length > 0 && (
                    <button
                      onClick={() =>
                        setOpenSwapTrackId(isSwapOpen ? null : item.id)
                      }
                      className="flex items-center gap-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 text-xs font-bold text-zinc-300 transition-colors shrink-0 border border-zinc-700/80"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Swap</span>
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Swap Dropdown Drawer */}
              {isSwapOpen && item.alternatives.length > 0 && (
                <div className="mt-4 pt-3 border-t border-zinc-700/80 space-y-2 animate-fadeIn">
                  <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                    Select Alternative Track on {targetProvider === 'youtube_music' ? 'YouTube Music' : 'Prime Music'}:
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {item.alternatives.map((alt) => (
                      <div
                        key={alt.id}
                        onClick={() => handleSwapCandidate(item.id, alt)}
                        className="flex items-center justify-between rounded-lg p-2.5 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 cursor-pointer transition-all"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-white truncate">
                              {alt.title}
                            </span>
                            {alt.isOfficial && (
                              <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-400">
                                Official
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-400 truncate">
                            {alt.artist} • {Math.floor(alt.durationSeconds / 60)}:
                            {String(alt.durationSeconds % 60).padStart(2, '0')} min
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-400 shrink-0">
                          Select →
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Footer with Monetization Alert */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-zinc-800/80">
        <button
          onClick={onPrev}
          className="flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Target Selection</span>
        </button>

        <div className="flex items-center gap-3">
          {!subscription.isPro && counts.total + subscription.freeTracksUsed > subscription.freeTracksLimit && (
            <span className="text-xs font-semibold text-amber-400">
              Exceeds free limit ({subscription.freeTracksLimit} tracks) • UPI pass required
            </span>
          )}
          <button
            onClick={handleStartTransferClick}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3 font-bold text-sm text-white shadow-lg shadow-emerald-500/25 hover:scale-[1.02] transition-all"
          >
            <Sparkles className="h-4 w-4" />
            <span>Start Transfer ({counts.total} Tracks)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
