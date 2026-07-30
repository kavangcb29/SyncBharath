"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, ConnectedAccount, SavedTransfer, UserSubscriptionState } from './types';

interface AuthContextType {
  user: UserProfile | null;
  connectedAccounts: ConnectedAccount[];
  savedTransfers: SavedTransfer[];
  subscription: UserSubscriptionState;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  loginWithGoogle: (email?: string, name?: string) => void;
  logout: () => void;
  connectAccount: (provider: ConnectedAccount['provider'], email: string) => void;
  disconnectAccount: (provider: ConnectedAccount['provider']) => void;
  addSavedTransfer: (transfer: Omit<SavedTransfer, 'id' | 'transferredAt'>) => void;
  toggleRecurringSync: (transferId: string, frequency: 'daily' | 'weekly') => void;
  incrementFreeTracksUsed: (count: number) => boolean;
  purchaseSinglePass: () => void;
  upgradeToPro: () => void;
}

const DEFAULT_SUBSCRIPTION: UserSubscriptionState = {
  isPro: false,
  freeTracksUsed: 0,
  freeTracksLimit: 50,
  singlePassesAvailable: 0,
};

const INITIAL_TRANSFERS: SavedTransfer[] = [
  {
    id: 'tr-101',
    sourcePlaylistName: 'Bollywood Romance Essentials (Aashiqui 2, Yeh Jawaani Hai Deewani)',
    sourcePlaylistId: 'sp-bolly-101',
    targetProvider: 'youtube_music',
    trackCount: 38,
    highConfidenceCount: 36,
    mediumConfidenceCount: 2,
    lowConfidenceCount: 0,
    transferredAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'completed',
    isRecurringSync: true,
    syncFrequency: 'daily',
  },
  {
    id: 'tr-102',
    sourcePlaylistName: 'Punjabi Hard Bass & AP Dhillon Top Hits',
    sourcePlaylistId: 'sp-punjabi-102',
    targetProvider: 'prime_music',
    trackCount: 24,
    highConfidenceCount: 21,
    mediumConfidenceCount: 3,
    lowConfidenceCount: 0,
    transferredAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    status: 'completed',
    isRecurringSync: false,
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [savedTransfers, setSavedTransfers] = useState<SavedTransfer[]>(INITIAL_TRANSFERS);
  const [subscription, setSubscription] = useState<UserSubscriptionState>(DEFAULT_SUBSCRIPTION);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('india_playlist_user');
    const savedAccounts = localStorage.getItem('india_playlist_accounts');
    const savedHistory = localStorage.getItem('india_playlist_transfers');
    const savedSub = localStorage.getItem('india_playlist_sub');

    if (savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch {}
    }
    if (savedAccounts) {
      try { setConnectedAccounts(JSON.parse(savedAccounts)); } catch {}
    } else {
      // Default sample accounts
      setConnectedAccounts([
        { provider: 'spotify', email: 'kavan.india@gmail.com', connectedAt: new Date().toISOString(), status: 'connected' },
      ]);
    }
    if (savedHistory) {
      try { setSavedTransfers(JSON.parse(savedHistory)); } catch {}
    }
    if (savedSub) {
      try { setSubscription(JSON.parse(savedSub)); } catch {}
    }
  }, []);

  const saveToStorage = (key: string, val: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  };

  const loginWithGoogle = (email = 'kavan.india@gmail.com', name = 'Kavan Patel') => {
    const newUser: UserProfile = {
      id: 'usr-in-001',
      email,
      name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      country: 'IN',
      createdAt: new Date().toISOString(),
    };
    setUser(newUser);
    saveToStorage('india_playlist_user', newUser);

    // Automatically connect Google account
    const updatedAccounts: ConnectedAccount[] = [
      ...connectedAccounts.filter(a => a.provider !== 'google'),
      { provider: 'google', email, connectedAt: new Date().toISOString(), status: 'connected' },
    ];
    setConnectedAccounts(updatedAccounts);
    saveToStorage('india_playlist_accounts', updatedAccounts);
    setIsLoginModalOpen(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('india_playlist_user');
  };

  const connectAccount = (provider: ConnectedAccount['provider'], email: string) => {
    const next: ConnectedAccount[] = [
      ...connectedAccounts.filter(a => a.provider !== provider),
      { provider, email, connectedAt: new Date().toISOString(), status: 'connected' }
    ];
    setConnectedAccounts(next);
    saveToStorage('india_playlist_accounts', next);
  };

  const disconnectAccount = (provider: ConnectedAccount['provider']) => {
    const next = connectedAccounts.map(a => a.provider === provider ? { ...a, status: 'disconnected' as const } : a);
    setConnectedAccounts(next);
    saveToStorage('india_playlist_accounts', next);
  };

  const addSavedTransfer = (transfer: Omit<SavedTransfer, 'id' | 'transferredAt'>) => {
    const newTx: SavedTransfer = {
      ...transfer,
      id: `tr-${Date.now()}`,
      transferredAt: new Date().toISOString(),
    };
    const next = [newTx, ...savedTransfers];
    setSavedTransfers(next);
    saveToStorage('india_playlist_transfers', next);
  };

  const toggleRecurringSync = (transferId: string, frequency: 'daily' | 'weekly') => {
    const next = savedTransfers.map(t => {
      if (t.id === transferId) {
        const nextState = !t.isRecurringSync;
        return { ...t, isRecurringSync: nextState, syncFrequency: frequency };
      }
      return t;
    });
    setSavedTransfers(next);
    saveToStorage('india_playlist_transfers', next);
  };

  const incrementFreeTracksUsed = (count: number): boolean => {
    if (subscription.isPro) return true; // Unlimited
    if (subscription.singlePassesAvailable > 0) {
      const nextSub = {
        ...subscription,
        singlePassesAvailable: subscription.singlePassesAvailable - 1,
      };
      setSubscription(nextSub);
      saveToStorage('india_playlist_sub', nextSub);
      return true;
    }

    if (subscription.freeTracksUsed + count <= subscription.freeTracksLimit) {
      const nextSub = {
        ...subscription,
        freeTracksUsed: subscription.freeTracksUsed + count,
      };
      setSubscription(nextSub);
      saveToStorage('india_playlist_sub', nextSub);
      return true;
    }
    return false; // Quota exceeded, needs UPI transaction
  };

  const purchaseSinglePass = () => {
    const nextSub = {
      ...subscription,
      singlePassesAvailable: subscription.singlePassesAvailable + 1,
    };
    setSubscription(nextSub);
    saveToStorage('india_playlist_sub', nextSub);
  };

  const upgradeToPro = () => {
    const nextSub = {
      ...subscription,
      isPro: true,
    };
    setSubscription(nextSub);
    saveToStorage('india_playlist_sub', nextSub);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        connectedAccounts,
        savedTransfers,
        subscription,
        isLoginModalOpen,
        openLoginModal: () => setIsLoginModalOpen(true),
        closeLoginModal: () => setIsLoginModalOpen(false),
        loginWithGoogle,
        logout,
        connectAccount,
        disconnectAccount,
        addSavedTransfer,
        toggleRecurringSync,
        incrementFreeTracksUsed,
        purchaseSinglePass,
        upgradeToPro,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
