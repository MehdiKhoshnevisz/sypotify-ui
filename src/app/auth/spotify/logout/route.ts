import { NextResponse } from "next/server";

import { SESSION_COOKIE, SESSION_COOKIE_PATH } from "@/lib/spotify/auth";

export async function GET() {
  const appUrl = process.env.APP_URL!;

  const response = NextResponse.redirect(`${appUrl}/`);

  // The PKCE cookies were set with a narrower path, so delete them with the same path.
  response.cookies.delete({ name: "spotify_verifier", path: "/auth/spotify" });
  response.cookies.delete({ name: "spotify_state", path: "/auth/spotify" });
  response.cookies.delete({ name: SESSION_COOKIE, path: SESSION_COOKIE_PATH });

  return response;
}
