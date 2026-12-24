"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { IconArrowRight, IconBroadcast, IconCheck, IconMusicNote } from "@kashi-ui/icons/react";
import { Button, EmptyState, Skeleton } from "@kashi-ui/react";
import { AlbumCover } from "./album-cover";
import { EditProfileDialog } from "./edit-profile-dialog";
import { FollowButton } from "./follow-button";
import { EditIcon, ExternalIcon, FriendsIcon, LogoutIcon, ShareMusicIcon, UserIcon } from "./icons";
import { GLASS_CARD, PostCard, PostCardSkeleton } from "./post-card";
import { useOpenShare } from "./share-provider";
import { UserAvatar, profileHref } from "./user-avatar";
import { listeners, type Listener } from "@/lib/listeners";
import { isMe, useFollowingOf, useHydrated, usePosts, useUsers } from "@/lib/store";
import { cn, fa } from "@/lib/format";
import type { SpotifyProfile, SpotifyStats, TopArtist } from "@/lib/spotify/api";
import type { User } from "@/lib/types";

export interface ProfileSpotifyData {
  profile: SpotifyProfile;
  stats: SpotifyStats;
  topArtists: TopArtist[];
}

/** Profile page body. Without a username it shows the current user's own profile. */
export function ProfileView({
  username,
  spotify,
}: {
  username?: string;
  /** Live data from the signed-in Spotify account; only passed on the own-profile page. */
  spotify?: ProfileSpotifyData;
}) {
  const users = useUsers();
  const posts = usePosts();
  const hydrated = useHydrated();
  const openShare = useOpenShare();
  const [editOpen, setEditOpen] = useState(false);
  // Remounts the edit dialog on each open so its fields start from the latest profile.
  const [editKey, setEditKey] = useState(0);

  const user = username === undefined ? users[0] : users.find((u) => u.username === username);
  const friends = useFollowingOf(user?.id ?? "");

  if (!user) {
    return (
      <EmptyState
        className={GLASS_CARD}
        size="lg"
        icon={<UserIcon size={28} />}
        title="این کاربر پیدا نشد"
        description="شاید نام کاربری عوض شده یا اشتباه تایپ شده."
        actions={
          <Button as={Link} href="/discover" variant="secondary" shape="pill">
            برگشت به پیشنهادها
          </Button>
        }
      />
    );
  }

  const own = isMe(user.id);
  const userPosts = posts.filter((p) => p.userId === user.id);
  const listener = listeners.find((l) => l.user.id === user.id);
  const onEdit = () => {
    setEditKey((k) => k + 1);
    setEditOpen(true);
  };

  return (
    <div className="flex flex-col gap-8">
      {!own && (
        <Link href="/discover" className="-mb-3 inline-flex items-center gap-2 self-start text-sm font-bold text-sp-secondary transition-colors hover:text-sp-white">
          <IconArrowRight size={16} /> بازگشت به پیشنهادها
        </Link>
      )}

      <ProfileHeader
        user={user}
        own={own}
        listener={listener}
        spotify={own ? spotify : undefined}
        postCount={hydrated ? userPosts.length : null}
        friendCount={hydrated ? friends.length : null}
        onEdit={onEdit}
      />

      {!own && listener && <ListenerDetails listener={listener} />}

      {own && spotify && spotify.topArtists.length > 0 && (
        <Section title="هنرمندان پرشنونده‌ات در اسپاتیفای">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {spotify.topArtists.map((artist) => (
              <li key={artist.id}>
                <a
                  href={artist.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-sp-border bg-sp-surface p-3 transition-colors hover:bg-sp-hover"
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-sp-card">
                    {artist.image ? (
                      <Image src={artist.image} alt="" fill sizes="56px" className="object-cover" />
                    ) : (
                      <span className="grid size-full place-items-center text-lg font-black text-sp-secondary">
                        {artist.name.slice(0, 1)}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">
                      <bdi>{artist.name}</bdi>
                    </span>
                    {artist.genres.length > 0 && (
                      <bdi className="mt-0.5 block truncate text-xs text-sp-secondary">
                        {artist.genres.slice(0, 2).join(" · ")}
                      </bdi>
                    )}
                  </span>
                  <ExternalIcon size={16} className="shrink-0 text-sp-secondary" />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={own ? "آهنگ‌های به‌اشتراک‌گذاشتهٔ من" : "آهنگ‌های به‌اشتراک‌گذاشته"}>
        {!hydrated ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : userPosts.length === 0 ? (
          <EmptyState
            className="rounded-3xl border border-dashed border-sp-border"
            icon={<ShareMusicIcon size={28} className="text-sp-green" />}
            title={own ? "هنوز آهنگی به اشتراک نذاشتی" : "هنوز آهنگی اینجا نیست"}
            description={
              own
                ? "اولین آهنگت رو بذار تا دوستات بهتر بشناسنت."
                : `${user.displayName} هنوز آهنگی به اشتراک نذاشته.`
            }
            actions={
              own && (
                <Button variant="primary" shape="pill" onClick={() => openShare()}>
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
      </Section>

      <Section title={own ? "دوستانت" : `دوستان ${user.displayName}`}>
        {!hydrated ? (
          <div className="flex gap-3" aria-busy="true">
            <Skeleton width={130} height={58} className="rounded-full" />
            <Skeleton width={130} height={58} className="rounded-full" />
          </div>
        ) : friends.length === 0 ? (
          <p className="text-sm text-sp-secondary">
            {own ? "هنوز کسی رو دنبال نکردی. از بخش کشف دوستان شروع کن." : `${user.displayName} هنوز کسی رو دنبال نکرده.`}
          </p>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {friends.map((friend) => (
              <li key={friend.id}>
                <Link
                  href={profileHref(friend)}
                  className="flex items-center gap-3 rounded-full border border-sp-border bg-sp-surface py-2.5 ps-2.5 pe-5 transition-colors hover:bg-sp-hover"
                >
                  <UserAvatar user={friend} className="[--k-avatar-size:2.25rem]" />
                  <span className="text-sm font-bold">{friend.displayName}</span>
                  {own && <IconCheck size={16} className="text-sp-green" aria-label="دنبالش می‌کنی" />}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {own && <EditProfileDialog key={editKey} me={user} open={editOpen} onOpenChange={setEditOpen} />}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: number | null; label: string }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="sp-symbol size-9">{icon}</span>
      <span className="whitespace-nowrap">
        {value === null ? (
          <Skeleton width={24} height={18} />
        ) : (
          <span className="block text-base leading-5 font-black tabular-nums">{fa(value)}</span>
        )}
        <span className="block text-[11px] text-sp-secondary">{label}</span>
      </span>
    </div>
  );
}

const PLAN_LABELS: Record<string, string> = {
  premium: "اسپاتیفای پریمیوم",
  free: "اسپاتیفای فری",
};

function ProfileHeader({
  user,
  own,
  listener,
  spotify,
  postCount,
  friendCount,
  onEdit,
}: {
  user: User;
  own: boolean;
  listener?: Listener;
  spotify?: ProfileSpotifyData;
  postCount: number | null;
  friendCount: number | null;
  onEdit: () => void;
}) {
  const plan = spotify?.profile.product ? PLAN_LABELS[spotify.profile.product] : undefined;
  return (
    <section className="sp-panel sp-feature p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <UserAvatar user={user} size="2xl" online={listener?.online} className="[--k-avatar-size:6rem]" />

        <div className="min-w-0 flex-1">
          {own && <p className="sp-label">پروفایل موسیقی تو</p>}
          <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-2", own && "mt-2")}>
            <h1 className="text-2xl font-black sm:text-3xl">{user.displayName}</h1>
            {listener && (
              <span className="rounded-full bg-brand-subtle px-3 py-1 text-xs font-extrabold text-sp-green">
                {fa(listener.match)}٪ هم‌سلیقه با تو
              </span>
            )}
            {plan && (
              <span className="rounded-full border border-sp-border bg-sp-surface-mid px-3 py-1 text-xs font-bold">
                {plan}
              </span>
            )}
            {spotify && (
              <a
                href={spotify.profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sp-green hover:underline"
              >
                دیدن پروفایل در اسپاتیفای <ExternalIcon size={14} />
              </a>
            )}
          </div>

          {user.bio ? (
            <p dir="auto" className="mt-4 max-w-2xl text-base leading-8 text-sp-near-white">
              {user.bio}
            </p>
          ) : own ? (
            <button
              type="button"
              onClick={onEdit}
              className="mt-4 text-sm text-sp-secondary underline-offset-4 hover:text-sp-white hover:underline"
            >
              یه بیو کوتاه درباره سلیقه‌ت بنویس
            </button>
          ) : null}

          {listener && <p className="mt-3 text-xs text-sp-secondary">آخرین فعالیت: {listener.lastActive}</p>}
        </div>

        <div className="flex shrink-0 gap-2">
          {!own && <FollowButton userId={user.id} alwaysLabel className="h-11 px-5" />}
          {own && (
            <>
              <Button variant="secondary" shape="pill" onClick={onEdit} iconStart={<EditIcon size={18} />}>
                ویرایش پروفایل
              </Button>
              {/* Mobile only: the sidebar holds the same sign-out link on larger screens. */}
              <Button variant="secondary" shape="pill" iconOnly aria-label="خروج" href="/auth/spotify/logout" className="sm:hidden">
                <LogoutIcon size={18} />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-x-6 overflow-x-auto border-t border-sp-border pt-6 pb-1 [scrollbar-width:none]">
        <Stat icon={<ShareMusicIcon size={16} />} value={postCount} label="آهنگ به اشتراک گذاشته" />
        <Stat icon={<FriendsIcon size={16} />} value={friendCount} label="دوست" />
        {spotify?.profile.followers !== undefined && (
          <Stat icon={<UserIcon size={16} />} value={spotify.profile.followers} label="دنبال‌کننده در اسپاتیفای" />
        )}
        {spotify && spotify.stats.playlists !== null && (
          <Stat icon={<IconMusicNote size={16} />} value={spotify.stats.playlists} label="پلی‌لیست" />
        )}
      </div>
    </section>
  );
}

/** Shared taste and current listening, shown on other people's profiles. */
function ListenerDetails({ listener: { artists, genre, track } }: { listener: Listener }) {
  const tags = genre.split("،").map((g) => g.trim());
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <section className="sp-panel p-6">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <FriendsIcon size={20} className="text-sp-green" /> هنرمندهای مشترک
        </h2>
        <p className="mt-2 text-sm leading-6 text-sp-secondary">این سلیقهٔ مشترک، بهانهٔ خوبی برای شروع حرفه.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {artists.map((artist) => (
            <span key={artist} className="rounded-full border border-sp-border bg-sp-surface-mid px-3.5 py-2 text-sm">
              <bdi>{artist}</bdi>
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-brand-subtle px-3 py-1.5 text-xs text-sp-green">
              #{tag}
            </span>
          ))}
        </div>
      </section>

      <section className="sp-panel p-6">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <IconBroadcast size={20} className="text-sp-green" /> این روزها در حال شنیدن
        </h2>
        <a
          href={track.spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/cover mt-5 flex items-center gap-4 rounded-2xl bg-sp-surface-mid/60 p-3 transition-colors hover:bg-sp-surface-mid md:flex-col md:items-stretch"
        >
          <AlbumCover track={track} sizes="(min-width: 768px) 360px, 80px" className="w-20 shrink-0 md:w-full" />
          <div className="flex min-w-0 flex-1 items-center gap-3 md:px-1 md:pb-1">
            <div className="min-w-0 flex-1">
              <p className="truncate font-extrabold"><bdi>{track.title}</bdi></p>
              <p className="mt-1 truncate text-sm text-sp-secondary"><bdi>{track.artist}</bdi></p>
            </div>
            <ExternalIcon size={16} className="shrink-0 text-sp-green" />
          </div>
        </a>
      </section>
    </div>
  );
}
