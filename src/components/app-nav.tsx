"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ComponentType, type ReactNode } from "react";
import Logo from "./logo";
import { HomeIcon, PlusIcon, ShareMusicIcon, UserIcon } from "./icons";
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
  { href: "/profile", label: "پروفایل من", icon: UserIcon, match: (p) => p === "/profile" },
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
    <aside className="sticky top-0 hidden h-dvh w-20 shrink-0 py-6 md:block lg:w-64">
      <div className="flex h-full flex-col rounded-3xl border border-white/[0.07] bg-sp-surface/45 p-3 backdrop-blur-xl lg:p-4">
        <Link href="/home" aria-label="سایپوتیفای، خانه" className="mb-8 flex justify-center px-1 pt-1 lg:justify-start lg:px-2">
          <Logo className="lg:hidden" compact />
          <Logo className="hidden lg:flex" />
        </Link>
        {withPath((path) => (
          <SidebarNav path={path} />
        ))}
        <SidebarUser />
      </div>
    </aside>
  );
}

function SidebarNav({ path }: { path: string | null }) {
  const openShare = useOpenShare();
  return (
    <nav aria-label="منوی اصلی" className="flex flex-col gap-1">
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
              "group relative flex h-12 items-center justify-center gap-3 rounded-2xl px-3 text-sm transition-colors duration-200 lg:justify-start",
              active
                ? "bg-white/[0.07] font-bold text-sp-white"
                : "text-sp-secondary hover:bg-white/[0.04] hover:text-sp-white",
            )}
          >
            {/* Active marker on the start edge (right in RTL). */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute start-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-sp-green transition-opacity",
                active ? "opacity-100" : "opacity-0",
              )}
            />
            <Icon size={22} />
            <span className="hidden lg:inline">{item.label}</span>
          </Link>
        );
      })}

      <button
        type="button"
        onClick={openShare}
        title="اشتراک موسیقی"
        className="mt-4 flex h-12 items-center justify-center gap-2 rounded-sp-full bg-sp-green px-4 text-sm font-bold text-sp-on-green transition hover:scale-[1.02] hover:bg-sp-green-border active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sp-green/30"
      >
        <ShareMusicIcon size={20} />
        <span className="hidden lg:inline">اشتراک موسیقی</span>
      </button>
    </nav>
  );
}

function SidebarUser() {
  const me = useMe();
  return (
    <Link
      href="/profile"
      className="mt-auto flex items-center justify-center gap-3 rounded-2xl p-2 transition-colors hover:bg-white/[0.05] lg:justify-start"
      title={me.displayName}
    >
      <UserAvatar user={me} size="md" />
      <span className="hidden min-w-0 flex-col lg:flex">
        <span className="truncate text-sm font-bold">{me.displayName}</span>
        <span dir="ltr" className="truncate text-end text-xs text-sp-secondary">@{me.username}</span>
      </span>
    </Link>
  );
}

// ---------- Mobile header and bottom bar ----------

export function MobileHeader() {
  const me = useMe();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.06] bg-sp-base/75 px-4 backdrop-blur-xl md:hidden">
      <Link href="/home" aria-label="سایپوتیفای، خانه">
        <Logo />
      </Link>
      <Link href="/profile" aria-label="پروفایل من" className="rounded-full">
        <UserAvatar user={me} size="sm" />
      </Link>
    </header>
  );
}

export function BottomNav() {
  return withPath((path) => <BottomNavBar path={path} />);
}

function BottomNavBar({ path }: { path: string | null }) {
  const openShare = useOpenShare();
  const [home, profile] = NAV;

  return (
    <nav
      aria-label="منوی اصلی"
      className="fixed inset-x-3 bottom-3 z-30 flex items-center rounded-3xl border border-white/[0.08] bg-sp-surface/75 px-2 pb-[env(safe-area-inset-bottom)] shadow-sp-dialog backdrop-blur-xl md:hidden"
    >
      <BottomNavItem item={home} path={path} />
      <div className="flex flex-1 justify-center">
        <button
          type="button"
          onClick={openShare}
          aria-label="اشتراک موسیقی"
          className="grid size-12 place-items-center rounded-full bg-sp-green text-sp-on-green shadow-sp-elevated transition active:scale-95"
        >
          <PlusIcon size={24} />
        </button>
      </div>
      <BottomNavItem item={profile} path={path} />
    </nav>
  );
}

function BottomNavItem({ item, path }: { item: NavItem; path: string | null }) {
  const active = path !== null && item.match(path);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center gap-1 py-2 text-[11px] transition-colors",
        active ? "font-bold text-sp-white" : "text-sp-secondary",
      )}
    >
      <Icon size={22} />
      {item.label}
    </Link>
  );
}
