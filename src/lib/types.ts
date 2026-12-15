export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  /** Image URL or data URL. Without it, the avatar shows initials. */
  avatar?: string;
}

export interface Track {
  /** Spotify track id when known, otherwise a local id. */
  id: string;
  title: string;
  artist: string;
  album: string;
  /** Path under /public. Without it, a generated cover is shown. */
  cover?: string;
  spotifyUrl: string;
}

export interface Post {
  id: string;
  userId: string;
  track: Track;
  caption: string;
  /** ISO date string. */
  createdAt: string;
  /** Likes from other people. The current user's like is added on top from `liked`. */
  likeCount: number;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  /** Release year, for example 2011. */
  year: number;
  trackCount: number;
  /** Path under /public. Without it, a generated cover is shown. */
  cover?: string;
  spotifyUrl: string;
}
