"use client";

import { useEffect } from "react";
import { syncSpotifyUser } from "@/lib/store";

/** Copies the signed-in Spotify account onto the client store's current user. */
export function SpotifyUserSync({
  user,
}: {
  user: { id: string; displayName: string; image?: string };
}) {
  useEffect(() => {
    syncSpotifyUser(user);
  }, [user]);

  return null;
}
