import Image from "next/image";
import type { Track } from "@/lib/types";
import { cn } from "@/lib/format";
import { LogoMark } from "./logo";

/**
 * Square album art with the DESIGN.md 6px clip. Tracks without art get a generated cover
 * (charcoal with the sound-wave motif and the title's first letter) so the layout never breaks.
 */
export function AlbumCover({
  track,
  sizes,
  className,
  priority,
}: {
  track: Pick<Track, "title" | "artist" | "cover">;
  /** next/image sizes hint. */
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("@container relative aspect-square overflow-hidden rounded-sp-md bg-sp-card", className)}>
      {track.cover ? (
        <Image
          src={track.cover}
          alt={`${track.title} از ${track.artist}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover/cover:scale-105"
        />
      ) : (
        <GeneratedCover title={track.title} />
      )}
    </div>
  );
}

function GeneratedCover({ title }: { title: string }) {
  return (
    <div
      role="img"
      aria-label={title}
      className="absolute inset-0 grid place-items-center bg-gradient-to-br from-sp-card via-sp-surface-mid to-sp-base transition-transform duration-500 ease-out group-hover/cover:scale-105"
    >
      <LogoMark className="size-1/2" />
    </div>
  );
}
