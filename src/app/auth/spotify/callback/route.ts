import { NextRequest, NextResponse } from "next/server";

import {
  APP_ENTRY_PATH,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  encodeSession,
  sessionCookieOptions,
  type SpotifySession,
} from "@/lib/spotify/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const verifier = request.cookies.get("spotify_verifier")?.value;
  const savedState = request.cookies.get("spotify_state")?.value;

  const redirectUri = process.env.SPOTIFY_REDIRECT_URI!;
  const clientId = process.env.SPOTIFY_CLIENT_ID!;

  const appUrl = process.env.APP_URL!;

  const clearAuthCookies = (response: NextResponse) => {
    response.cookies.delete({ name: "spotify_verifier", path: "/auth/spotify" });
    response.cookies.delete({ name: "spotify_state", path: "/auth/spotify" });
    return response;
  };

  if (error || !code) {
    return clearAuthCookies(
      NextResponse.redirect(`${appUrl}/login?error=spotify_denied`),
    );
  }

  if (!state || !savedState || state !== savedState || !verifier) {
    return clearAuthCookies(
      NextResponse.redirect(`${appUrl}/login?error=invalid_state`),
    );
  }

  // Exchange authorization code for tokens
  const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      code_verifier: verifier,
    }),
    cache: "no-store",
  });

  if (!tokenResponse.ok) {
    return clearAuthCookies(
      NextResponse.redirect(`${appUrl}/login?error=token_exchange`),
    );
  }

  const tokens = await tokenResponse.json();

  // Get Spotify user profile
  const profileResponse = await fetch("https://api.spotify.com/v1/me", {
    headers: {
      Authorization: `Bearer ${tokens.access_token}`,
    },
    cache: "no-store",
  });

  if (!profileResponse.ok) {
    console.error(
      "Spotify /v1/me failed:",
      profileResponse.status,
      await profileResponse.text(),
    );
    return clearAuthCookies(
      NextResponse.redirect(`${appUrl}/login?error=profile_fetch`),
    );
  }

  const profile = await profileResponse.json();

  // TODO:
  // 1. Find or create user in database using profile.id
  // 2. Store access_token and refresh_token securely
  // 3. Create an application session
  // 4. Set an HttpOnly session cookie

  const session: SpotifySession = {
    user: {
      id: profile.id,
      displayName: profile.display_name ?? profile.id,
      image: profile.images?.[0]?.url,
      product: profile.product,
      country: profile.country,
    },
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
  };

  // Keep the session cookie alive as long as the refresh token (or an hour without one).
  const sessionMaxAge = tokens.refresh_token ? SESSION_MAX_AGE : 60 * 60;

  const response = clearAuthCookies(
    NextResponse.redirect(`${appUrl}${APP_ENTRY_PATH}`),
  );
  response.cookies.set(
    SESSION_COOKIE,
    encodeSession(session),
    sessionCookieOptions(sessionMaxAge),
  );
  return response;
}
