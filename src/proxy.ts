import { NextRequest, NextResponse } from "next/server";

import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  decodeSession,
  encodeSession,
  sessionCookieOptions,
  type SpotifySession,
} from "@/lib/spotify/session";

/** Refresh slightly before the access token actually expires. */
const REFRESH_MARGIN_MS = 60_000;

/**
 * Refreshes the Spotify access token when it is about to expire, so server components
 * always read a valid session. Cookies can only be written from Route Handlers, Server
 * Actions and Proxy, which is why the refresh lives here.
 */
export async function proxy(request: NextRequest) {
  const raw = request.cookies.get(SESSION_COOKIE)?.value;
  if (!raw) return NextResponse.next();

  const session = decodeSession(raw);
  if (!session) return withoutSession(request);

  if (session.expiresAt - REFRESH_MARGIN_MS > Date.now()) return NextResponse.next();

  if (!session.refreshToken) return withoutSession(request);

  const result = await refreshSession(session);
  // Network hiccup: keep the session and let the page fall back gracefully.
  if (result === "error") return NextResponse.next();
  if (result === "invalid") return withoutSession(request);

  const encoded = encodeSession(result);
  const headers = new Headers(request.headers);
  headers.set("cookie", replaceCookie(request.headers.get("cookie") ?? "", SESSION_COOKIE, encoded));

  const response = NextResponse.next({ request: { headers } });
  response.cookies.set(SESSION_COOKIE, encoded, sessionCookieOptions(SESSION_MAX_AGE));
  return response;
}

/** Hides the session cookie from downstream routes and tells the browser to drop it. */
function withoutSession(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("cookie", removeCookie(request.headers.get("cookie") ?? "", SESSION_COOKIE));

  const response = NextResponse.next({ request: { headers } });
  response.cookies.delete({ name: SESSION_COOKIE, path: "/" });
  return response;
}

async function refreshSession(
  session: SpotifySession,
): Promise<SpotifySession | "invalid" | "error"> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  if (!clientId || !session.refreshToken) return "invalid";

  let response: Response;
  try {
    response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: session.refreshToken,
        client_id: clientId,
      }),
      cache: "no-store",
    });
  } catch {
    return "error";
  }

  if (response.status === 400 || response.status === 401) return "invalid";
  if (!response.ok) return "error";

  try {
    const tokens = (await response.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
    };
    if (!tokens.access_token) return "error";
    return {
      ...session,
      accessToken: tokens.access_token,
      // Spotify may rotate the refresh token; keep the new one when present.
      refreshToken: tokens.refresh_token ?? session.refreshToken,
      expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
    };
  } catch {
    return "error";
  }
}

function replaceCookie(header: string, name: string, value: string) {
  const parts = header
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith(`${name}=`));
  parts.push(`${name}=${value}`);
  return parts.join("; ");
}

function removeCookie(header: string, name: string) {
  return header
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith(`${name}=`))
    .join("; ");
}

export const config = {
  // Skip static assets and the auth routes themselves.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|landing/|fonts/|auth/spotify).*)"],
};
