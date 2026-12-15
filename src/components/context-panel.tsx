"use client";

import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@kashi-ui/react";
import { AlbumCover } from "./album-cover";
import { PlayIcon } from "./icons";
import { UserAvatar, profileHref } from "./user-avatar";
import { BRAND_MESSAGE } from "@/lib/mock-data";
import { findUser, isMe, likesFor, useHydrated, useLiked, useMe, usePosts, useUsers } from "@/lib/store";
import { fa } from "@/lib/format";

const PANEL = "rounded-sp-md bg-sp-surface/30 p-5 backdrop-blur-xl";

export function ContextPanel() {
  return (
    <aside aria-label="معرفی و پیشنهاد" className="sticky top-0 hidden h-dvh w-80 shrink-0 flex-col gap-4 overflow-y-auto py-8 xl:flex">
      <MiniProfile />
      <FeaturedTrack />
    </aside>
  );
}

function MiniProfile() {
  const me = useMe();
  const posts = usePosts();
  const hydrated = useHydrated();
  const count = posts.filter((p) => isMe(p.userId)).length;

  return (
    <section className={PANEL}>
      <div className="flex items-center gap-3">
        <UserAvatar user={me} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{me.displayName}</p>
          <p dir="ltr" className="truncate text-end text-xs text-sp-secondary">@{me.username}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-sp-md bg-sp-surface/30 px-4 py-3 text-sm">
        <span className="text-sp-secondary">آهنگ‌های به اشتراک گذاشته</span>
        {hydrated ? <span className="font-bold tabular-nums">{fa(count)}</span> : <Skeleton width={20} height={14} />}
      </div>
      <Link
        href="/profile"
        className="mt-3 flex h-10 items-center justify-center rounded-sp-full border border-white/15 text-sm font-bold transition-colors hover:border-white/40 hover:bg-white/[0.04]"
      >
        دیدن پروفایل
      </Link>
    </section>
  );
}

/** The most-liked post from someone else: a light "what's hot" pick. */
function FeaturedTrack() {
  const posts = usePosts();
  const liked = useLiked();
  const users = useUsers();
  const hydrated = useHydrated();

  const pick = posts
    .filter((p) => !isMe(p.userId))
    .reduce<(typeof posts)[number] | undefined>((best, p) => (!best || likesFor(p, liked) > likesFor(best, liked) ? p : best), undefined);
  const author = pick && findUser(users, pick.userId);

  return (
    <section className={`${PANEL} relative overflow-hidden`}>
      {hydrated && pick?.track.cover && (
        <Image src={pick.track.cover} alt="" fill sizes="320px" className="scale-150 object-cover opacity-25 blur-3xl saturate-150" />
      )}
      <div className="relative">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">پرطرفدار این روزها</h2>
          <span className="sp-eq flex h-4 items-end gap-0.5" aria-hidden="true">
            <span className="h-full w-1 rounded-full bg-sp-green" />
            <span className="h-full w-1 rounded-full bg-sp-green" />
            <span className="h-full w-1 rounded-full bg-sp-green" />
          </span>
        </div>

        {!hydrated ? (
          <div className="mt-4 flex flex-col gap-3" aria-busy="true">
            <Skeleton width="100%" height={280} />
            <Skeleton width="60%" height={14} />
          </div>
        ) : pick && author ? (
          <div className="mt-4">
            <a
              href={pick.track.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cover relative block rounded-sp-md shadow-sp-dialog"
              aria-label={`پخش ${pick.track.title} در اسپاتیفای`}
            >
              <AlbumCover track={pick.track} sizes="280px" />
              <span className="absolute bottom-3 end-3 grid size-12 place-items-center rounded-full bg-sp-green text-sp-on-green shadow-sp-elevated transition duration-300 group-hover/cover:scale-105">
                <PlayIcon size={20} />
              </span>
            </a>
            <p className="mt-3 truncate font-bold"><bdi>{pick.track.title}</bdi></p>
            <p className="truncate text-sm text-sp-secondary"><bdi>{pick.track.artist}</bdi></p>
            <p className="mt-2 text-xs text-sp-secondary">
              اشتراک از{" "}
              <Link href={profileHref(author)} className="font-bold text-sp-near-white hover:underline">
                {author.displayName}
              </Link>{" "}
              · {fa(likesFor(pick, liked))} پسند
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-sp-secondary">هنوز آهنگی برای نمایش نیست.</p>
        )}
      </div>
    </section>
  );
}

/** Short intro to the app. Lives under the sidebar. */
export function AboutCard() {
  return (
    <section className={PANEL}>
      <h2 className="text-sm font-bold">سایپوتیفای چیه؟</h2>
      <p className="mt-2 text-sm leading-7 text-sp-secondary">
        یه شبکه‌ی کوچیک برای شنونده‌های فارسی‌زبون اسپاتیفای. آهنگی که دوست داری رو به اشتراک بذار، ببین بقیه چی گوش می‌دن، و از سلیقه‌ی هم لذت ببرید.
      </p>
      <p className="mt-3 border-t border-white/[0.07] pt-3 text-sm font-bold text-sp-near-white">{BRAND_MESSAGE}</p>
    </section>
  );
}
