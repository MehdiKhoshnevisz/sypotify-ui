import { NextResponse } from "next/server";

import {
  generateCodeVerifier,
  generateCodeChallenge,
  generateState,
} from "@/lib/spotify/pkce";

export async function GET() {
  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI!;

  const verifier = generateCodeVerifier();
  const challenge = generateCodeChallenge(verifier);
  const state = generateState();

  const scopes = [
    "user-read-private",
    "user-read-email",
    "user-top-read",
    "user-read-recently-played",
    "playlist-read-private",
    "playlist-read-collaborative",
  ];

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    code_challenge_method: "S256",
    code_challenge: challenge,
    state,
    scope: scopes.join(" "),
  });

  const response = NextResponse.redirect(
    `https://accounts.spotify.com/authorize?${params}`,
  );

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/auth/spotify",
    maxAge: 600,
  };

  response.cookies.set("spotify_verifier", verifier, cookieOptions);
  response.cookies.set("spotify_state", state, cookieOptions);

  return response;
}
