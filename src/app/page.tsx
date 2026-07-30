"use client";

import React, { useState } from 'react';
import { AuthProvider } from '@/core/auth/AuthContext';
import { TopNav } from '@/components/layout/TopNav';
import { GoogleAuthModal } from '@/components/auth/GoogleAuthModal';
import { RazorpayUpiModal } from '@/components/monetization/RazorpayUpiModal';
import { TransferWizardContainer } from '@/components/wizard/TransferWizardContainer';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { Music, Heart, ShieldCheck } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'wizard' | 'dashboard'>('wizard');
  const [isMonetizationModalOpen, setIsMonetizationModalOpen] = useState(false);

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 selection:bg-emerald-500 selection:text-white">
        {/* Top Navigation */}
        <TopNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenMonetizationModal={() => setIsMonetizationModalOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 pb-16">
          {activeTab === 'wizard' ? (
            <TransferWizardContainer
              onOpenMonetizationModal={() => setIsMonetizationModalOpen(true)}
              onViewDashboard={() => setActiveTab('dashboard')}
            />
          ) : (
            <DashboardView
              onStartNewTransfer={() => setActiveTab('wizard')}
              onOpenMonetizationModal={() => setIsMonetizationModalOpen(true)}
            />
          )}
        </main>

        {/* India-First Footer */}
        <footer className="border-t border-zinc-900 bg-zinc-950/80 py-8 text-center text-xs text-zinc-500">
          <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-zinc-300">SyncBharat India</span>
              <span>•</span>
              <span>Spotify ➔ YouTube Music & Amazon Prime Music</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Made for Indian Music Lovers with</span>
              <Heart className="h-3.5 w-3.5 text-red-500 inline fill-red-500" />
              <span>• UPI & Razorpay Micro-Transactions Enabled</span>
            </div>
          </div>
        </footer>

        {/* Interactive Modals */}
        <GoogleAuthModal />
        <RazorpayUpiModal
          isOpen={isMonetizationModalOpen}
          onClose={() => setIsMonetizationModalOpen(false)}
        />
      </div>
    </AuthProvider>
  );
}
