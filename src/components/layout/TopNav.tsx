"use client";

import React from 'react';
import { useAuth } from '@/core/auth/AuthContext';
import { Music, LogIn, LogOut, Sparkles, ShieldCheck, Zap, History } from 'lucide-react';

interface TopNavProps {
  activeTab: 'wizard' | 'dashboard';
  setActiveTab: (tab: 'wizard' | 'dashboard') => void;
  onOpenMonetizationModal: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ activeTab, setActiveTab, onOpenMonetizationModal }) => {
  const { user, openLoginModal, logout, subscription } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-900/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('wizard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Music className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-white tracking-tight">SyncBharat</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                INDIA FIRST
              </span>
            </div>
            <p className="text-xs text-zinc-400">Spotify ➔ YouTube Music & Prime Music</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden md:flex items-center gap-1 rounded-full bg-zinc-800/60 p-1 border border-zinc-700/50">
          <button
            onClick={() => setActiveTab('wizard')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              activeTab === 'wizard'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Zap className="h-4 w-4" />
            <span>Transfer Wizard</span>
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Saved Transfers & Auto-Sync</span>
          </button>
        </div>

        {/* User Status & Monetization badge */}
        <div className="flex items-center gap-3">
          {/* Quota / Pro Badge */}
          <div 
            onClick={onOpenMonetizationModal}
            className="cursor-pointer flex items-center gap-2 rounded-full bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 px-3 py-1.5 transition-all group"
          >
            {subscription.isPro ? (
              <>
                <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
                <span className="text-xs font-bold text-amber-300">PRO UNLIMITED</span>
              </>
            ) : (
              <>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-semibold text-zinc-300">
                    Free Quota: {subscription.freeTracksLimit - subscription.freeTracksUsed} tracks left
                  </span>
                  {subscription.singlePassesAvailable > 0 && (
                    <span className="text-[9px] text-emerald-400 font-bold">
                      +{subscription.singlePassesAvailable} Single Pass Ready
                    </span>
                  )}
                </div>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400 group-hover:bg-emerald-500/30">
                  Upgrade (UPI)
                </span>
              </>
            )}
          </div>

          {/* Google Auth User Profile */}
          {user ? (
            <div className="relative group flex items-center gap-2.5 rounded-full bg-zinc-800/80 border border-zinc-700 pl-2 pr-3 py-1">
              <img
                src={user.avatar}
                alt={user.name}
                className="h-7 w-7 rounded-full bg-zinc-700 border border-emerald-500"
              />
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold text-white leading-tight flex items-center gap-1">
                  <span>{user.name}</span>
                  <ShieldCheck className="h-3 w-3 text-emerald-400" />
                </div>
                <div className="text-[10px] text-zinc-400 truncate max-w-[120px]">{user.email}</div>
              </div>
              <button
                onClick={logout}
                title="Sign out of Google"
                className="ml-1 rounded-full p-1 text-zinc-400 hover:bg-zinc-700 hover:text-red-400 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={openLoginModal}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all"
            >
              <LogIn className="h-4 w-4" />
              <span>Google Sign-In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
