"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, EmptyState, RelativeTime, Skeleton } from "@kashi-ui/react";
import { AlbumCover } from "./album-cover";
import { EditProfileDialog } from "./edit-profile-dialog";
import { EditIcon, PlayIcon, ShareMusicIcon, TrashIcon, UserIcon } from "./icons";
import { LikeButton } from "./like-button";
import { GLASS_CARD, deleteWithUndo } from "./post-card";
import { useOpenShare } from "./share-provider";
import { UserAvatar } from "./user-avatar";
import { isMe, useHydrated, usePosts, useUsers } from "@/lib/store";
import { fa } from "@/lib/format";
import type { Post, User } from "@/lib/types";

/** Profile page body. Without a username it shows the current user's own profile. */
export function ProfileView({ username }: { username?: string }) {
  const users = useUsers();
  const posts = usePosts();
  const hydrated = useHydrated();
  const openShare = useOpenShare();
  const [editOpen, setEditOpen] = useState(false);
  // Remounts the edit dialog on each open so its fields start from the latest profile.
  const [editKey, setEditKey] = useState(0);

  const user = username === undefined ? users[0] : users.find((u) => u.username === username);

  if (!user) {
    return (
      <EmptyState
        className={GLASS_CARD}
        size="lg"
        icon={<UserIcon size={28} />}
        title="این کاربر پیدا نشد"
        description="شاید نام کاربری عوض شده یا اشتباه تایپ شده."
        actions={
          <Button as={Link} href="/home" variant="secondary" shape="pill">
            برگشت به خانه
          </Button>
        }
      />
    );
  }

  const own = isMe(user.id);
  const userPosts = posts.filter((p) => p.userId === user.id);

  return (
    <div className="flex flex-col gap-8">
      <ProfileHeader
        user={user}
        own={own}
        count={hydrated ? userPosts.length : null}
        covers={hydrated ? userPosts.flatMap((p) => (p.track.cover ? [p.track.cover] : [])).slice(0, 4) : []}
        onEdit={() => {
          setEditKey((k) => k + 1);
          setEditOpen(true);
        }}
        onShare={openShare}
      />

      <section aria-labelledby="profile-tracks" className="flex flex-col gap-4">
        <h2 id="profile-tracks" className="text-lg font-bold">
          {own ? "آهنگ‌هایی که به اشتراک گذاشتی" : "آهنگ‌های به اشتراک گذاشته"}
        </h2>

        {!hydrated ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={`${GLASS_CARD} p-3`}>
                <Skeleton width="100%" height={150} />
                <Skeleton className="mt-3" width="70%" height={12} />
                <Skeleton className="mt-2" width="45%" height={10} />
              </div>
            ))}
          </div>
        ) : userPosts.length === 0 ? (
          <EmptyState
            className={GLASS_CARD}
            icon={<ShareMusicIcon size={28} />}
            title={own ? "هنوز آهنگی به اشتراک نذاشتی" : "هنوز آهنگی اینجا نیست"}
            description={
              own
                ? "اولین آهنگت رو بذار تا بقیه بدونن این روزا چی گوش می‌دی."
                : `${user.displayName} هنوز آهنگی به اشتراک نذاشته.`
            }
            actions={
              own && (
                <Button variant="primary" shape="pill" onClick={openShare}>
                  اشتراک آهنگ
                </Button>
              )
            }
          />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {userPosts.map((post) => (
              <li key={post.id}>
                <TrackTile post={post} own={own} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {own && <EditProfileDialog key={editKey} me={user} open={editOpen} onOpenChange={setEditOpen} />}
    </div>
  );
}

function ProfileHeader({
  user,
  own,
  count,
  covers,
  onEdit,
  onShare,
}: {
  user: User;
  own: boolean;
  count: number | null;
  covers: string[];
  onEdit: () => void;
  onShare: () => void;
}) {
  return (
    <section className={`${GLASS_CARD} relative overflow-hidden`}>
      {/* Banner: a soft mosaic of the covers this person shared, so each profile takes on their taste's colours. */}
      <div className="relative h-32 overflow-hidden bg-sp-surface-mid md:h-44" aria-hidden="true">
        {covers.length > 0 && (
          <div className="absolute inset-0 grid grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="relative">
                <Image src={covers[i % covers.length]} alt="" fill sizes="25vw" className="object-cover" />
              </div>
            ))}
          </div>
        )}
        <div className="absolute inset-0 bg-sp-base/40 backdrop-blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-sp-surface to-transparent" />
      </div>

      <div className="relative -mt-12 flex flex-col gap-4 px-5 pb-5 md:-mt-14 md:px-7 md:pb-7">
        <div className="flex items-end justify-between gap-3">
          <UserAvatar user={user} size="2xl" className="rounded-full ring-4 ring-sp-surface" />
          <div className="flex gap-2">
            {own && (
              <>
                <Button variant="secondary" shape="pill" size="md" onClick={onEdit} iconStart={<EditIcon size={18} />}>
                  ویرایش پروفایل
                </Button>
                <Button
                  variant="primary"
                  shape="pill"
                  size="md"
                  iconOnly
                  aria-label="اشتراک آهنگ"
                  onClick={onShare}
                  className="sm:hidden"
                >
                  <ShareMusicIcon size={18} />
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold md:text-3xl">{user.displayName}</h1>
          <p dir="ltr" className="text-end text-sm text-sp-secondary">@{user.username}</p>
        </div>

        {user.bio ? (
          <p dir="auto" className="max-w-prose text-[15px] leading-7 text-sp-near-white">{user.bio}</p>
        ) : own ? (
          <button type="button" onClick={onEdit} className="self-start text-sm text-sp-secondary underline-offset-4 hover:text-sp-white hover:underline">
            یه بیو کوتاه درباره سلیقه‌ت بنویس
          </button>
        ) : null}

        <div className="flex items-center gap-2 self-start rounded-sp-full bg-sp-base/60 px-4 py-2 text-sm">
          <ShareMusicIcon size={16} className="text-sp-green" />
          {count === null ? (
            <Skeleton width={90} height={12} />
          ) : (
            <span>
              <span className="font-bold tabular-nums">{fa(count)}</span>
              <span className="text-sp-secondary"> آهنگ به اشتراک گذاشته</span>
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

function TrackTile({ post, own }: { post: Post; own: boolean }) {
  const { track } = post;
  return (
    <article className={`sp-rise group/card ${GLASS_CARD} flex h-full flex-col p-3 hover:border-white/[0.12] hover:bg-sp-surface/75 hover:shadow-sp-elevated`}>
      <a
        href={track.spotifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`پخش ${track.title} در اسپاتیفای`}
        className="group/cover relative block rounded-sp-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sp-green"
      >
        <AlbumCover track={track} sizes="(min-width: 640px) 220px, 45vw" />
        <span className="absolute bottom-2 end-2 grid size-10 place-items-center rounded-full bg-sp-green text-sp-on-green shadow-sp-elevated transition duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover/cover:translate-y-0 sm:group-hover/cover:opacity-100 sm:group-focus-visible/cover:translate-y-0 sm:group-focus-visible/cover:opacity-100">
          <PlayIcon size={18} />
        </span>
      </a>
      <p className="mt-3 truncate text-sm font-bold"><bdi>{track.title}</bdi></p>
      <p className="truncate text-xs text-sp-secondary"><bdi>{track.artist}</bdi></p>
      {post.caption && (
        <p dir="auto" className="mt-2 line-clamp-2 text-xs leading-5 text-sp-near-white">{post.caption}</p>
      )}
      <div className="mt-auto flex items-center justify-between gap-1 pt-2">
        <RelativeTime date={new Date(post.createdAt)} className="truncate text-[11px] text-sp-secondary" />
        <div className="flex items-center">
          {own && (
            <button
              type="button"
              aria-label="حذف پست"
              onClick={() => deleteWithUndo(post.id)}
              className="grid size-8 place-items-center rounded-full text-sp-secondary transition hover:bg-white/[0.06] hover:text-sp-negative md:opacity-0 md:group-hover/card:opacity-100 md:focus-visible:opacity-100"
            >
              <TrashIcon size={16} />
            </button>
          )}
          <LikeButton post={post} size="sm" />
        </div>
      </div>
    </article>
  );
}
