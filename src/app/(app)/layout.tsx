import { Toaster } from "@kashi-ui/react";
import { BottomNav, MobileHeader, Sidebar } from "@/components/app-nav";
import { ContextPanel } from "@/components/context-panel";
import { ShareProvider } from "@/components/share-provider";

/** The signed-in app: sidebar (right in RTL), content, and a context panel on wide screens. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ShareProvider>
      <div className="sp-ambient fixed inset-0" aria-hidden="true" />
      <div className="relative flex min-h-dvh w-full flex-col">
        <MobileHeader />
        <div className="mx-auto flex w-full max-w-[1360px] flex-1 gap-6 px-4 md:px-6">
          <Sidebar />
          <main className="min-w-0 flex-1 pb-28 pt-5 md:pb-10 md:pt-8">
            <div className="mx-auto w-full max-w-2xl">{children}</div>
          </main>
          <ContextPanel />
        </div>
        <BottomNav />
      </div>
      <Toaster placement="top-center" />
    </ShareProvider>
  );
}
