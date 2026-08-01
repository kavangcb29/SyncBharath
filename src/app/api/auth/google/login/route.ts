import { NextRequest, NextResponse } from 'next/server';
import { getGoogleAuthUrl } from '@/core/api/googleClient';

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const baseUrl = req.headers.get('origin') || 'http://localhost:3000';
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  // If live OAuth client is configured, redirect to Google Consent screen
  if (clientId && clientId !== 'your-google-client-id') {
    const authUrl = getGoogleAuthUrl(clientId, redirectUri, 'yt-sync');
    return NextResponse.redirect(authUrl);
  }

  // Developer Sandbox Mode: redirect to callback with demo sandbox flag
  console.log('[Google OAuth] No GOOGLE_CLIENT_ID configured in .env.local. Redirecting in Developer Sandbox Mode.');
  const sandboxCallbackUrl = `${redirectUri}?sandbox=true`;
  return NextResponse.redirect(sandboxCallbackUrl);
}
