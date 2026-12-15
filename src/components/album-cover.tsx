import Image from "next/image";
import type { Track } from "@/lib/types";
import { cn } from "@/lib/format";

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
    <div className={cn("@container relative aspect-square overflow-hidden rounded-sp-sm bg-sp-card", className)}>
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
      className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-sp-card via-sp-surface-mid to-sp-base p-[12%] transition-transform duration-500 ease-out group-hover/cover:scale-105"
    >
      <svg viewBox="0 0 64 40" className="w-1/3 text-sp-green" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
          <path d="M6 15v10M22 5v30M38 10v20M54 16v8" />
        </g>
      </svg>
      <span dir="auto" className="line-clamp-2 text-[clamp(1rem,12cqw,2.5rem)] font-bold leading-tight text-sp-white">
        {title}
      </span>
    </div>
  );
}
