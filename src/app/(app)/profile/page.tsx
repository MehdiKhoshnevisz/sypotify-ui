import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileView } from "@/components/profile-view";
import {
  getSpotifyProfile,
  getSpotifyStats,
  getTopArtists,
  spotifyProfileUrl,
  type SpotifyProfile,
} from "@/lib/spotify/api";
import { getSession } from "@/lib/spotify/auth";

export const metadata: Metadata = { title: "پروفایل من · سایپوتیفای" };

// Reads the session cookie and the Spotify API, so it renders per request.
export const instant = false;

export default async function MyProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [profileResult, statsResult, artistsResult] = await Promise.allSettled([
    getSpotifyProfile(session),
    getSpotifyStats(session),
    getTopArtists(session, 6),
  ]);

  // Fall back to what the login callback stored in the session when /v1/me is unreachable.
  const profile: SpotifyProfile =
    profileResult.status === "fulfilled"
      ? profileResult.value
      : {
          id: session.user.id,
          displayName: session.user.displayName,
          image: session.user.image,
          country: session.user.country,
          product: session.user.product,
          url: spotifyProfileUrl(session.user.id),
        };

  return (
    <ProfileView
      spotify={{
        profile,
        stats:
          statsResult.status === "fulfilled"
            ? statsResult.value
            : { playlists: null },
        topArtists: artistsResult.status === "fulfilled" ? artistsResult.value : [],
      }}
    />
  );
}
