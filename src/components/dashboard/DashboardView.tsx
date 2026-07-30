"use client";

import React from 'react';
import { useAuth } from '@/core/auth/AuthContext';
import {
  History,
  RefreshCw,
  Sparkles,
  PlayCircle,
  Radio,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface DashboardViewProps {
  onStartNewTransfer: () => void;
  onOpenMonetizationModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onStartNewTransfer,
  onOpenMonetizationModal,
}) => {
  const { user, savedTransfers, subscription, toggleRecurringSync, openLoginModal } = useAuth();

  const totalTracksTransferred = savedTransfers.reduce((acc, t) => acc + t.trackCount, 0);
  const activeSyncsCount = savedTransfers.filter((t) => t.isRecurringSync).length;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Dashboard Top Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Transferred */}
        <div className="rounded-2xl glass-card p-5 border border-zinc-800/80">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Playlists Transferred</span>
            <History className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{savedTransfers.length}</div>
          <p className="text-xs text-zinc-400 mt-1">Across YouTube Music & Prime Music</p>
        </div>

        {/* Card 2: Total Songs */}
        <div className="rounded-2xl glass-card p-5 border border-zinc-800/80">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Songs Migrated</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{totalTracksTransferred}</div>
          <p className="text-xs text-zinc-400 mt-1">Bollywood, Punjabi & Regional tracks</p>
        </div>

        {/* Card 3: Active Auto-Syncs */}
        <div className="rounded-2xl glass-card p-5 border border-zinc-800/80">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Recurring Auto-Syncs</span>
            <RefreshCw className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{activeSyncsCount}</div>
          <p className="text-xs text-zinc-400 mt-1">Background automatic daily/weekly sync</p>
        </div>

        {/* Card 4: Monetization & Quota */}
        <div 
          onClick={onOpenMonetizationModal}
          className="rounded-2xl glass-card p-5 border border-zinc-800/80 cursor-pointer hover:border-emerald-500/50 transition-all group"
        >
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Current Plan</span>
            <Sparkles className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-xl font-extrabold text-white flex items-center gap-1.5">
            {subscription.isPro ? (
              <span className="text-amber-400">Pro Unlimited</span>
            ) : (
              <span>Free Starter</span>
            )}
          </div>
          <p className="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1">
            <span>Upgrade with Razorpay UPI →</span>
          </p>
        </div>
      </div>

      {/* Main Transfers History & Auto-Sync Management */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Saved Transfers & Recurring Syncs</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Manage your connected Indian playlists and configure automatic background synchronization.
            </p>
          </div>

          <button
            onClick={onStartNewTransfer}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:scale-[1.02] transition-all self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>New Playlist Transfer</span>
          </button>
        </div>

        {!user ? (
          <div className="rounded-2xl bg-zinc-900/60 p-8 border border-zinc-800/80 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="max-w-md mx-auto">
              <h3 className="font-bold text-base text-white">Sign in with Google to Sync Across Devices</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Connecting your Google account lets you save playlist history, run daily auto-sync in the cloud, and keep your UPI transaction records safe.
              </p>
            </div>
            <button
              onClick={openLoginModal}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-500 transition-colors"
            >
              Sign in with Google
            </button>
          </div>
        ) : savedTransfers.length === 0 ? (
          <div className="rounded-2xl glass-card p-12 text-center text-zinc-400">
            No playlist transfers found yet. Click &quot;New Playlist Transfer&quot; to begin!
          </div>
        ) : (
          <div className="space-y-3">
            {savedTransfers.map((transfer) => {
              const isYT = transfer.targetProvider === 'youtube_music';

              return (
                <div
                  key={transfer.id}
                  className="rounded-2xl glass-card p-5 border border-zinc-800/80 hover:border-zinc-700 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Left: Playlist & Stats */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Spotify ➔ {isYT ? 'YouTube Music' : 'Prime Music'}
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        • {new Date(transfer.transferredAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-white truncate">
                      {transfer.sourcePlaylistName}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-zinc-400">
                      <span>
                        <strong className="text-white">{transfer.trackCount}</strong> Tracks
                      </span>
                      <span>
                        <strong className="text-emerald-400">{transfer.highConfidenceCount}</strong> High Confidence
                      </span>
                      {transfer.mediumConfidenceCount > 0 && (
                        <span>
                          <strong className="text-amber-400">{transfer.mediumConfidenceCount}</strong> Reviewed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Target Badge & Recurring Sync Toggle */}
                  <div className="flex flex-wrap items-center gap-3 justify-between lg:justify-end shrink-0">
                    <div className="flex items-center gap-2 rounded-xl bg-zinc-900/80 border border-zinc-800 px-3.5 py-2">
                      {isYT ? (
                        <>
                          <PlayCircle className="h-4 w-4 text-red-500" />
                          <span className="text-xs font-bold text-white">YT Music</span>
                        </>
                      ) : (
                        <>
                          <Radio className="h-4 w-4 text-cyan-400" />
                          <span className="text-xs font-bold text-white">Prime Music</span>
                        </>
                      )}
                    </div>

                    {/* Auto Sync Toggle Button */}
                    <button
                      onClick={() =>
                        toggleRecurringSync(
                          transfer.id,
                          transfer.syncFrequency === 'daily' ? 'weekly' : 'daily'
                        )
                      }
                      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all border ${
                        transfer.isRecurringSync
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-white'
                      }`}
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${
                          transfer.isRecurringSync ? 'animate-spin' : ''
                        }`}
                        style={{ animationDuration: '8s' }}
                      />
                      <span>
                        {transfer.isRecurringSync
                          ? `Auto-Sync: ${transfer.syncFrequency?.toUpperCase()}`
                          : 'Auto-Sync: OFF'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
