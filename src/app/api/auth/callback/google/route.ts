import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForGoogleToken, fetchGoogleUserProfile } from '@/core/api/googleClient';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const isSandbox = searchParams.get('sandbox') === 'true';

  const baseUrl = req.headers.get('origin') || 'http://localhost:3000';
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  // 1. Sandbox fallback mode for local testing without Cloud Console app
  if (isSandbox) {
    const params = new URLSearchParams({
      youtube_connected: '1',
      google_token: 'G-SANDBOX-TOKEN-001',
      google_name: 'Kavan (YouTube Music)',
      google_email: 'kavan.india@gmail.com',
    });
    return NextResponse.redirect(`${baseUrl}/?${params.toString()}`);
  }

  if (error) {
    console.error('[Google OAuth Callback] Error:', error);
    return NextResponse.redirect(`${baseUrl}/?error=google_auth_failed`);
  }

  if (!code) {
    return NextResponse.redirect(`${baseUrl}/?error=no_code`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';

  try {
    const tokenData = await exchangeCodeForGoogleToken(
      code,
      clientId,
      clientSecret,
      redirectUri
    );

    let profileName = 'Google Account';
    let profileEmail = 'user@gmail.com';

    try {
      const profile = await fetchGoogleUserProfile(tokenData.access_token);
      profileName = profile.name || profileName;
      profileEmail = profile.email || profileEmail;
    } catch (err) {
      console.warn('[Google OAuth] Could not load profile, using default display name.');
    }

    const params = new URLSearchParams({
      youtube_connected: '1',
      google_token: tokenData.access_token,
      google_name: profileName,
      google_email: profileEmail,
    });

    return NextResponse.redirect(`${baseUrl}/?${params.toString()}`);
  } catch (err: any) {
    console.error('[Google OAuth Callback] Exception:', err);
    return NextResponse.redirect(`${baseUrl}/?error=token_exchange_failed`);
  }
}
