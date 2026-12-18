import { NextResponse } from "next/server";

export async function GET() {
  const appUrl = process.env.APP_URL!;

  const response = NextResponse.redirect(`${appUrl}/`);

  response.cookies.delete("spotify_verifier");
  response.cookies.delete("spotify_state");

  return response;
}
