import { NextResponse } from 'next/server';
import { getSpotifyAuthUrl } from '@/core/api/spotifyClient';

export async function GET() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const redirectUri =
    process.env.SPOTIFY_REDIRECT_URI || 'http://localhost:3000/api/auth/callback/spotify';

  if (!clientId || clientId === 'your_spotify_client_id_here') {
    return NextResponse.json(
      {
        error: 'Missing SPOTIFY_CLIENT_ID in .env.local',
        message: 'Please copy .env.local.example to .env.local and enter your Spotify Client ID.',
      },
      { status: 400 }
    );
  }

  const state = Math.random().toString(36).substring(2, 15);
  const loginUrl = getSpotifyAuthUrl(clientId, redirectUri, state);

  return NextResponse.redirect(loginUrl);
}
