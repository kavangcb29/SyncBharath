import { NextRequest, NextResponse } from 'next/server';
import { fetchUserPlaylists } from '@/core/api/spotifyClient';
import { IndianPlaylist } from '@/data/indianPlaylists';

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing Spotify Access Token' }, { status: 401 });
  }

  const accessToken = authHeader.replace('Bearer ', '');

  try {
    console.log('[API /api/spotify/playlists] Fetching Spotify playlists for user token:', accessToken.slice(0, 10));
    const playlists = await fetchUserPlaylists(accessToken);

    const likedSongsPlaylist: IndianPlaylist = {
      id: 'liked-songs',
      name: 'Liked Songs (Your Library)',
      description: 'Your favorite saved tracks directly from your Spotify Liked Songs',
      trackCount: 50,
      totalDurationMin: 180,
      artwork: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      category: 'All',
      tracks: [],
    };

    const formattedPlaylists: IndianPlaylist[] = [
      likedSongsPlaylist,
      ...playlists.map((pl) => {
        // Classify category dynamically or assign default
        let category: IndianPlaylist['category'] = 'Bollywood';
        const nameLower = (pl.name || '').toLowerCase();
        if (nameLower.includes('punjabi') || nameLower.includes('bhangra') || nameLower.includes('ap dhillon')) {
          category = 'Punjabi';
        } else if (nameLower.includes('tamil') || nameLower.includes('telugu') || nameLower.includes('rahman') || nameLower.includes('anirudh')) {
          category = 'South Indian';
        } else if (nameLower.includes('lofi') || nameLower.includes('indie') || nameLower.includes('chill')) {
          category = 'Lofi / Indie';
        }

        return {
          id: pl.id,
          name: pl.name || 'Untitled Playlist',
          description: pl.description || `Synced directly from your Spotify library (${pl.tracks?.total || 0} tracks)`,
          trackCount: pl.tracks?.total || 0,
          totalDurationMin: Math.round((pl.tracks?.total || 0) * 3.8), // Approx duration
          artwork: pl.images?.[0]?.url || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
          category,
          tracks: [], // Will be loaded dynamically when user selects the playlist
        };
      }),
    ];

    return NextResponse.json({ playlists: formattedPlaylists });
  } catch (err: any) {
    console.error('Error fetching Spotify Playlists:', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch playlists' }, { status: 500 });
  }
}
