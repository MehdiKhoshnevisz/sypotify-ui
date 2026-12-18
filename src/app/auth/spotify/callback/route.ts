import { NextRequest, NextResponse } from "next/server";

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

  console.log("Spotify user:", JSON.stringify({ profile }));

  return clearAuthCookies(NextResponse.redirect(`${appUrl}/`));
}
