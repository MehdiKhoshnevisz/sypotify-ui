import { cookies } from "next/headers";

import {
  SESSION_COOKIE,
  decodeSession,
  type SpotifySession,
} from "./session";

export * from "./session";

/** Reads the current Spotify session, or null when the user is signed out. */
export async function getSession(): Promise<SpotifySession | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return value ? decodeSession(value) : null;
}
