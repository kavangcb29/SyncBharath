/**
 * Google OAuth 2.0 & YouTube Data API v3 Client for SyncBharath
 * Handles Google Login, YouTube Music Playlist Reading/Creation, and Track Search/Insertion
 */

export interface GoogleUserProfile {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

export interface YouTubePlaylist {
  id: string;
  title: string;
  description: string;
  itemCount: number;
  thumbnail: string;
  privacyStatus: 'public' | 'private' | 'unlisted';
}

export interface YouTubeVideoSearchResult {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
}

const GOOGLE_AUTH_BASE = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

/**
 * 1. Generate the Google OAuth authorization URL for YouTube Music access
 */
export function getGoogleAuthUrl(
  clientId: string,
  redirectUri: string,
  state?: string
): string {
  const scopes = [
    'https://www.googleapis.com/auth/youtube',
    'https://www.googleapis.com/auth/youtube.force-ssl',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile',
  ].join(' ');

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes,
    access_type: 'offline',
    prompt: 'consent',
    ...(state && { state }),
  });

  return `${GOOGLE_AUTH_BASE}?${params.toString()}`;
}

/**
 * 2. Exchange authorization code for Google Access Token
 */
export async function exchangeCodeForGoogleToken(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string
): Promise<{ access_token: string; refresh_token?: string; expires_in: number }> {
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Token Exchange Error: ${response.status} - ${errText}`);
  }

  return response.json();
}

/**
 * 3. Fetch Google user profile
 */
export async function fetchGoogleUserProfile(accessToken: string): Promise<GoogleUserProfile> {
  const response = await fetch(GOOGLE_USERINFO_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch Google User Profile: ${response.status}`);
  }

  const data = await response.json();
  return {
    id: data.sub,
    email: data.email,
    name: data.name,
    picture: data.picture,
  };
}

/**
 * 4. Fetch user's YouTube Playlists (representing YouTube Music playlists)
 */
export async function fetchYouTubePlaylists(accessToken: string): Promise<YouTubePlaylist[]> {
  const response = await fetch(
    `${YOUTUBE_API_BASE}/playlists?part=snippet,contentDetails,status&mine=true&maxResults=50`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch YouTube Playlists: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const items = data.items || [];

  return items.map((item: any) => ({
    id: item.id,
    title: item.snippet?.title || 'Untitled Playlist',
    description: item.snippet?.description || '',
    itemCount: item.contentDetails?.itemCount || 0,
    thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || '',
    privacyStatus: item.status?.privacyStatus || 'private',
  }));
}

/**
 * 5. Create a new playlist on YouTube Music
 */
export async function createYouTubePlaylist(
  accessToken: string,
  title: string,
  description: string,
  privacyStatus: 'private' | 'public' | 'unlisted' = 'private'
): Promise<YouTubePlaylist> {
  const response = await fetch(
    `${YOUTUBE_API_BASE}/playlists?part=snippet,status`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        snippet: {
          title,
          description,
        },
        status: {
          privacyStatus,
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to create YouTube Playlist: ${response.status} - ${errText}`);
  }

  const item = await response.json();
  return {
    id: item.id,
    title: item.snippet?.title || title,
    description: item.snippet?.description || description,
    itemCount: 0,
    thumbnail: item.snippet?.thumbnails?.medium?.url || '',
    privacyStatus: item.status?.privacyStatus || privacyStatus,
  };
}

/**
 * 6. Search YouTube / YouTube Music for a track video
 */
export async function searchYouTubeMusicVideo(
  accessToken: string,
  query: string
): Promise<YouTubeVideoSearchResult[]> {
  const response = await fetch(
    `${YOUTUBE_API_BASE}/search?part=snippet&maxResults=5&q=${encodeURIComponent(query)}&type=video&videoCategoryId=10`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`YouTube Search API Error: ${response.status}`);
  }

  const data = await response.json();
  const items = data.items || [];

  return items.map((item: any) => ({
    videoId: item.id?.videoId,
    title: item.snippet?.title || '',
    channelTitle: item.snippet?.channelTitle || '',
    thumbnail: item.snippet?.thumbnails?.default?.url || '',
  }));
}

/**
 * 7. Add a YouTube Music video track to a playlist
 */
export async function addVideoToYouTubePlaylist(
  accessToken: string,
  playlistId: string,
  videoId: string
): Promise<boolean> {
  const response = await fetch(
    `${YOUTUBE_API_BASE}/playlistItems?part=snippet`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        snippet: {
          playlistId,
          resourceId: {
            kind: 'youtube#video',
            videoId,
          },
        },
      }),
    }
  );

  return response.ok;
}
