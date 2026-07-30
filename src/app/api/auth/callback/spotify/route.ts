import { NextRequest, NextResponse } from 'next/server';
import {
  exchangeCodeForToken,
  fetchSpotifyUserProfile,
} from '@/core/api/spotifyClient';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const error = req.nextUrl.searchParams.get('error');

  // Determine the correct public App URL (to handle ngrok / reverse proxy correctly)
  let appBaseUrl = req.nextUrl.origin;
  const redirectUriEnv = process.env.SPOTIFY_REDIRECT_URI;
  if (redirectUriEnv) {
    try {
      const parsed = new URL(redirectUriEnv);
      appBaseUrl = parsed.origin; // Keeps https://starlet-dreary-treading.ngrok-free.dev
    } catch {}
  }

  if (error || !code) {
    return NextResponse.redirect(`${appBaseUrl}/?spotify_error=${error || 'no_code'}`);
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const redirectUri = redirectUriEnv || `${appBaseUrl}/api/auth/callback/spotify`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${appBaseUrl}/?spotify_error=missing_credentials`);
  }

  try {
    const tokenData = await exchangeCodeForToken(code, clientId, clientSecret, redirectUri);

    let email = 'user@spotify.com';
    let displayName = 'Spotify India User';

    try {
      const userProfile = await fetchSpotifyUserProfile(tokenData.access_token);
      if (userProfile.email) email = userProfile.email;
      if (userProfile.display_name) displayName = userProfile.display_name;
    } catch (profileErr: any) {
      console.warn('Could not fetch Spotify profile (403 or permission error):', profileErr.message);
      // Even if profile fetch returns 403, token exchange succeeded!
    }

    const redirectParams = new URLSearchParams({
      spotify_connected: '1',
      spotify_token: tokenData.access_token,
      spotify_email: email,
      spotify_name: displayName,
    });

    console.log(`[Spotify Callback] Successful! Redirecting to: ${appBaseUrl}/?spotify_connected=1`);
    return NextResponse.redirect(`${appBaseUrl}/?${redirectParams.toString()}`);
  } catch (err: any) {
    console.error('Spotify Callback Error:', err);
    const errMessage = String(err?.message || '');
    if (errMessage.includes('403')) {
      return NextResponse.redirect(`${appBaseUrl}/?spotify_error=user_not_added_in_spotify_dashboard`);
    }
    return NextResponse.redirect(`${appBaseUrl}/?spotify_error=token_exchange_failed`);
  }
}
