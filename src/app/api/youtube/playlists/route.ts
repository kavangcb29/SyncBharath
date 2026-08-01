import { NextRequest, NextResponse } from 'next/server';
import { fetchYouTubePlaylists, createYouTubePlaylist, YouTubePlaylist } from '@/core/api/googleClient';

/**
 * GET: Retrieve user's YouTube Music Playlists
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing Google Access Token' }, { status: 401 });
  }

  const accessToken = authHeader.replace('Bearer ', '');

  // Developer Sandbox Mode fallback
  if (accessToken.startsWith('G-SANDBOX-TOKEN')) {
    const sandboxPlaylists: YouTubePlaylist[] = [
      {
        id: 'yt-sb-pl-1',
        title: 'Bollywood Romance & Arijit Singh Favorites',
        description: 'Synchronized from Spotify Indian catalog',
        itemCount: 24,
        thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
        privacyStatus: 'private',
      },
      {
        id: 'yt-sb-pl-2',
        title: 'Punjabi Hard Bass - Karan Aujla & AP Dhillon',
        description: 'High energy Punjabi beats and remixes',
        itemCount: 18,
        thumbnail: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
        privacyStatus: 'private',
      },
      {
        id: 'yt-sb-pl-3',
        title: 'South Indian Banger Beats (AR Rahman & Anirudh)',
        description: 'Tamil & Telugu chartbusters',
        itemCount: 15,
        thumbnail: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        privacyStatus: 'private',
      },
    ];

    return NextResponse.json({ playlists: sandboxPlaylists });
  }

  try {
    const playlists = await fetchYouTubePlaylists(accessToken);
    return NextResponse.json({ playlists });
  } catch (err: any) {
    console.error('[API /api/youtube/playlists GET] Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch YouTube Playlists' }, { status: 500 });
  }
}

/**
 * POST: Create a new YouTube Music Playlist
 */
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing Google Access Token' }, { status: 401 });
  }

  const accessToken = authHeader.replace('Bearer ', '');
  const body = await req.json();
  const { title, description, privacyStatus = 'private' } = body;

  if (!title) {
    return NextResponse.json({ error: 'Playlist title is required' }, { status: 400 });
  }

  if (accessToken.startsWith('G-SANDBOX-TOKEN')) {
    const createdPlaylist: YouTubePlaylist = {
      id: `yt-pl-${Date.now()}`,
      title,
      description: description || 'Created by SyncBharath Playlist Transfer',
      itemCount: 0,
      thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      privacyStatus,
    };
    return NextResponse.json({ playlist: createdPlaylist });
  }

  try {
    const playlist = await createYouTubePlaylist(accessToken, title, description, privacyStatus);
    return NextResponse.json({ playlist });
  } catch (err: any) {
    console.error('[API /api/youtube/playlists POST] Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create YouTube Playlist' }, { status: 500 });
  }
}
