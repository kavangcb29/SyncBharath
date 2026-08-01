"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { INDIAN_PLAYLISTS_DATA, IndianPlaylist, PlaylistTrackItem } from '@/data/indianPlaylists';
import { useAuth } from '@/core/auth/AuthContext';
import {
  Music,
  Search,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Disc,
  CheckSquare,
  Square,
  SlidersHorizontal,
  Sparkles,
  X,
  RefreshCw,
  ExternalLink,
  Zap,
} from 'lucide-react';

interface Step1Props {
  selectedPlaylistId: string | null;
  onSelectPlaylist: (playlistId: string) => void;
  selectedTrackIds: string[];
  onSelectTracks: (ids: string[]) => void;
  onNext: () => void;
}

export const Step1SourceSelection: React.FC<Step1Props> = ({
  selectedPlaylistId,
  onSelectPlaylist,
  selectedTrackIds,
  onSelectTracks,
  onNext,
}) => {
  const { connectedAccounts, connectAccount } = useAuth();
  const [playlistSearchQuery, setPlaylistSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [trackSearchQuery, setTrackSearchQuery] = useState('');

  // Live Spotify API State
  const [isLiveApiMode, setIsLiveApiMode] = useState(false);
  const [liveToken, setLiveToken] = useState<string | null>(null);
  const [livePlaylists, setLivePlaylists] = useState<IndianPlaylist[]>([]);
  const [isLoadingLivePlaylists, setIsLoadingLivePlaylists] = useState(false);
  const [isLoadingLiveTracks, setIsLoadingLiveTracks] = useState(false);
  const [liveTracksCache, setLiveTracksCache] = useState<Record<string, PlaylistTrackItem[]>>({});
  const [liveSpotifyEmail, setLiveSpotifyEmail] = useState<string | null>(null);
  const [liveSpotifyName, setLiveSpotifyName] = useState<string | null>(null);

  const searchParams = useSearchParams();

  // Detect OAuth Callback parameters on mount & restore from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isConnected = searchParams?.get('spotify_connected');
    const token = searchParams?.get('spotify_token');
    const email = searchParams?.get('spotify_email');
    const name = searchParams?.get('spotify_name');

    if (isConnected === '1' && token) {
      console.log('[SyncBharat] Spotify Connected via URL! Token:', token.slice(0, 10));
      localStorage.setItem('spotify_live_token', token);
      if (email) localStorage.setItem('spotify_live_email', email);
      if (name) localStorage.setItem('spotify_live_name', name);

      setIsLiveApiMode(true);
      setLiveToken(token);
      if (email) setLiveSpotifyEmail(email);
      if (name) setLiveSpotifyName(name);

      connectAccount('spotify', email || 'Spotify India User');
      fetchLivePlaylists(token);
      return;
    }

    // Restore from localStorage if already connected earlier
    const storedToken = localStorage.getItem('spotify_live_token');
    const storedEmail = localStorage.getItem('spotify_live_email');
    const storedName = localStorage.getItem('spotify_live_name');

    if (storedToken && !isLiveApiMode) {
      console.log('[SyncBharat] Restoring Spotify Live API session from localStorage!');
      setIsLiveApiMode(true);
      setLiveToken(storedToken);
      if (storedEmail) setLiveSpotifyEmail(storedEmail);
      if (storedName) setLiveSpotifyName(storedName);
      connectAccount('spotify', storedEmail || 'Spotify India User');
      fetchLivePlaylists(storedToken);
    }
  }, [searchParams, isLiveApiMode]);

  const fetchTracksForPlaylist = async (playlistId: string, tokenToUse?: string) => {
    const activeToken = tokenToUse || liveToken;
    if (!activeToken) return;

    if (liveTracksCache[playlistId]) {
      const tracks = liveTracksCache[playlistId];
      onSelectTracks(tracks.map((t) => t.id));
      return;
    }

    setIsLoadingLiveTracks(true);
    try {
      const res = await fetch(`/api/spotify/playlists/${playlistId}/tracks`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      if (data.tracks && Array.isArray(data.tracks)) {
        setLiveTracksCache((prev) => {
          const next = { ...prev, [playlistId]: data.tracks };
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem('cached_live_tracks', JSON.stringify(next));
            } catch {}
          }
          return next;
        });
        onSelectTracks(data.tracks.map((t: PlaylistTrackItem) => t.id));
      }
    } catch (err) {
      console.error('Failed to load live tracks:', err);
    } finally {
      setIsLoadingLiveTracks(false);
    }
  };

  const fetchLivePlaylists = async (token: string) => {
    setIsLoadingLivePlaylists(true);
    try {
      const res = await fetch('/api/spotify/playlists', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.playlists && data.playlists.length > 0) {
        setLivePlaylists(data.playlists);
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('cached_live_playlists', JSON.stringify(data.playlists));
          } catch {}
        }
        const firstId = data.playlists[0].id;
        onSelectPlaylist(firstId);
        fetchTracksForPlaylist(firstId, token);
      }
    } catch (err) {
      console.error('Failed to load live playlists:', err);
    } finally {
      setIsLoadingLivePlaylists(false);
    }
  };

  const handlePlaylistClick = async (playlistId: string) => {
    onSelectPlaylist(playlistId);

    if (isLiveApiMode && liveToken) {
      fetchTracksForPlaylist(playlistId, liveToken);
    } else {
      const pl = INDIAN_PLAYLISTS_DATA.find((p) => p.id === playlistId);
      if (pl) {
        onSelectTracks(pl.tracks.map((t) => t.id));
      }
    }
  };

  const isSpotifyConnected =
    isLiveApiMode ||
    connectedAccounts.some((a) => a.provider === 'spotify' && a.status === 'connected');

  const categories = ['All', 'Bollywood', 'Punjabi', 'South Indian', 'Lofi / Indie'];

  const availablePlaylists = isLiveApiMode ? livePlaylists : INDIAN_PLAYLISTS_DATA;

  const filteredPlaylists = availablePlaylists.filter((pl) => {
    const matchesCategory =
      selectedCategory === 'All' || pl.category === selectedCategory;
    const matchesSearch =
      pl.name.toLowerCase().includes(playlistSearchQuery.toLowerCase()) ||
      pl.description.toLowerCase().includes(playlistSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const selectedPlaylist = availablePlaylists.find(
    (p) => p.id === selectedPlaylistId
  );

  // Tracks for the selected playlist
  const currentPlaylistTracks: PlaylistTrackItem[] = isLiveApiMode && selectedPlaylistId
    ? liveTracksCache[selectedPlaylistId] || []
    : selectedPlaylist?.tracks || [];

  const filteredTracks = currentPlaylistTracks.filter((item) => {
    const query = trackSearchQuery.toLowerCase();
    return (
      item.spotifyTrack.title.toLowerCase().includes(query) ||
      item.spotifyTrack.artist.toLowerCase().includes(query) ||
      item.spotifyTrack.album.toLowerCase().includes(query)
    );
  });

  const toggleTrackSelection = (trackId: string) => {
    if (selectedTrackIds.includes(trackId)) {
      onSelectTracks(selectedTrackIds.filter((id) => id !== trackId));
    } else {
      onSelectTracks([...selectedTrackIds, trackId]);
    }
  };

  const handleSelectAll = () => {
    if (currentPlaylistTracks.length > 0) {
      onSelectTracks(currentPlaylistTracks.map((t) => t.id));
    }
  };

  const handleDeselectAll = () => {
    onSelectTracks([]);
  };

  const handleSelectTopN = (n: number) => {
    if (currentPlaylistTracks.length > 0) {
      onSelectTracks(currentPlaylistTracks.slice(0, n).map((t) => t.id));
    }
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Source Connection Status Card with Live Spotify OAuth option */}
      <div className="rounded-2xl glass-card p-5 border border-zinc-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <Disc className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">Source: Spotify India</h3>
                {isLiveApiMode ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-400 border border-emerald-500/40">
                    <Zap className="h-3 w-3" /> Live Spotify API Connected
                  </span>
                ) : isSpotifyConnected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
                    <ShieldCheck className="h-3 w-3" /> Demo Catalog Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[11px] font-bold text-red-400">
                    Not Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {isLiveApiMode
                  ? `Synced with your personal Spotify account (${liveSpotifyEmail || 'Verified'})`
                  : 'Connect your Spotify account via OAuth 2.0 or test with Indian Bollywood catalog'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live OAuth Login Button */}
            {!isLiveApiMode && (
              <a
                href="/api/auth/spotify/login"
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 transition-all"
              >
                <span>Connect Live Spotify</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {/* Demo Catalog Toggle */}
            {!isSpotifyConnected && !isLiveApiMode && (
              <button
                onClick={() => connectAccount('spotify', 'user.india@gmail.com')}
                className="rounded-xl bg-zinc-800 hover:bg-zinc-700 px-4 py-2.5 text-xs font-semibold text-zinc-300 border border-zinc-700 transition-all"
              >
                Use Demo Catalog
              </button>
            )}

            {isLiveApiMode && (
              <button
                onClick={() => {
                  localStorage.removeItem('spotify_live_token');
                  localStorage.removeItem('spotify_live_email');
                  localStorage.removeItem('spotify_live_name');
                  setIsLiveApiMode(false);
                  setLiveToken(null);
                  setLivePlaylists([]);
                }}
                className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
              >
                Disconnect
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Playlist Selector Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>1. Select a Playlist</span>
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-400">
              {isLoadingLivePlaylists ? 'Loading from Spotify...' : `${filteredPlaylists.length} Available`}
            </span>
          </h2>

          {/* Category Pill Filters */}
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar for Playlists */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search Bollywood, Punjabi, Arijit Singh, AR Rahman..."
            value={playlistSearchQuery}
            onChange={(e) => setPlaylistSearchQuery(e.target.value)}
            className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/80 transition-colors"
          />
        </div>

        {/* Playlists Grid */}
        {isLoadingLivePlaylists ? (
          <div className="rounded-2xl bg-zinc-900/60 p-12 border border-zinc-800/80 text-center space-y-3">
            <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin mx-auto" />
            <div className="font-semibold text-sm text-white">Fetching Your Real Spotify Playlists...</div>
            <p className="text-xs text-zinc-400">Connecting to Spotify Web API v1</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredPlaylists.map((playlist) => {
              const isSelected = selectedPlaylistId === playlist.id;

              return (
                <div
                  key={playlist.id}
                  onClick={() => handlePlaylistClick(playlist.id)}
                  className={`group relative cursor-pointer rounded-2xl p-4 border transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10'
                      : 'border-zinc-800/80 glass-card glass-card-hover'
                  }`}
                >
                  {/* Category & Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="rounded-full bg-zinc-800/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 border border-zinc-700/50">
                      {playlist.category}
                    </span>
                    {isSelected && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-sm text-white line-clamp-1 group-hover:text-emerald-400 transition-colors">
                    {playlist.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2 min-h-[32px]">
                    {playlist.description}
                  </p>

                  {/* Footer stats */}
                  <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                    <span className="font-semibold text-zinc-300">
                      {liveTracksCache[playlist.id] ? liveTracksCache[playlist.id].length : (playlist.trackCount || playlist.tracks.length)} Tracks Available
                    </span>
                    <span>{playlist.totalDurationMin} mins</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CUSTOMIZABLE SONG PICKER / TRACK SELECTOR SECTION */}
      {selectedPlaylist && (
        <div className="rounded-2xl bg-gradient-to-br from-zinc-900/90 via-zinc-900 to-emerald-950/20 p-5 border border-emerald-500/40 shadow-xl space-y-4 animate-fadeIn">
          {/* Header of Song Picker */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
            <div>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-emerald-400" />
                <h3 className="font-bold text-base text-white">
                  2. Customize Songs to Transfer
                </h3>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                  {selectedTrackIds.length} of {currentPlaylistTracks.length} Selected
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Select specific songs (e.g. your 5 favorite hits) to transfer without cluttering your destination playlist.
              </p>
            </div>

            {/* Presets Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={handleSelectAll}
                className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors"
              >
                Select All
              </button>
              <button
                onClick={() => handleSelectTopN(5)}
                className="rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 px-3 py-1.5 text-xs font-bold text-emerald-300 transition-colors flex items-center gap-1"
              >
                <Sparkles className="h-3 w-3" />
                <span>Top 5 Only</span>
              </button>
              <button
                onClick={() => handleSelectTopN(3)}
                className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors"
              >
                Top 3 Only
              </button>
              <button
                onClick={handleDeselectAll}
                className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
              >
                Deselect All
              </button>
            </div>
          </div>

          {/* Song search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Filter songs by title, singer, or movie name..."
              value={trackSearchQuery}
              onChange={(e) => setTrackSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/80 border border-zinc-800 py-2 pl-10 pr-4 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Interactive Song Table */}
          {isLoadingLiveTracks ? (
            <div className="py-12 text-center text-zinc-400 space-y-2">
              <RefreshCw className="h-6 w-6 text-emerald-400 animate-spin mx-auto" />
              <div className="text-xs">Fetching tracks from Spotify Web API...</div>
            </div>
          ) : currentPlaylistTracks.length === 0 ? (
            <div className="py-8 text-center text-zinc-500 text-xs">
              No tracks found in this playlist.
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 overflow-hidden max-h-[380px] overflow-y-auto">
              <div className="divide-y divide-zinc-800/60">
                {filteredTracks.map((item, index) => {
                  const isChecked = selectedTrackIds.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleTrackSelection(item.id)}
                      className={`flex items-center justify-between p-3 cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-emerald-500/10 hover:bg-emerald-500/15'
                          : 'hover:bg-zinc-900/80'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Checkbox Icon */}
                        <div className="shrink-0 text-emerald-400">
                          {isChecked ? (
                            <CheckSquare className="h-5 w-5 fill-emerald-500/20" />
                          ) : (
                            <Square className="h-5 w-5 text-zinc-600" />
                          )}
                        </div>

                        {/* Index & Artwork */}
                        <span className="text-xs font-mono text-zinc-500 w-5 text-center shrink-0">
                          {index + 1}
                        </span>
                        {item.spotifyTrack.artwork ? (
                          <img
                            src={item.spotifyTrack.artwork}
                            alt={item.spotifyTrack.title}
                            className="h-10 w-10 rounded-lg object-cover bg-zinc-800 shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 text-zinc-500">
                            <Music className="h-5 w-5" />
                          </div>
                        )}

                        {/* Song Details */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-white truncate">
                              {item.spotifyTrack.title}
                            </span>
                            {isChecked && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400 uppercase">
                                Selected
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-zinc-400 truncate">
                            {item.spotifyTrack.artist} •{' '}
                            <span className="text-zinc-500">
                              {item.spotifyTrack.album}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Duration */}
                      <div className="text-xs font-mono text-zinc-400 shrink-0 pl-4">
                        {formatDuration(item.spotifyTrack.durationSeconds)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-800/80">
        <div className="text-xs text-zinc-400">
          {selectedPlaylistId ? (
            <div className="flex items-center gap-2">
              <span>
                Ready to transfer:{' '}
                <strong className="text-white">
                  {selectedTrackIds.length} of {currentPlaylistTracks.length} songs
                </strong>
              </span>
              {selectedTrackIds.length < currentPlaylistTracks.length && (
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  Custom Subset
                </span>
              )}
            </div>
          ) : (
            <span>Please select a playlist above to proceed</span>
          )}
        </div>

        <button
          onClick={onNext}
          disabled={!selectedPlaylistId || selectedTrackIds.length === 0 || !isSpotifyConnected}
          className={`flex items-center gap-2 rounded-xl px-6 py-3 font-bold text-sm transition-all ${
            selectedPlaylistId && selectedTrackIds.length > 0 && isSpotifyConnected
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25 hover:scale-[1.02]'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          <span>
            Next: Choose Destination ({selectedTrackIds.length} Songs)
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
