import { SpotifyTrack } from '@/data/indianPlaylists';

/**
 * Spotify API Integration Client for SyncBharat
 * 
 * Documentation: https://developer.spotify.com/documentation/web-api
 * Required Scopes:
 *  - playlist-read-private
 *  - playlist-read-collaborative
 *  - user-library-read
 *  - user-read-email
 */

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export interface SpotifyPlaylistResponse {
  id: string;
  name: string;
  description: string;
  images: Array<{ url: string; height: number; width: number }>;
  tracks: {
    total: number;
    href: string;
  };
}

export interface SpotifyTrackItemResponse {
  track: {
    id: string;
    name: string;
    duration_ms: number;
    artists: Array<{ name: string }>;
    album: {
      name: string;
      images: Array<{ url: string }>;
    };
    external_ids?: {
      isrc?: string;
    };
  };
}

export interface SpotifyUserProfile {
  id: string;
  display_name: string;
  email: string;
  images: Array<{ url: string }>;
}

export interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
}

/**
 * 1. Generate the OAuth Login URL for Spotify Authorization Code Flow
 */
export function getSpotifyAuthUrl(clientId: string, redirectUri: string, state: string): string {
  const scopes = [
    'playlist-read-private',
    'playlist-read-collaborative',
    'user-library-read',
    'user-read-email',
  ].join(' ');

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri,
    scope: scopes,
    state: state,
    show_dialog: 'true',
  });

  return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

/**
 * 2. Exchange OAuth authorization code for Access Token & Refresh Token
 */
export async function exchangeCodeForToken(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string
): Promise<SpotifyTokenResponse> {
  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
  });

  const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Spotify Token Exchange Failed: ${response.status} ${errText}`);
  }

  return response.json();
}

/**
 * 3. Fetch logged-in user profile (Name, Email, Avatar)
 */
export async function fetchSpotifyUserProfile(accessToken: string): Promise<SpotifyUserProfile> {
  const response = await fetch(`${SPOTIFY_API_BASE}/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Spotify Profile Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * 4. Fetch all playlists owned or followed by the logged-in user
 */
export async function fetchUserPlaylists(accessToken: string): Promise<SpotifyPlaylistResponse[]> {
  const response = await fetch(`${SPOTIFY_API_BASE}/me/playlists?limit=50`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Spotify API Error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.items || [];
}

/**
 * 5. Fetch all tracks inside a specific Spotify playlist
 *    and convert them to SyncBharat's SpotifyTrack interface
 */
export async function fetchUserSavedTracks(accessToken: string): Promise<SpotifyTrack[]> {
  const response = await fetch(`${SPOTIFY_API_BASE}/me/tracks?limit=50`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Spotify Saved Tracks Error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const items: any[] = data.items || [];

  return items
    .filter((item) => item.track && item.track.id)
    .map((item) => ({
      id: item.track.id,
      title: item.track.name,
      artist: (item.track.artists || []).map((a: any) => a.name).join(', '),
      album: item.track.album?.name || 'Unknown Album',
      durationSeconds: Math.round((item.track.duration_ms || 0) / 1000),
      artwork: item.track.album?.images?.[0]?.url || '',
      isrc: item.track.external_ids?.isrc,
    }));
}

/**
 * 5. Fetch all tracks inside a specific Spotify playlist
 *    and convert them to SyncBharat's SpotifyTrack interface
 */
export async function fetchPlaylistTracks(
  accessToken: string,
  playlistId: string
): Promise<SpotifyTrack[]> {
  if (playlistId === 'liked-songs') {
    return fetchUserSavedTracks(accessToken);
  }

  // Use the new Spotify /items endpoint (legacy /tracks was deprecated and returns 403 Forbidden)
  const response = await fetch(
    `${SPOTIFY_API_BASE}/playlists/${playlistId}/items?limit=50`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    // Try fetching the playlist object directly as backup
    try {
      const backupRes = await fetch(`${SPOTIFY_API_BASE}/playlists/${playlistId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      if (backupRes.ok) {
        const backupData = await backupRes.json();
        const rawItems: any[] = backupData?.items?.items || backupData?.tracks?.items || [];
        if (rawItems.length > 0) {
          return rawItems
            .filter((entry) => (entry.track && entry.track.id) || (entry.item && entry.item.id))
            .map((entry) => {
              const trackObj = entry.track || entry.item;
              return {
                id: trackObj.id,
                title: trackObj.name,
                artist: (trackObj.artists || []).map((a: any) => a.name).join(', '),
                album: trackObj.album?.name || 'Unknown Album',
                durationSeconds: Math.round((trackObj.duration_ms || 0) / 1000),
                artwork: trackObj.album?.images?.[0]?.url || '',
                isrc: trackObj.external_ids?.isrc,
              };
            });
        }
      }
    } catch {}

    const errText = await response.text();
    console.warn(`[Spotify API Error on /playlists/${playlistId}/items]: ${response.status} ${response.statusText}`, errText);
    throw new Error(`Spotify API Error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const rawItems: any[] = data.items || [];

  return rawItems
    .filter((entry) => (entry.track && entry.track.id) || (entry.item && entry.item.id))
    .map((entry) => {
      const trackObj = entry.track || entry.item;
      return {
        id: trackObj.id,
        title: trackObj.name,
        artist: (trackObj.artists || []).map((a: any) => a.name).join(', '),
        album: trackObj.album?.name || 'Unknown Album',
        durationSeconds: Math.round((trackObj.duration_ms || 0) / 1000),
        artwork: trackObj.album?.images?.[0]?.url || '',
        isrc: trackObj.external_ids?.isrc,
      };
    });
}
