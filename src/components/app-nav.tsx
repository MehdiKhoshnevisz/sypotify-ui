"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { IconMusicNote, IconWaveform } from "@kashi-ui/icons/react";
import { cn, fa } from "@/lib/format";
import { useFollowingOf, useMe } from "@/lib/store";
import {
  AlbumIcon,
  FollowingIcon,
  FriendsIcon,
  InviteIcon,
  LogoutIcon,
  UserIcon,
} from "./icons";
import Logo from "./logo";
import { useOpenShare } from "./share-provider";
import { UserAvatar } from "./user-avatar";

const NAV = [
  { href: "/discover", label: "کشف دوستان", icon: FriendsIcon },
  { href: "/friends", label: "دوستان من", icon: FollowingIcon },
  { href: "/home", label: "جریان آهنگ‌ها", icon: IconWaveform },
  { href: "/albums", label: "آلبوم‌های من", icon: AlbumIcon },
  { href: "/profile", label: "پروفایل من", icon: UserIcon },
];

function Navigation({ mobile = false }: { mobile?: boolean }) {
  const path = usePathname();
  const me = useMe();
  const friends = useFollowingOf(me.id);
  return (
    <>
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className={cn(
            "group flex min-w-0 items-center rounded-xl text-sp-secondary transition-colors hover:bg-sp-card hover:text-sp-white aria-[current=page]:bg-sp-card aria-[current=page]:text-sp-white",
            mobile
              ? "flex-col justify-center gap-1 px-1 py-2 text-[11px]"
              : "h-11 gap-3 px-3 text-sm font-medium aria-[current=page]:font-bold",
          )}
        >
          <Icon
            size={20}
            className="shrink-0 group-aria-[current=page]:text-sp-green"
          />
          <span className="max-w-full truncate">{label}</span>
          {!mobile && href === "/friends" && (
            <span className="ms-auto rounded-full bg-sp-surface-mid px-2 py-0.5 text-xs text-sp-near-white">
              {fa(friends.length)}
            </span>
          )}
        </Link>
      ))}
      {!mobile && (
        <div className="mt-4 border-t border-sp-border pt-4">
          <Link
            href="/invite"
            aria-current={path === "/invite" ? "page" : undefined}
            className="group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-sp-secondary transition-colors hover:bg-sp-card hover:text-sp-white aria-[current=page]:bg-sp-card aria-[current=page]:font-bold aria-[current=page]:text-sp-white"
          >
            <InviteIcon
              size={20}
              className="shrink-0 group-aria-[current=page]:text-sp-green"
            />{" "}
            دعوت از دوستان
          </Link>
        </div>
      )}
    </>
  );
}

export function Sidebar() {
  const me = useMe();
  const openShare = useOpenShare();
  return (
    <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col overflow-y-auto px-4 py-6 lg:flex">
      <Link href="/discover" className="px-2">
        <Logo />
      </Link>
      <nav aria-label="منوی اصلی" className="mt-8 space-y-1 pb-6">
        <Suspense>
          <Navigation />
        </Suspense>
      </nav>
      <div className="mt-auto space-y-4">
        <div className="rounded-2xl border border-sp-border bg-sp-surface/70 p-4">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="size-2 rounded-full bg-sp-green" /> نسخهٔ نمایشی
          </div>
          <p className="mt-2 text-xs leading-5 text-sp-secondary">
            پیشنهادها با دادهٔ نمونه‌اند؛ اتصال واقعی اسپاتیفای هنوز فعال نیست.
          </p>
        </div>
        <button
          type="button"
          onClick={openShare}
          className="sp-primary h-12 w-full"
        >
          <IconMusicNote size={16} /> اشتراک یک آهنگ
        </button>
        <div className="flex items-center">
          <Link
            href="/profile"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-sp-card"
          >
            <UserAvatar user={me} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold">
                {me.displayName}
              </span>
              <bdi
                dir="ltr"
                className="block truncate text-xs text-sp-secondary"
              >
                @{me.username}
              </bdi>
            </span>
          </Link>
          <Link
            href="/"
            aria-label="خروج"
            title="خروج"
            className="grid size-9 place-items-center rounded-full text-sp-secondary hover:bg-sp-hover hover:text-sp-white"
          >
            <LogoutIcon size={16} />
          </Link>
        </div>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  const openShare = useOpenShare();
  return (
    <header className="flex h-20 items-center justify-between gap-2 px-5 lg:hidden">
      <Link href="/discover">
        <Logo compact />
      </Link>
      <button
        type="button"
        onClick={openShare}
        className="sp-primary h-10 px-4 font-bold shadow-none"
      >
        <IconMusicNote size={16} /> اشتراک آهنگ
      </button>
    </header>
  );
}

/** Scroll offset of the page, whichever element the browser scrolls (window, html or body). */
function getScrollY() {
  return (
    window.scrollY ||
    document.scrollingElement?.scrollTop ||
    document.body.scrollTop ||
    0
  );
}

/** Visible by default. Hides while scrolling down and returns when scrolling up or at the top. */
function useBottomNavVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let lastY = getScrollY();
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = getScrollY();
      const delta = y - lastY;
      // Ignore tiny movements so the bar does not flicker.
      if (Math.abs(delta) < 6) return;
      setVisible(y <= 8 || delta < 0);
      lastY = y;
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };
    // Capture phase catches scroll events from the document and from any inner scroll container,
    // which some mobile browsers fire instead of window scroll.
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, []);
  return visible;
}

function BottomNavBar() {
  const visible = useBottomNavVisible();
  return (
    <nav
      aria-label="منوی اصلی"
      className={cn(
        "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-5 rounded-2xl bg-sp-popover/95 p-1.5 shadow-2xl backdrop-blur-xl focus-within:translate-y-0 motion-safe:transition-transform motion-safe:duration-300 lg:hidden",
        !visible && "translate-y-[calc(100%+4rem)]",
      )}
    >
      <Navigation mobile />
    </nav>
  );
}

/** Remounts the bar on each route so every new page starts with it showing. */
function BottomNavWithPath() {
  const pathname = usePathname();
  return <BottomNavBar key={pathname} />;
}

export function BottomNav() {
  return (
    <Suspense>
      <BottomNavWithPath />
    </Suspense>
  );
}
