"use client";

import { useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { BottomSheet, Dialog } from "@kashi-ui/react";

// Below the md breakpoint (768px) the app shows bottom sheets instead of centred dialogs.
const MOBILE_QUERY = "(max-width: 767.98px)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

// Server and first client render use the desktop dialog, so hydration always matches.
function getServerSnapshot() {
  return false;
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

type ResponsiveDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  icon?: ComponentProps<typeof Dialog>["icon"];
  size?: ComponentProps<typeof Dialog>["size"];
  footer?: ReactNode;
  children: ReactNode;
};

/** Slides up from the bottom on phones, and is a centred dialog on larger screens. */
export function ResponsiveDialog({ open, onOpenChange, title, description, icon, size, footer, children }: ResponsiveDialogProps) {
  const mobile = useIsMobile();

  if (mobile) {
    // The sheet has no icon slot, so the icon is dropped on phones.
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange} title={title} description={description} footer={footer}>
        {children}
      </BottomSheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} description={description} icon={icon} size={size} footer={footer}>
      {children}
    </Dialog>
  );
}
