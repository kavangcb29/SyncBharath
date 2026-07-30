export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar: string;
  country: string;
  createdAt: string;
}

export interface ConnectedAccount {
  provider: 'spotify' | 'youtube_music' | 'prime_music' | 'google';
  email: string;
  connectedAt: string;
  status: 'connected' | 'disconnected';
}

export interface SavedTransfer {
  id: string;
  sourcePlaylistName: string;
  sourcePlaylistId: string;
  targetProvider: 'youtube_music' | 'prime_music';
  targetPlaylistId?: string;
  trackCount: number;
  highConfidenceCount: number;
  mediumConfidenceCount: number;
  lowConfidenceCount: number;
  transferredAt: string;
  status: 'completed' | 'in_progress' | 'needs_review';
  isRecurringSync?: boolean;
  syncFrequency?: 'daily' | 'weekly';
}

export interface UserSubscriptionState {
  isPro: boolean;
  freeTracksUsed: number;
  freeTracksLimit: number; // Default 50 free track transfers
  singlePassesAvailable: number; // Purchased ₹29 UPI single transfer passes
}
