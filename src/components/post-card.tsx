"use client";

import Image from "next/image";
import Link from "next/link";
import { RelativeTime, Skeleton, toast } from "@kashi-ui/react";
import { AlbumCover } from "./album-cover";
import { ExternalIcon, PlayIcon, TrashIcon } from "./icons";
import { LikeButton } from "./like-button";
import { UserAvatar, profileHref } from "./user-avatar";
import { deletePost, isMe } from "@/lib/store";
import type { Post, User } from "@/lib/types";

const GLASS_CARD =
  "rounded-sp-md bg-sp-surface/35 backdrop-blur-xl transition-[background-color,box-shadow] duration-300";

/** Post cards are borderless glass surfaces. */
const POST_CARD =
  "rounded-sp-md bg-sp-surface/35 backdrop-blur-xl transition-[background-color,box-shadow] duration-300";

/** Deletes a post and offers an undo in the toast. */
export function deleteWithUndo(postId: string) {
  const undo = deletePost(postId);
  toast({
    title: "پست حذف شد",
    action: { label: "برگردون", onClick: undo },
    duration: 6000,
  });
}

/** Feed variant: square, edge-to-edge rows, like a timeline. */
const FLAT_POST_CARD =
  "rounded-sp-md bg-sp-surface/35 backdrop-blur-xl transition-[background-color,box-shadow] duration-300";

export function PostCard({
  post,
  author,
  priority,
  flat,
}: {
  post: Post;
  author: User;
  priority?: boolean;
  flat?: boolean;
}) {
  const { track } = post;
  const href = profileHref(author);
  const own = isMe(post.userId);

  return (
    <article
      className={`sp-rise group/card ${flat ? FLAT_POST_CARD : POST_CARD} p-4 hover:bg-white/[0.04] hover:shadow-sp-elevated sm:p-5`}
      aria-label={`${author.displayName}: ${track.title} از ${track.artist}`}
    >
      {/* Who shared it */}
      <header className="flex items-center gap-3">
        <Link
          href={href}
          className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sp-green/60"
        >
          <UserAvatar user={author} size="lg" />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            className="block truncate text-sm font-bold hover:underline"
          >
            {author.displayName}
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-sp-secondary">
            <RelativeTime
              date={new Date(post.createdAt)}
              className="shrink-0"
            />
          </div>
        </div>
        {own && (
          <button
            type="button"
            onClick={() => deleteWithUndo(post.id)}
            aria-label="حذف پست"
            className="grid size-9 place-items-center rounded-full text-sp-secondary opacity-100 transition hover:bg-white/[0.06] hover:text-sp-negative focus-visible:opacity-100 md:opacity-0 md:group-hover/card:opacity-100"
          >
            <TrashIcon size={18} />
          </button>
        )}
      </header>

      {post.caption && (
        <p
          dir="auto"
          className="mt-3 whitespace-pre-line text-[15px] leading-7 text-sp-near-white"
        >
          {post.caption}
        </p>
      )}

      {/* The music: the visual focus. The cover's own colours glow softly behind it. */}
      <div className="relative mt-4 overflow-hidden rounded-sp-md bg-sp-base/50">
        {track.cover && (
          <Image
            src={track.cover}
            alt=""
            fill
            sizes="200px"
            className="scale-150 object-cover opacity-30 blur-3xl saturate-150"
          />
        )}
        <div className="relative flex items-center gap-4 p-3 sm:gap-5 sm:p-4">
          <a
            href={track.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`پخش ${track.title} در اسپاتیفای`}
            className="group/cover relative w-24 shrink-0 rounded-sp-md shadow-sp-dialog focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sp-green sm:w-32"
          >
            <AlbumCover
              track={track}
              sizes="(min-width: 640px) 128px, 96px"
              priority={priority}
            />
            <span className="absolute bottom-2 end-2 grid size-10 place-items-center rounded-full bg-sp-green text-sp-on-green shadow-sp-elevated transition duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover/cover:translate-y-0 sm:group-hover/cover:opacity-100 sm:group-focus-visible/cover:translate-y-0 sm:group-focus-visible/cover:opacity-100">
              <PlayIcon size={18} />
            </span>
          </a>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="line-clamp-2 text-lg font-bold leading-snug sm:text-xl">
              <bdi>{track.title}</bdi>
            </h3>
            <p className="truncate text-sm text-sp-near-white">
              <bdi>{track.artist}</bdi>
            </p>
            <p className="truncate text-xs text-sp-secondary">
              <bdi>{track.album}</bdi>
            </p>
            <a
              href={track.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex h-8 items-center gap-1.5 self-start rounded-sp-full px-3 text-xs font-bold text-sp-secondary transition-colors hover:bg-white/[0.06] hover:text-sp-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sp-green/60"
            >
              باز کردن در Spotify
              <ExternalIcon size={14} />
            </a>
          </div>
        </div>
      </div>

      <footer className="mt-3 flex items-center gap-2">
        <LikeButton post={post} />
      </footer>
    </article>
  );
}

export function PostCardSkeleton({ flat }: { flat?: boolean }) {
  return (
    <div className={`${flat ? FLAT_POST_CARD : POST_CARD} p-4 sm:p-5`} aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton circle width={40} height={40} />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton width="30%" height={12} />
          <Skeleton width="20%" height={10} />
        </div>
      </div>
      <Skeleton className="mt-4" width="70%" height={12} />
      <div className="mt-4 flex items-center gap-4 rounded-sp-md bg-sp-base/50 p-3 sm:p-4">
        <Skeleton className="size-28 shrink-0 sm:size-40" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton width="55%" height={16} />
          <Skeleton width="35%" height={12} />
        </div>
      </div>
    </div>
  );
}

export { GLASS_CARD };
