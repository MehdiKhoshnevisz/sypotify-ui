"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, EmptyState, Skeleton } from "@kashi-ui/react";
import { EditProfileDialog } from "./edit-profile-dialog";
import { EditIcon, FollowIcon, FollowingIcon, LogoutIcon, ShareMusicIcon, UserIcon } from "./icons";
import { GLASS_CARD, PostCard, PostCardSkeleton } from "./post-card";
import { useOpenShare } from "./share-provider";
import { UserAvatar } from "./user-avatar";
import { isMe, toggleFollow, useHydrated, useIsFollowing, usePosts, useUsers } from "@/lib/store";
import { fa } from "@/lib/format";
import type { User } from "@/lib/types";

/** Profile page body. Without a username it shows the current user's own profile. */
export function ProfileView({ username }: { username?: string }) {
  const users = useUsers();
  const posts = usePosts();
  const hydrated = useHydrated();
  const openShare = useOpenShare();
  const [editOpen, setEditOpen] = useState(false);
  // Remounts the edit dialog on each open so its fields start from the latest profile.
  const [editKey, setEditKey] = useState(0);

  const user =
    username === undefined
      ? users[0]
      : users.find((u) => u.username === username);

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
        covers={
          hydrated
            ? userPosts
                .flatMap((p) => (p.track.cover ? [p.track.cover] : []))
                .slice(0, 4)
            : []
        }
        onEdit={() => {
          setEditKey((k) => k + 1);
          setEditOpen(true);
        }}
      />

      <section aria-labelledby="profile-tracks" className="flex flex-col gap-4">
        <h2 id="profile-tracks" className="text-lg font-bold">
          {own ? "آهنگ‌هایی که به اشتراک گذاشتی" : "آهنگ‌های به اشتراک گذاشته"}
        </h2>

        {!hydrated ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : userPosts.length === 0 ? (
          <EmptyState
            className={GLASS_CARD}
            icon={<ShareMusicIcon size={28} />}
            title={
              own ? "هنوز آهنگی به اشتراک نذاشتی" : "هنوز آهنگی اینجا نیست"
            }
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
          <ul className="flex flex-col gap-4">
            {userPosts.map((post, i) => (
              <li key={post.id}>
                <PostCard post={post} author={user} priority={i < 2} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {own && (
        <EditProfileDialog
          key={editKey}
          me={user}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}
    </div>
  );
}

/** Follow toggle with an icon. Mobile shows the icon only; wider screens add the label. */
function FollowButton({ userId }: { userId: string }) {
  const following = useIsFollowing(userId);
  const Icon = following ? FollowingIcon : FollowIcon;
  const label = following ? "دنبال می‌کنی" : "دنبال کردن";
  const variant = following ? "secondary" : "primary";

  return (
    <>
      {/* Mobile: icon only. */}
      <Button
        variant={variant}
        shape="pill"
        size="md"
        iconOnly
        aria-label={label}
        onClick={() => toggleFollow(userId)}
        className="sm:hidden"
      >
        <Icon size={18} />
      </Button>
      <Button
        variant={variant}
        shape="pill"
        size="md"
        onClick={() => toggleFollow(userId)}
        iconStart={<Icon size={18} />}
        className="hidden sm:inline-flex"
      >
        {label}
      </Button>
    </>
  );
}

function ProfileHeader({
  user,
  own,
  count,
  covers,
  onEdit,
}: {
  user: User;
  own: boolean;
  count: number | null;
  covers: string[];
  onEdit: () => void;
}) {
  return (
    <section className={`${GLASS_CARD} relative overflow-hidden`}>
      {/* Banner: a soft mosaic of the covers this person shared, so each profile takes on their taste's colours. */}
      <div
        className="relative h-32 overflow-hidden bg-sp-surface-mid md:h-44"
        aria-hidden="true"
      >
        {covers.length > 0 && (
          <div className="absolute inset-0 grid grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="relative">
                <Image
                  src={covers[i % covers.length]}
                  alt=""
                  fill
                  sizes="25vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
        <div className="absolute inset-0 bg-sp-base/40 backdrop-blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-sp-surface to-transparent" />
      </div>

      <div className="relative -mt-12 flex flex-col gap-4 px-5 pb-5 md:-mt-14 md:px-7 md:pb-7">
        {/* Centred on the banner's bottom edge. The header is pulled up by -mt-12/-mt-14 and the avatar is 2× that overlap (96px / 112px), so its midline lands exactly on the edge. */}
        <div className="flex items-center justify-between gap-3">
          <UserAvatar
            user={user}
            size="2xl"
            className="rounded-full ring-4 ring-sp-surface [--k-avatar-size:6rem] md:[--k-avatar-size:7rem]"
          />
          <div className="flex gap-2">
            {!own && <FollowButton userId={user.id} />}
            {own && (
              <>
                {/* Mobile: icon only. */}
                <Button
                  variant="secondary"
                  shape="pill"
                  size="md"
                  iconOnly
                  aria-label="ویرایش پروفایل"
                  onClick={onEdit}
                  className="sm:hidden"
                >
                  <EditIcon size={18} />
                </Button>
                <Button
                  variant="secondary"
                  shape="pill"
                  size="md"
                  onClick={onEdit}
                  iconStart={<EditIcon size={18} />}
                  className="hidden sm:inline-flex"
                >
                  ویرایش پروفایل
                </Button>
                {/* Mobile only: no auth in the MVP, so signing out returns to the landing page. */}
                <Button
                  variant="secondary"
                  shape="pill"
                  size="md"
                  iconOnly
                  aria-label="خروج"
                  href="/"
                  className="sm:hidden"
                >
                  <LogoutIcon size={18} />
                </Button>
              </>
            )}
          </div>
        </div>

        <h1 className="text-2xl font-bold md:text-3xl">{user.displayName}</h1>

        {user.bio ? (
          <p
            dir="auto"
            className="max-w-prose text-[15px] leading-7 text-sp-near-white"
          >
            {user.bio}
          </p>
        ) : own ? (
          <button
            type="button"
            onClick={onEdit}
            className="self-start text-sm text-sp-secondary underline-offset-4 hover:text-sp-white hover:underline"
          >
            یه بیو کوتاه درباره سلیقه‌ت بنویس
          </button>
        ) : null}

        <div className="flex items-center gap-2 self-start rounded-sp-md bg-sp-base/60 px-4 py-2 text-sm">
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
