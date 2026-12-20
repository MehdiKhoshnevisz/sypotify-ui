import Link from "next/link";
import { IconArrowUpLeft, IconSparkles, IconWaveform } from "@kashi-ui/icons/react";
import { cn, fa } from "@/lib/format";
import type { Listener } from "@/lib/listeners";
import { AlbumCover } from "./album-cover";
import { FollowButton } from "./follow-button";
import { ExternalIcon } from "./icons";
import { UserAvatar, profileHref } from "./user-avatar";

function ListenerInfo({ listener, preview }: { listener: Listener; preview: boolean }) {
  const { user, artists, online, match, lastActive } = listener;
  return (
    <div className="min-w-0">
      <div className="flex items-start gap-4">
        <UserAvatar user={user} online={online} size="2xl" className={preview ? undefined : "sm:[--k-avatar-size:5rem]"} />
        <div className={cn("min-w-0", !preview && "pt-1")}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className={cn("font-black", preview ? "text-lg" : "text-xl sm:text-2xl")}>{user.displayName}</h2>
            <span className={cn("rounded-full bg-brand-subtle px-2.5 py-1 font-extrabold text-sp-green", preview ? "text-xs" : "text-xs")}>
              {fa(match)}٪ هم‌سلیقه
            </span>
          </div>
          <p className={cn("mt-1 text-sp-secondary", preview ? "text-xs" : "text-xs")}>
            {preview ? `${lastActive} فعال بوده` : <bdi dir="ltr">@{user.username}</bdi>}
          </p>
        </div>
      </div>
      <p className={cn("max-w-xl text-sp-near-white", preview ? "mt-4 text-xs leading-6" : "mt-5 text-sm leading-7")}>{user.bio}</p>
      <div className={cn("flex flex-wrap gap-2", preview ? "mt-4 text-xs" : "mt-5 text-xs text-sp-near-white")}>
        {artists.map((artist) => (
          <span key={artist} className="rounded-full border border-sp-border bg-sp-surface-mid/60 px-3 py-1.5">{artist}</span>
        ))}
      </div>
    </div>
  );
}

function ListeningTo({ listener: { track }, preview = false }: { listener: Listener; preview?: boolean }) {
  return (
    <a href={track.spotifyUrl} target="_blank" rel="noopener noreferrer" className={cn("group/cover flex items-center gap-3 rounded-2xl bg-sp-surface-mid/60 p-2.5 transition-colors hover:bg-sp-surface-mid", preview ? "mt-5" : "mt-4")}>
      <AlbumCover track={track} sizes={preview ? "56px" : "44px"} className={preview ? "w-14" : "w-11"} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold"><bdi>{track.title}</bdi></p>
        <p className={cn("truncate text-xs text-sp-secondary", preview ? "mt-1" : "mt-0.5")}><bdi>{track.artist}</bdi>{preview && " · در حال شنیدن"}</p>
      </div>
      {preview ? <IconWaveform size={20} className="me-2 text-sp-green" /> : <ExternalIcon size={14} className="text-sp-secondary" />}
    </a>
  );
}

export function FeaturedListener({ listener, preview = false }: { listener: Listener; preview?: boolean }) {
  const { user, track, lastActive } = listener;
  const info = <ListenerInfo listener={listener} preview={preview} />;
  const profile = (
    <Link href={profileHref(user)} className={cn("inline-flex items-center justify-center gap-2 rounded-full border border-sp-border px-5 font-bold transition-colors hover:bg-sp-hover", preview ? "h-10 text-xs" : "h-11 text-sm")}>
      دیدن پروفایل {!preview && <IconArrowUpLeft size={16} />}
    </Link>
  );
  if (preview) {
    return (
      <article className="rounded-3xl border border-sp-border bg-sp-surface/90 p-5">
        {info}
        <ListeningTo listener={listener} preview />
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/discover" className="sp-primary h-10 flex-1 text-xs">دنبال کن</Link>
          {profile}
        </div>
      </article>
    );
  }
  return (
    <article className="sp-panel sp-feature overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-7">
        <span className="sp-label"><IconSparkles size={16} /> پیشنهاد امروز برای تو</span>
        <span className="text-xs text-sp-secondary">{lastActive}</span>
      </div>
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_190px] md:items-center">
        <div className="min-w-0">
          {info}
          <div className="mt-6 flex flex-wrap gap-2.5">
            <FollowButton userId={user.id} alwaysLabel className="h-11 px-5" />
            {profile}
          </div>
        </div>
        <a href={track.spotifyUrl} target="_blank" rel="noopener noreferrer" className="group/cover relative mx-auto block w-full max-w-[190px] rounded-2xl border border-sp-border bg-sp-surface-mid p-2">
          <AlbumCover track={track} sizes="172px" />
          <span className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl bg-black/80 px-3 py-2 backdrop-blur-md">
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold"><bdi>{track.title}</bdi></span>
              <span className="block truncate text-xs text-sp-secondary"><bdi>{track.artist}</bdi></span>
            </span>
            <ExternalIcon size={14} className="shrink-0 text-sp-green" />
          </span>
        </a>
      </div>
    </article>
  );
}

export function ListenerCard({ listener }: { listener: Listener }) {
  const { user, lastActive, artists, match, online } = listener;
  return (
    <article className="sp-panel flex h-full min-w-0 flex-col p-5 transition-colors hover:border-sp-border-light">
      <div className="flex items-start gap-3">
        <UserAvatar user={user} online={online} className="[--k-avatar-size:3.25rem]" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <Link href={profileHref(user)} className="truncate font-extrabold hover:text-sp-green">{user.displayName}</Link>
            <span className="rounded-full bg-brand-subtle px-2 py-1 text-xs font-bold text-sp-green">{fa(match)}٪</span>
          </div>
          <p className="mt-1 text-xs text-sp-secondary">{lastActive}</p>
        </div>
      </div>
      <p className="mt-4 line-clamp-2 min-h-11 text-xs leading-5.5 text-sp-secondary">{user.bio}</p>
      <p className="mt-4 text-xs text-sp-secondary">هنرمندهای مشترک با تو</p>
      <p className="mt-1.5 truncate text-xs font-medium text-sp-near-white"><bdi>{artists.join(" · ")}</bdi></p>
      <ListeningTo listener={listener} />
      <div className="mt-auto flex gap-2 pt-4">
        <FollowButton userId={user.id} alwaysLabel className="flex-1 text-xs" />
        <Link href={profileHref(user)} aria-label={`دیدن پروفایل ${user.displayName}`} className="grid size-10 place-items-center rounded-full border border-sp-border text-sp-secondary transition-colors hover:bg-sp-hover hover:text-sp-white">
          <IconArrowUpLeft size={16} />
        </Link>
      </div>
    </article>
  );
}
