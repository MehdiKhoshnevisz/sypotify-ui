"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Suspense,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import Logo, { LogoMark } from "./logo";
import { AboutCard } from "./context-panel";
import {
  AlbumIcon,
  FriendsIcon,
  HomeIcon,
  InviteIcon,
  LogoutIcon,
  ShareMusicIcon,
  UserIcon,
} from "./icons";
import { useOpenShare } from "./share-provider";
import { UserAvatar } from "./user-avatar";
import { useMe } from "@/lib/store";
import { cn } from "@/lib/format";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ size?: number }>;
  /** Other paths that count as this item being active. */
  match: (path: string) => boolean;
}

const NAV: NavItem[] = [
  { href: "/home", label: "خانه", icon: HomeIcon, match: (p) => p === "/home" },
  {
    href: "/albums",
    label: "آلبوم‌ها",
    icon: AlbumIcon,
    match: (p) => p === "/albums",
  },
  {
    href: "/friends",
    label: "دوستان",
    icon: FriendsIcon,
    match: (p) => p === "/friends",
  },
  {
    href: "/profile",
    label: "پروفایل من",
    icon: UserIcon,
    match: (p) => p === "/profile",
  },
  // Sidebar only; on mobile it's reached from the friends page.
  {
    href: "/invite",
    label: "دعوت از دوستان",
    icon: InviteIcon,
    match: (p) => p === "/invite",
  },
];

// usePathname needs a Suspense boundary on routes with params that aren't prerendered,
// so each nav renders once without an active item as its fallback.
function WithPath({ render }: { render: (path: string | null) => ReactNode }) {
  const path = usePathname();
  return <>{render(path)}</>;
}

function withPath(render: (path: string | null) => ReactNode) {
  return (
    <Suspense fallback={render(null)}>
      <WithPath render={render} />
    </Suspense>
  );
}

// ---------- Desktop / tablet sidebar ----------

export function Sidebar() {
  return (
    // Content-height column, same width as the right-hand cards on desktop.
    <aside className="sticky top-0 hidden h-dvh w-20 shrink-0 py-6 md:block lg:w-72">
      <div className="flex h-full flex-col gap-4">
        <div className="flex min-h-0 flex-1 flex-col rounded-sp-md bg-sp-surface/30 p-3 backdrop-blur-xl lg:p-4">
          <Link
            href="/home"
            aria-label="سایپوتیفای، خانه"
            className="mb-8 flex justify-center px-1 pt-1 lg:justify-start lg:px-2"
          >
            <Logo className="lg:hidden" compact />
            <Logo className="hidden lg:flex" />
          </Link>
          {withPath((path) => (
            <SidebarNav path={path} />
          ))}
        </div>
        {/* The intro card only fits at desktop width. */}
        <div className="hidden lg:block">
          <AboutCard />
        </div>
      </div>
    </aside>
  );
}

function SidebarNav({ path }: { path: string | null }) {
  const openShare = useOpenShare();
  return (
    <nav aria-label="منوی اصلی" className="flex min-h-0 flex-1 flex-col gap-1">
      {NAV.map((item) => {
        const active = path !== null && item.match(path);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            title={item.label}
            className={cn(
              "group relative flex h-12 items-center justify-center gap-3 rounded-sp-md px-3 text-sm transition-colors duration-200 lg:justify-start",
              active
                ? "bg-white/[0.07] font-bold text-sp-white"
                : "text-sp-secondary hover:bg-white/[0.04] hover:text-sp-white",
            )}
          >
            {/* Active marker on the start edge (right in RTL). */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute start-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-sp-green transition-opacity",
                active ? "opacity-100" : "opacity-0",
              )}
            />
            <Icon size={22} />
            <span className="hidden lg:inline">{item.label}</span>
          </Link>
        );
      })}

      {/* No auth in the MVP, so signing out just returns to the landing page. */}
      <Link
        href="/"
        title="خروج"
        className="group relative flex h-12 items-center justify-center gap-3 rounded-sp-md px-3 text-sm text-sp-secondary transition-colors duration-200 hover:bg-white/[0.04] hover:text-sp-white lg:justify-start"
      >
        <LogoutIcon size={22} />
        <span className="hidden lg:inline">خروج</span>
      </Link>

      <button
        type="button"
        onClick={openShare}
        title="اشتراک آهنگ"
        className="mt-auto flex h-12 items-center justify-center gap-2 rounded-sp-full bg-sp-green px-4 text-sm font-bold text-sp-on-green transition hover:scale-[1.02] hover:bg-sp-green-border active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sp-green/30"
      >
        <ShareMusicIcon size={20} />
        <span className="hidden lg:inline">اشتراک آهنگ</span>
      </button>
    </nav>
  );
}

// ---------- Mobile header and bottom bar ----------

export function MobileHeader() {
  const me = useMe();
  return (
    // Plain, not sticky: the logo sits in the centre column and shares a line with the avatar.
    <header className="grid h-14 grid-cols-[1fr_auto_1fr] items-center px-4 md:hidden">
      <span aria-hidden="true" />
      <Link
        href="/home"
        aria-label="سایپوتیفای، خانه"
        className="flex items-center justify-self-center gap-2"
      >
        <LogoMark className="size-7" />
        <span className="text-lg font-bold tracking-tight">سایپوتیفای</span>
      </Link>
      <Link
        href="/profile"
        aria-label="پروفایل من"
        className="flex size-10 items-center justify-center justify-self-end rounded-full"
      >
        <UserAvatar user={me} size="sm" />
      </Link>
    </header>
  );
}

export function BottomNav() {
  return withPath((path) => <BottomNavBar path={path} />);
}

/** Visible by default. Hides while scrolling down and returns when scrolling up or at the top. */
function useBottomNavVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      // Ignore tiny movements so the bar does not flicker.
      if (Math.abs(delta) < 6) return;
      setVisible(y < 8 || delta < 0);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return visible;
}

function BottomNavBar({ path }: { path: string | null }) {
  const openShare = useOpenShare();
  const visible = useBottomNavVisible();
  const [home, albums, friends, profile] = NAV;

  return (
    <nav
      aria-label="منوی اصلی"
      className={cn(
        "fixed inset-x-0 bottom-4 z-30 mx-auto flex w-max  items-center justify-between gap-2 rounded-full bg-sp-base p-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] border border-sp-surface backdrop-blur-2xl transition-transform duration-300 ease-in-out md:hidden",
        // Slides fully below the screen (bottom-4 offset plus a margin) and back up. No fade.
        visible ? "translate-y-0" : "translate-y-[calc(100%+2rem)]",
      )}
    >
      <BottomNavItem item={home} path={path} />
      <BottomNavItem item={albums} path={path} />
      <button
        type="button"
        onClick={openShare}
        aria-label="اشتراک آهنگ"
        className="grid size-12 place-items-center rounded-full bg-sp-green text-sp-on-green shadow-sp-elevated transition active:scale-95"
      >
        <ShareMusicIcon size={22} />
      </button>
      <BottomNavItem item={friends} path={path} />
      <BottomNavItem item={profile} path={path} />
    </nav>
  );
}

// Icon only; the active one gets a dark disc behind it.
function BottomNavItem({ item, path }: { item: NavItem; path: string | null }) {
  const active = path !== null && item.match(path);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-label={item.label}
      title={item.label}
      aria-current={active ? "page" : undefined}
      className="flex"
    >
      <span
        className={cn(
          "grid size-12 place-items-center rounded-full transition-colors",
          active ? "bg-sp-surface text-sp-white" : "text-sp-secondary",
        )}
      >
        <Icon size={22} />
      </span>
    </Link>
  );
}
