import type { SpotifySession } from "./session";

const API_BASE = "https://api.spotify.com/v1";

export class SpotifyApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "SpotifyApiError";
  }
}

async function spotifyFetch<T>(path: string, session: SpotifySession): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = "";
    try {
      detail = (await response.json())?.error?.message ?? "";
    } catch {
      // Non-JSON error body; the status code is enough.
    }
    throw new SpotifyApiError(response.status, detail || `Spotify API responded ${response.status}`);
  }

  return (await response.json()) as T;
}

// ---------- Raw Spotify payloads (only the fields we read) ----------

interface SpotifyImage {
  url?: string | null;
}

interface SpotifyExternalUrls {
  spotify?: string;
}

interface RawProfile {
  id: string;
  display_name: string | null;
  country?: string;
  product?: string;
  followers?: { total: number };
  images?: SpotifyImage[];
  external_urls?: SpotifyExternalUrls;
}

interface RawPaging<T> {
  items: T[];
  total: number;
}

interface RawArtist {
  id: string;
  name: string;
  genres?: string[];
  images?: SpotifyImage[];
  external_urls?: SpotifyExternalUrls;
}

interface RawPlaylist {
  id: string;
  name: string;
  description?: string | null;
  images?: (SpotifyImage | null)[];
  owner?: { id?: string; display_name?: string | null };
  /** Spotify renamed `tracks` to `items` on the playlist object; support both. */
  tracks?: { total: number };
  items?: { total: number };
  external_urls?: SpotifyExternalUrls;
}

interface RawTrack {
  id?: string | null;
  type?: string;
  name?: string;
  is_local?: boolean;
  duration_ms?: number;
  artists?: { name: string }[];
  album?: { name?: string; images?: SpotifyImage[] };
  external_urls?: SpotifyExternalUrls;
}

interface RawPlaylistItem {
  added_at?: string;
  /** Newer responses wrap the track in `item`; older ones use `track` (which can be `false`). */
  item?: RawTrack | null;
  track?: RawTrack | boolean | null;
}

// ---------- Product shapes ----------

export interface SpotifyProfile {
  id: string;
  displayName: string;
  image?: string;
  country?: string;
  product?: string;
  followers?: number;
  url: string;
}

export interface SpotifyStats {
  playlists: number | null;
}

export interface TopArtist {
  id: string;
  name: string;
  image?: string;
  url: string;
  genres: string[];
}

export interface PlaylistSummary {
  id: string;
  name: string;
  description: string;
  image?: string;
  /** Total tracks Spotify reports for the playlist, including ones not loaded yet. */
  trackCount: number;
  ownerName: string;
  spotifyUrl: string;
}

export interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover?: string;
  durationMs: number;
  spotifyUrl: string;
  addedAt?: string;
  /** Local files have no Spotify id, so they cannot be shared as a Spotify link. */
  isLocal?: boolean;
}

export interface PlaylistDetail extends PlaylistSummary {
  tracks: PlaylistTrack[];
}

export function spotifyProfileUrl(id: string) {
  return `https://open.spotify.com/user/${encodeURIComponent(id)}`;
}

export function playlistUrl(id: string) {
  return `https://open.spotify.com/playlist/${id}`;
}

function firstImage(images?: (SpotifyImage | null)[]) {
  return images?.find((image) => image?.url)?.url ?? undefined;
}

// ---------- Endpoints ----------

/** `/v1/me`: the signed-in user's profile. */
export async function getSpotifyProfile(session: SpotifySession): Promise<SpotifyProfile> {
  const me = await spotifyFetch<RawProfile>("/me", session);
  return {
    id: me.id,
    displayName: me.display_name ?? me.id,
    image: firstImage(me.images),
    country: me.country,
    product: me.product,
    followers: me.followers?.total,
    url: me.external_urls?.spotify ?? spotifyProfileUrl(me.id),
  };
}

/** Counts for the profile stats row. Fails soft so a missing scope does not blank the page. */
export async function getSpotifyStats(session: SpotifySession): Promise<SpotifyStats> {
  try {
    const playlists = await spotifyFetch<RawPaging<RawPlaylist>>("/me/playlists?limit=1", session);
    return { playlists: playlists.total };
  } catch {
    return { playlists: null };
  }
}

