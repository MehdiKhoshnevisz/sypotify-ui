import { redirect } from "next/navigation";
import { Toaster } from "@kashi-ui/react";
import { BottomNav, MobileHeader, Sidebar } from "@/components/app-nav";
import { RightRail } from "@/components/context-panel";
import { ShareProvider } from "@/components/share-provider";
import { SpotifyUserSync } from "@/components/spotify-user-sync";
import { getSession } from "@/lib/spotify/auth";

// The layout reads the session cookie, so it has to render per request instead of at build time.
export const instant = false;

/**
 * X-style shell: a centred row of three columns that sit flush against each other.
 * Sidebar (sticky) · main column (fixed max width, bordered) · right rail (sticky, xl+).
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <ShareProvider>
      <SpotifyUserSync user={session.user} />
      <MobileHeader />
      <div className="mx-auto flex w-full max-w-[1365px] flex-1 items-start justify-center">
        <Sidebar />
        <main className="min-h-dvh w-full min-w-0 max-w-[700px] px-4 pt-6 pb-28 sm:px-5 lg:border-x lg:border-sp-border lg:pb-10">
          {children}
        </main>
        <RightRail />
      </div>
      <BottomNav />
      <Toaster placement="top-center" />
    </ShareProvider>
  );
}
