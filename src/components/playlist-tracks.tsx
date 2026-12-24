"use client";

import Image from "next/image";
import { ExternalIcon, PlaylistIcon, ShareMusicIcon } from "./icons";
import { useOpenShare } from "./share-provider";
import { faDigits } from "@/lib/format";
import type { PlaylistTrack } from "@/lib/spotify/api";
import type { Track } from "@/lib/types";

/** Track list of a playlist. Each row can be opened in Spotify or shared as a post. */
export function PlaylistTracks({ tracks }: { tracks: PlaylistTrack[] }) {
  const openShare = useOpenShare();

  function share(track: PlaylistTrack) {
    const shareable: Track = {
      id: track.id,
      title: track.title,
      artist: track.artist,
      album: track.album,
      cover: track.cover,
      spotifyUrl: track.spotifyUrl,
    };
    openShare(shareable);
  }

  return (
    <ol className="flex flex-col gap-0.5">
      {tracks.map((track, index) => (
        <li
          key={`${track.id}-${index}`}
          className="group flex items-center gap-2 rounded-xl px-2 py-2 transition-colors hover:bg-sp-card sm:gap-3"
        >
          <span className="hidden w-6 shrink-0 text-center text-xs text-sp-secondary tabular-nums sm:block">
            {faDigits(index + 1)}
          </span>

          <span className="relative size-11 shrink-0 overflow-hidden rounded-md bg-sp-card">
            {track.cover ? (
              <Image src={track.cover} alt="" fill sizes="44px" className="object-cover" />
            ) : (
              <PlaylistIcon className="absolute inset-0 m-auto size-5 text-sp-secondary" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">
              <bdi>{track.title}</bdi>
            </p>
            <p className="truncate text-xs text-sp-secondary">
              <bdi>{track.artist}</bdi>
              {track.album && (
                <>
                  {" · "}
                  <bdi>{track.album}</bdi>
                </>
              )}
            </p>
          </div>

          {!track.isLocal && (
            <>
              <a
                href={track.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`باز کردن ${track.title} در اسپاتیفای`}
                title="باز کردن در اسپاتیفای"
                className="hidden size-9 shrink-0 place-items-center rounded-full text-sp-secondary transition-colors hover:bg-sp-hover hover:text-sp-white sm:grid"
              >
                <ExternalIcon size={16} />
              </a>
              <button
                type="button"
                onClick={() => share(track)}
                aria-label={`به اشتراک گذاشتن ${track.title}`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-sp-border bg-sp-surface/70 px-3 text-xs font-bold text-sp-near-white transition-colors hover:border-sp-green hover:bg-sp-hover hover:text-sp-green"
              >
                <ShareMusicIcon size={16} />
                به اشتراک گذاشتن
              </button>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
