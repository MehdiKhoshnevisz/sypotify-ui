import Image from "next/image";
import { cn } from "@/lib/format";
import { PlaylistIcon } from "./icons";

/** Square playlist art with a generated fallback when Spotify has no image. */
export function PlaylistCover({
  playlist,
  sizes,
  className,
  priority,
}: {
  playlist: { name: string; image?: string };
  /** next/image sizes hint. */
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("@container relative aspect-square overflow-hidden rounded-sp-md bg-sp-card", className)}>
      {playlist.image ? (
        <Image
          src={playlist.image}
          alt={playlist.name}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover/cover:scale-105"
        />
      ) : (
        <div
          role="img"
          aria-label={playlist.name}
          className="absolute inset-0 grid place-items-center bg-gradient-to-br from-sp-card via-sp-surface-mid to-sp-base transition-transform duration-500 ease-out group-hover/cover:scale-105"
        >
          <PlaylistIcon className="size-1/3 text-sp-secondary" />
        </div>
      )}
    </div>
  );
}
