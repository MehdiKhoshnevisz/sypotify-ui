"use client";

import { Button, EmptyState } from "@kashi-ui/react";
import { PostCard, PostCardSkeleton, GLASS_CARD } from "./post-card";
import { ShareMusicIcon } from "./icons";
import { useOpenShare } from "./share-provider";
import { UserAvatar } from "./user-avatar";
import { findUser, useHydrated, useMe, usePosts, useUsers } from "@/lib/store";

export function Feed() {
  const hydrated = useHydrated();
  const posts = usePosts();
  const users = useUsers();
  const openShare = useOpenShare();

  return (
    <div className="flex flex-col gap-4">
      <Composer />

      {!hydrated ? (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="در حال بارگذاری">
          <PostCardSkeleton />
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          className={GLASS_CARD}
          icon={<ShareMusicIcon size={28} />}
          title="هنوز کسی آهنگی نذاشته"
          description="اولین نفر باش؛ آهنگی که این روزا تکرارش می‌کنی رو به اشتراک بذار."
          actions={
            <Button variant="primary" shape="pill" onClick={openShare}>
              اشتراک آهنگ
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {posts.map((post, i) => {
            const author = findUser(users, post.userId);
            if (!author) return null;
            return (
              <li key={post.id}>
                <PostCard post={post} author={author} priority={i < 2} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** A "what are you listening to?" prompt that opens the share dialog. */
function Composer() {
  const me = useMe();
  const openShare = useOpenShare();
  return (
    <button
      type="button"
      onClick={openShare}
      className={`${GLASS_CARD} group flex w-full items-center gap-3 p-3 text-start hover:border-white/[0.12] hover:bg-sp-surface/75 sm:p-4`}
    >
      <UserAvatar user={me} size="md" />
      <span className="flex h-11 flex-1 items-center rounded-sp-full bg-sp-base/60 px-4 text-sm text-sp-secondary transition-colors group-hover:text-sp-near-white">
        امروز چی گوش می‌دی؟
      </span>
      <span className="hidden size-11 place-items-center rounded-full bg-sp-surface-mid text-sp-near-white transition-colors group-hover:bg-sp-green group-hover:text-sp-on-green sm:grid">
        <ShareMusicIcon size={20} />
      </span>
    </button>
  );
}
