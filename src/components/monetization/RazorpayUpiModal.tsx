"use client";

import React, { useState } from 'react';
import { useAuth } from '@/core/auth/AuthContext';
import {
  X,
  Sparkles,
  Check,
  ShieldCheck,
  Zap,
  Smartphone,
  CreditCard,
  Lock,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

interface MonetizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const RazorpayUpiModal: React.FC<MonetizationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { subscription, purchaseSinglePass, upgradeToPro } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<'single' | 'pro'>('pro');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'upi_id'>('gpay');
  const [customUpiId, setCustomUpiId] = useState('kavan@okaxis');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handlePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      if (selectedPlan === 'single') {
        purchaseSinglePass();
      } else {
        upgradeToPro();
      }
      setTimeout(() => {
        setIsSuccess(false);
        onSuccess?.();
        onClose();
      }, 1500);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="relative w-full max-w-xl rounded-3xl bg-zinc-900 border border-zinc-700/80 p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Decorative Indian gradient backdrop */}
        <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {isSuccess ? (
          <div className="py-12 text-center space-y-3 animate-fadeIn">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 animate-bounce">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">Payment Successful via Razorpay UPI!</h3>
            <p className="text-sm text-zinc-400">
              {selectedPlan === 'single'
                ? 'Added 1 Single Transfer Pass to your account.'
                : 'Activated Pro Unlimited & Daily Auto-Sync!'}
            </p>
          </div>
        ) : (
          <div>
            {/* Header */}
            <div className="text-center mb-6">
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold tracking-wider text-emerald-400 border border-emerald-500/30">
                INDIA-FIRST UPGRADE (UPI & RAZORPAY)
              </span>
              <h2 className="text-2xl font-extrabold text-white mt-3">
                Unlock Unlimited Playlist Transfers
              </h2>
              <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
                No subscription fatigue. Pay nominal micro-transactions via UPI or save 70% with Pro Unlimited.
              </p>
            </div>

            {/* Plan Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {/* Single Pass */}
              <div
                onClick={() => setSelectedPlan('single')}
                className={`cursor-pointer rounded-2xl p-4 border transition-all relative ${
                  selectedPlan === 'single'
                    ? 'border-emerald-500 bg-emerald-500/10 shadow-lg'
                    : 'border-zinc-800 bg-zinc-800/40 hover:bg-zinc-800/70 text-zinc-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Single Pass
                  </span>
                  <Zap className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-white">₹29</span>
                  <span className="text-xs text-zinc-400">/ 1 playlist</span>
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                  Transfer 1 complete playlist with unlimited tracks + Smart Match Reviewer.
                </p>
              </div>

              {/* Pro Unlimited */}
              <div
                onClick={() => setSelectedPlan('pro')}
                className={`cursor-pointer rounded-2xl p-4 border transition-all relative ${
                  selectedPlan === 'pro'
                    ? 'border-amber-500 bg-amber-500/10 shadow-lg glow-amber'
                    : 'border-zinc-800 bg-zinc-800/40 hover:bg-zinc-800/70 text-zinc-300'
                }`}
              >
                <span className="absolute -top-2.5 right-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-2.5 py-0.5 text-[9px] font-extrabold text-zinc-950 shadow-md">
                  MOST POPULAR
                </span>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Pro Unlimited
                  </span>
                  <Sparkles className="h-4 w-4 text-amber-400" />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-white">₹99</span>
                  <span className="text-xs text-zinc-400">/ month</span>
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                  Unlimited transfers, automated daily auto-syncs, and priority match queue.
                </p>
              </div>
            </div>

            {/* UPI Payment App Selector */}
            <div className="rounded-2xl bg-zinc-950/80 p-4 border border-zinc-800/80 mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-emerald-400" />
                  <span>Select UPI App for Instant Payment</span>
                </span>
                <span className="text-[10px] text-zinc-400">Secured by Razorpay</span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'gpay', name: 'GPay', color: 'bg-blue-500/10 border-blue-500/30 text-blue-400' },
                  { id: 'phonepe', name: 'PhonePe', color: 'bg-purple-500/10 border-purple-500/30 text-purple-400' },
                  { id: 'paytm', name: 'Paytm', color: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' },
                  { id: 'upi_id', name: 'UPI ID', color: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' },
                ].map((app) => (
                  <button
                    key={app.id}
                    onClick={() => setSelectedUpiApp(app.id as any)}
                    className={`rounded-xl py-2 px-1 text-xs font-bold border transition-all text-center ${
                      selectedUpiApp === app.id
                        ? `${app.color} ring-2 ring-emerald-500`
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {app.name}
                  </button>
                ))}
              </div>

              {selectedUpiApp === 'upi_id' && (
                <div className="pt-2 animate-fadeIn">
                  <input
                    type="text"
                    value={customUpiId}
                    onChange={(e) => setCustomUpiId(e.target.value)}
                    placeholder="Enter UPI ID (e.g., username@okaxis)"
                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
            </div>

            {/* Action CTA Button */}
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 py-3.5 font-extrabold text-sm text-white shadow-xl shadow-emerald-500/25 hover:scale-[1.01] transition-all disabled:opacity-75"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin" />
                  <span>Processing UPI Payment...</span>
                </>
              ) : (
                <>
                  <span>
                    Pay {selectedPlan === 'single' ? '₹29' : '₹99'} via {selectedUpiApp.toUpperCase()}
                  </span>
                  <Lock className="h-4 w-4" />
                </>
              )}
            </button>

            {/* Footer Trust badge */}
            <div className="flex items-center justify-center gap-3 mt-4 text-[11px] text-zinc-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>256-bit Encryption</span>
              </span>
              <span>•</span>
              <span>Instant Auto-Activation</span>
              <span>•</span>
              <span>Cancel Anytime</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
