import { CATALOG } from "./mock-data";
import type { Track } from "./types";

// open.spotify.com/track/<id>, with optional /intl-xx/ prefix and ?si= query; or spotify:track:<id>.
const TRACK_URL =
  /^(?:https?:\/\/)?open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-z]+)?\/)?track\/([A-Za-z0-9]{22})(?:[/?#].*)?$/i;
const TRACK_URI = /^spotify:track:([A-Za-z0-9]{22})$/;
const OTHER_SPOTIFY = /^(?:https?:\/\/)?open\.spotify\.com\/|^spotify:/i;

export type ParsedLink =
  | { ok: true; trackId: string }
  | { ok: false; error: string };

export function parseSpotifyTrackLink(input: string): ParsedLink {
  const value = input.trim();
  if (!value) return { ok: false, error: "لینک آهنگ رو وارد کن." };

  const match = value.match(TRACK_URL) ?? value.match(TRACK_URI);
  if (match) return { ok: true, trackId: match[1] };

  if (OTHER_SPOTIFY.test(value)) {
    return {
      ok: false,
      error: "فعلاً فقط لینک آهنگ پشتیبانی می‌شه، نه آلبوم، پلی‌لیست یا هنرمند.",
    };
  }
  return { ok: false, error: "این لینک آهنگ اسپاتیفای نیست. از «Share › Copy Song Link» کپی کن." };
}

export function sampleLink(sampleId: string) {
  return `https://open.spotify.com/track/${sampleId}`;
}

export const SAMPLE_TRACKS = CATALOG.filter((t) => t.sampleId);

// Stable string hash so the same link always previews the same mock track.
function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Look up track details for a Spotify track id.
 * There is no Spotify API in the MVP, so this resolves to a catalog track after a short delay.
 * Swap the body for a real API call later; callers already handle the async result.
 */
export async function resolveTrack(trackId: string, signal?: AbortSignal): Promise<Track> {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 650);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

  const sample = CATALOG.find((t) => t.sampleId === trackId);
  if (sample) return { ...toTrack(sample), id: trackId };

  const picked = toTrack(CATALOG[hash(trackId) % CATALOG.length]);
  // The details are mock, but the link opens the track the user actually pasted.
  return { ...picked, id: trackId, spotifyUrl: `https://open.spotify.com/track/${trackId}` };
}

function toTrack({ id, title, artist, album, cover, spotifyUrl }: Track): Track {
  return { id, title, artist, album, cover, spotifyUrl };
}
