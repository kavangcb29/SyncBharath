"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/core/auth/AuthContext';
import { ArrowLeft, ArrowRight, RefreshCw, ShieldCheck, Zap, PlayCircle, Radio, Plus, Check, LogOut, Music } from 'lucide-react';

interface Step2Props {
  targetProvider: 'youtube_music' | 'prime_music';
  setTargetProvider: (provider: 'youtube_music' | 'prime_music') => void;
  isRecurringSync: boolean;
  setIsRecurringSync: (val: boolean) => void;
  syncFrequency: 'daily' | 'weekly';
  setSyncFrequency: (freq: 'daily' | 'weekly') => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Step2TargetSelection: React.FC<Step2Props> = ({
  targetProvider,
  setTargetProvider,
  isRecurringSync,
  setIsRecurringSync,
  syncFrequency,
  setSyncFrequency,
  onPrev,
  onNext,
}) => {
  const searchParams = useSearchParams();
  const { user, openLoginModal, connectedAccounts, connectAccount } = useAuth();
  const [googleEmail, setGoogleEmail] = useState<string>('kavan.india@gmail.com');
  const [targetPlaylistTitle, setTargetPlaylistTitle] = useState<string>('Synced Indian Playlist (Spotify -> YT Music)');
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(true);

  // Check URL params for Google OAuth return or localStorage
  useEffect(() => {
    const isYtConnected = searchParams.get('youtube_connected') === '1';
    const token = searchParams.get('google_token');
    const emailParam = searchParams.get('google_email');
    const nameParam = searchParams.get('google_name');

    if (isYtConnected || token) {
      if (typeof window !== 'undefined') {
        try {
          if (token) localStorage.setItem('google_live_token', token);
          if (emailParam) localStorage.setItem('google_live_email', emailParam);
          if (nameParam) localStorage.setItem('google_live_name', nameParam);
        } catch {}
      }
      const emailToUse = emailParam || 'kavan.india@gmail.com';
      setGoogleEmail(emailToUse);
      connectAccount('youtube_music', emailToUse);
    } else if (typeof window !== 'undefined') {
      const savedEmail = localStorage.getItem('google_live_email');
      const savedToken = localStorage.getItem('google_live_token');
      if (savedEmail || savedToken) {
        setGoogleEmail(savedEmail || 'kavan.india@gmail.com');
        connectAccount('youtube_music', savedEmail || 'kavan.india@gmail.com');
      }
    }
  }, [searchParams, connectAccount]);

  const isTargetConnected = connectedAccounts.some(
    (a) => a.provider === targetProvider && a.status === 'connected'
  );

  const handleConnectGoogle = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.location.href = '/api/auth/google/login';
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Target Platform Selection Cards */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-white">Choose Target Music Service</h2>
        <p className="text-xs text-zinc-400">
          Where would you like to transfer or synchronize your Spotify playlist?
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* YouTube Music */}
          <div
            onClick={() => setTargetProvider('youtube_music')}
            className={`cursor-pointer rounded-2xl p-5 border transition-all ${
              targetProvider === 'youtube_music'
                ? 'border-red-500 bg-red-500/10 shadow-lg glow-ytmusic'
                : 'border-zinc-800/80 glass-card glass-card-hover'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/20 border border-red-500/40">
                <PlayCircle className="h-6 w-6 text-red-500" />
              </div>
              <span className="rounded-full bg-red-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-red-400">
                RECOMMENDED IN INDIA
              </span>
            </div>

            <h3 className="font-bold text-base text-white">YouTube Music</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Supports official T-Series, Sony Music & Zee Music videos, plus rare regional Bollywood remixes & Lofi audio.
            </p>

            {/* Google OAuth & Target Playlist Selector */}
            <div className="mt-4 pt-3 border-t border-zinc-800/80">
              {connectedAccounts.some((a) => a.provider === 'youtube_music' && a.status === 'connected') ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <ShieldCheck className="h-4 w-4" /> Google Auth: {googleEmail}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (typeof window !== 'undefined') {
                          localStorage.removeItem('google_live_token');
                          localStorage.removeItem('google_live_email');
                        }
                        handleConnectGoogle(e);
                      }}
                      className="text-[10px] text-zinc-400 hover:text-white underline transition-colors"
                    >
                      Switch Account
                    </button>
                  </div>

                  {/* Target Playlist Title Input */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                      <span className="flex items-center gap-1.5">
                        <Music className="h-3.5 w-3.5 text-red-400" />
                        Target YouTube Music Playlist:
                      </span>
                      <span className="text-[10px] text-emerald-400 font-bold">Auto-Create</span>
                    </div>
                    <input
                      type="text"
                      value={targetPlaylistTitle}
                      onChange={(e) => setTargetPlaylistTitle(e.target.value)}
                      placeholder="e.g. My Bollywood Hits (From Spotify)"
                      className="w-full rounded-lg bg-zinc-950 border border-zinc-700/80 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                    <p className="text-[10px] text-zinc-400">
                      All selected songs will be synchronized to this YouTube Music playlist.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-400">Link Google Account to create target playlist</span>
                  <button
                    onClick={handleConnectGoogle}
                    className="rounded-lg bg-red-500/20 hover:bg-red-500/30 px-3 py-1.5 text-xs font-bold text-red-400 border border-red-500/30 transition-colors flex items-center gap-1.5"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>Connect YT Music</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Amazon Prime Music */}
          <div
            onClick={() => setTargetProvider('prime_music')}
            className={`cursor-pointer rounded-2xl p-5 border transition-all ${
              targetProvider === 'prime_music'
                ? 'border-cyan-500 bg-cyan-500/10 shadow-lg glow-prime'
                : 'border-zinc-800/80 glass-card glass-card-hover'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-500/40">
                <Radio className="h-6 w-6 text-cyan-400" />
              </div>
              <span className="rounded-full bg-cyan-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                PRIME INCLUDED
              </span>
            </div>

            <h3 className="font-bold text-base text-white">Amazon Prime Music</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Ideal for Amazon Prime subscribers in India. Uses our automated Prime Music bridge & shareable export format.
            </p>

            <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between">
              {connectedAccounts.some((a) => a.provider === 'prime_music') ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <ShieldCheck className="h-4 w-4" /> Prime Music Connected
                </span>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    connectAccount('prime_music', 'kavan.india@gmail.com');
                  }}
                  className="rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 px-3 py-1.5 text-xs font-bold text-cyan-400 border border-cyan-500/30 transition-colors"
                >
                  Connect Prime Music
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Mode: One-Time vs Recurring Auto-Sync */}
      <div className="rounded-2xl glass-card p-5 border border-zinc-800/80 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-white">Transfer & Sync Mode</h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Choose whether to transfer once or keep playlists automatically synchronized over time.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* One-Time Transfer */}
          <div
            onClick={() => setIsRecurringSync(false)}
            className={`cursor-pointer rounded-xl p-4 border transition-all ${
              !isRecurringSync
                ? 'border-emerald-500 bg-emerald-500/10 text-white'
                : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:bg-zinc-800/60'
            }`}
          >
            <div className="flex items-center gap-2.5 font-bold text-sm">
              <Zap className="h-4 w-4 text-emerald-400" />
              <span>One-Time Migration</span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Transfers all existing songs right now. Ideal for a quick switch to YouTube Music.
            </p>
          </div>

          {/* Auto-Sync */}
          <div
            onClick={() => {
              if (!user) {
                openLoginModal();
                return;
              }
              setIsRecurringSync(true);
            }}
            className={`cursor-pointer rounded-xl p-4 border transition-all ${
              isRecurringSync
                ? 'border-emerald-500 bg-emerald-500/10 text-white'
                : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:bg-zinc-800/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 font-bold text-sm">
                <RefreshCw className="h-4 w-4 text-emerald-400" />
                <span>Recurring Auto-Sync</span>
              </div>
              {!user && (
                <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-bold text-blue-400">
                  Google Auth Required
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Automatically sync new tracks added to Spotify in the background (Pro or UPI Single Pass).
            </p>
          </div>
        </div>

        {/* Sync frequency selector if recurring is active */}
        {isRecurringSync && (
          <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between animate-fadeIn">
            <span className="text-xs font-semibold text-zinc-300">Sync Schedule Frequency:</span>
            <div className="flex gap-2">
              {(['daily', 'weekly'] as const).map((freq) => (
                <button
                  key={freq}
                  onClick={() => setSyncFrequency(freq)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold uppercase transition-all ${
                    syncFrequency === freq
                      ? 'bg-emerald-500 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-800/80">
        <button
          onClick={onPrev}
          className="flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Playlists</span>
        </button>

        <button
          onClick={onNext}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3 font-bold text-sm text-white shadow-lg shadow-emerald-500/25 hover:scale-[1.02] transition-all"
        >
          <span>Next: Run Indian Music AI Matcher</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
