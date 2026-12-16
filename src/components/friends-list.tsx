"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyState, Skeleton } from "@kashi-ui/react";
import { FollowButton } from "./follow-button";
import { FriendsIcon, ShareMusicIcon } from "./icons";
import { GLASS_CARD } from "./post-card";
import { UserAvatar, profileHref } from "./user-avatar";
import { isMe, useFollowingOf, useHydrated, usePosts } from "@/lib/store";
import { fa } from "@/lib/format";
import type { Post, User } from "@/lib/types";

/** The people a user follows, each with a link to their profile and a follow toggle. */
export function FriendsList({
  userId,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: {
  userId: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
}) {
  const hydrated = useHydrated();
  const friends = useFollowingOf(userId);
  const posts = usePosts();

  if (!hydrated) {
    return (
      <ul className="grid grid-cols-2 gap-3 md:flex md:flex-col" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <li key={i} className={`${GLASS_CARD} flex flex-col items-center gap-3 p-4 md:flex-row md:gap-4`}>
            <Skeleton circle width={56} height={56} />
            <div className="flex w-full flex-col items-center gap-2.5 md:flex-1 md:items-start">
              <Skeleton width={110} height={14} />
              <Skeleton width={80} height={10} />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (friends.length === 0) {
    return (
      <EmptyState
        className={GLASS_CARD}
        icon={<FriendsIcon size={28} />}
        title={emptyTitle}
        description={emptyDescription}
        actions={emptyAction}
      />
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 md:flex md:flex-col">
      {friends.map((friend) => (
        <li key={friend.id}>
          <FriendCard friend={friend} posts={posts.filter((p) => p.userId === friend.id)} />
        </li>
      ))}
    </ul>
  );
}

function FriendCard({ friend, posts }: { friend: User; posts: Post[] }) {
  return (
    // The whole card links to the profile; the follow button sits above the link so it stays clickable on its own.
    <article
      className={`${GLASS_CARD} group relative flex h-full flex-col items-center gap-3 p-4 text-center hover:bg-sp-surface/55 md:flex-row md:gap-4 md:text-start`}
    >
      <UserAvatar user={friend} size="xl" className="shrink-0" />

      <div className="flex min-w-0 w-full flex-1 flex-col items-center gap-1 md:items-start">
        <h3 className="truncate font-bold leading-tight">
          <Link
            href={profileHref(friend)}
            className="outline-none after:absolute after:inset-0 after:rounded-sp-md focus-visible:after:ring-4 focus-visible:after:ring-sp-green/30"
          >
            {friend.displayName}
          </Link>
        </h3>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-sp-secondary">
          <span className="inline-flex items-center gap-1">
            <ShareMusicIcon size={12} className="text-sp-green" />
            {posts.length > 0 ? `${fa(posts.length)} آهنگ` : "بدون آهنگ"}
          </span>
        </div>

        {friend.bio && (
          <p dir="auto" className="mt-1 line-clamp-2 text-sm leading-6 text-sp-near-white md:line-clamp-1">
            {friend.bio}
          </p>
        )}
      </div>

      {!isMe(friend.id) && (
        <div className="relative z-10 mt-auto w-full md:mt-0 md:w-auto md:shrink-0">
          <FollowButton userId={friend.id} size="sm" alwaysLabel className="w-full md:!w-auto" />
        </div>
      )}
    </article>
  );
}
