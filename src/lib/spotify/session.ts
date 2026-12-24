export const SESSION_COOKIE = "sypotify_session";

/** Path the user lands on after a successful Spotify login. */
export const APP_ENTRY_PATH = "/home";

export interface SpotifySession {
  user: {
    id: string;
    displayName: string;
    /** Profile image URL from Spotify, when the user has one. */
    image?: string;
    product?: string;
    country?: string;
  };
  accessToken: string;
  refreshToken?: string;
  /** Unix timestamp in milliseconds when the access token expires. */
  expiresAt: number;
}

export const SESSION_COOKIE_PATH = "/";

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: SESSION_COOKIE_PATH,
    maxAge,
  };
}

/** How long the cookie lives: as long as the refresh token (or an hour without one). */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export function encodeSession(session: SpotifySession) {
  return Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
}

export function decodeSession(value: string): SpotifySession | null {
  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (!parsed?.user?.id || !parsed?.accessToken) return null;
    return parsed as SpotifySession;
  } catch {
    return null;
  }
}
