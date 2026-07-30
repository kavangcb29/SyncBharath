"use client";

import React, { useState } from 'react';
import { useAuth } from '@/core/auth/AuthContext';
import { X, Shield, Sparkles, CheckCircle2, UserCheck } from 'lucide-react';

export const GoogleAuthModal: React.FC = () => {
  const { isLoginModalOpen, closeLoginModal, loginWithGoogle } = useAuth();
  const [selectedAccount, setSelectedAccount] = useState<'kavan' | 'bollywood' | 'custom'>('kavan');
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');

  if (!isLoginModalOpen) return null;

  const handleSignIn = () => {
    if (selectedAccount === 'kavan') {
      loginWithGoogle('kavan.india@gmail.com', 'Kavan Patel');
    } else if (selectedAccount === 'bollywood') {
      loginWithGoogle('bollywood.beats.india@gmail.com', 'Arijit Fanatic');
    } else {
      loginWithGoogle(
        customEmail || 'user.india@gmail.com',
        customName || 'Indian Music Lover'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-700/80 p-6 shadow-2xl overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-red-500/10 blur-3xl" />
        <div className="absolute -left-16 -bottom-16 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl" />

        <button
          onClick={closeLoginModal}
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md">
            <svg className="h-6 w-6" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white">Sign in with Google</h3>
          <p className="text-sm text-zinc-400 mt-1">
            Save your playlist transfers, activate daily auto-sync, and manage UPI subscriptions
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {/* Account 1 */}
          <div
            onClick={() => setSelectedAccount('kavan')}
            className={`flex items-center gap-3 rounded-xl p-3.5 border cursor-pointer transition-all ${
              selectedAccount === 'kavan'
                ? 'border-emerald-500 bg-emerald-500/10 text-white'
                : 'border-zinc-800 bg-zinc-800/40 hover:bg-zinc-800/70 text-zinc-300'
            }`}
          >
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Kavan%20Patel"
              alt="avatar"
              className="h-10 w-10 rounded-full bg-zinc-700"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm truncate">Kavan Patel</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                  India • Pro Ready
                </span>
              </div>
              <p className="text-xs text-zinc-400 truncate">kavan.india@gmail.com</p>
            </div>
            {selectedAccount === 'kavan' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          </div>

          {/* Account 2 */}
          <div
            onClick={() => setSelectedAccount('bollywood')}
            className={`flex items-center gap-3 rounded-xl p-3.5 border cursor-pointer transition-all ${
              selectedAccount === 'bollywood'
                ? 'border-emerald-500 bg-emerald-500/10 text-white'
                : 'border-zinc-800 bg-zinc-800/40 hover:bg-zinc-800/70 text-zinc-300'
            }`}
          >
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Arijit%20Fanatic"
              alt="avatar"
              className="h-10 w-10 rounded-full bg-zinc-700"
            />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">Arijit Fanatic (Bollywood Beats)</div>
              <p className="text-xs text-zinc-400 truncate">bollywood.beats.india@gmail.com</p>
            </div>
            {selectedAccount === 'bollywood' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          </div>

          {/* Custom option */}
          <div
            onClick={() => setSelectedAccount('custom')}
            className={`flex items-center gap-3 rounded-xl p-3.5 border cursor-pointer transition-all ${
              selectedAccount === 'custom'
                ? 'border-emerald-500 bg-emerald-500/10 text-white'
                : 'border-zinc-800 bg-zinc-800/40 hover:bg-zinc-800/70 text-zinc-300'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-zinc-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">Use another Google Account</div>
              <p className="text-xs text-zinc-400">Enter custom email & name</p>
            </div>
            {selectedAccount === 'custom' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          </div>

          {selectedAccount === 'custom' && (
            <div className="space-y-2 pt-2 border-t border-zinc-800 animate-fadeIn">
              <input
                type="text"
                placeholder="Your Name (e.g. Rahul Sharma)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <input
                type="email"
                placeholder="Your Google Email (e.g. rahul@gmail.com)"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={handleSignIn}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white py-3 font-semibold text-zinc-900 hover:bg-zinc-200 transition-colors shadow-lg"
          >
            <span>Continue with Google</span>
          </button>

          <div className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-zinc-400">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            <span>Secure OAuth 2.0 • Data stored in India region</span>
          </div>
        </div>
      </div>
    </div>
  );
};