/** The user's most played artists over the last few months. */
export async function getTopArtists(session: SpotifySession, limit = 6): Promise<TopArtist[]> {
  const data = await spotifyFetch<RawPaging<RawArtist>>(
    `/me/top/artists?limit=${limit}&time_range=medium_term`,
    session,
  );
  return data.items.map((artist) => ({
    id: artist.id,
    name: artist.name,
    image: firstImage(artist.images),
    url: artist.external_urls?.spotify ?? `https://open.spotify.com/artist/${artist.id}`,
    genres: artist.genres ?? [],
  }));
}

function mapPlaylist(raw: RawPlaylist): PlaylistSummary {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description ?? "",
    image: firstImage(raw.images),
    trackCount: raw.tracks?.total ?? raw.items?.total ?? 0,
    ownerName: raw.owner?.display_name ?? raw.owner?.id ?? "",
    spotifyUrl: raw.external_urls?.spotify ?? playlistUrl(raw.id),
  };
}

/** The user's own playlist list (public, private and collaborative). */
export async function getPlaylists(session: SpotifySession, max = 100): Promise<PlaylistSummary[]> {
  const pageSize = 50;
  const playlists: PlaylistSummary[] = [];

  for (let offset = 0; offset < max; offset += pageSize) {
    const page = await spotifyFetch<RawPaging<RawPlaylist>>(
      `/me/playlists?limit=${pageSize}&offset=${offset}`,
      session,
    );
    for (const item of page.items) {
      if (item?.id) playlists.push(mapPlaylist(item));
    }
    if (page.items.length < pageSize || offset + pageSize >= page.total) break;
  }

  return playlists;
}

/** Fetches one page of playlist entries, preferring the newer `/items` endpoint over `/tracks`. */
async function fetchPlaylistItems(
  session: SpotifySession,
  playlistId: string,
  offset: number,
  limit: number,
): Promise<RawPaging<RawPlaylistItem>> {
  const query = `limit=${limit}&offset=${offset}`;
  const id = encodeURIComponent(playlistId);
  try {
    return await spotifyFetch<RawPaging<RawPlaylistItem>>(`/playlists/${id}/items?${query}`, session);
  } catch (error) {
    if (error instanceof SpotifyApiError && (error.status === 404 || error.status === 400)) {
      return spotifyFetch<RawPaging<RawPlaylistItem>>(`/playlists/${id}/tracks?${query}`, session);
    }
    throw error;
  }
}

/** Playlist details plus its first tracks, in playlist order. */
export async function getPlaylist(
  session: SpotifySession,
  playlistId: string,
  maxTracks = 200,
): Promise<PlaylistDetail> {
  const raw = await spotifyFetch<RawPlaylist>(
    `/playlists/${encodeURIComponent(playlistId)}`,
    session,
  );
  const summary = mapPlaylist(raw);
  const tracks: PlaylistTrack[] = [];
  const pageSize = 100;

  for (let offset = 0; offset < maxTracks; offset += pageSize) {
    const page = await fetchPlaylistItems(session, playlistId, offset, pageSize);

    for (const row of page.items) {
      const track = row.item ?? (typeof row.track === "object" ? row.track : null);
      if (!track?.name) continue;
      // Skip podcast episodes and other non-track entries.
      if (track.type && track.type !== "track") continue;

      const spotifyUrl = track.external_urls?.spotify;
      tracks.push({
        id: track.id ?? `local-${offset + tracks.length}`,
        title: track.name,
        artist: (track.artists ?? []).map((a) => a.name).join("، "),
        album: track.album?.name ?? "",
        cover: firstImage(track.album?.images),
        durationMs: track.duration_ms ?? 0,
        spotifyUrl: spotifyUrl ?? (track.id ? `https://open.spotify.com/track/${track.id}` : ""),
        addedAt: row.added_at,
        isLocal: Boolean(track.is_local) || !spotifyUrl,
      });
    }

    if (page.items.length < pageSize || offset + pageSize >= page.total) break;
  }

  return { ...summary, tracks };
}
