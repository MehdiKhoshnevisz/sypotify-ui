"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { ShareDialog } from "./share-dialog";

const ShareContext = createContext<() => void>(() => {});

/** Opens the app-wide «share a track» dialog. */
export function useOpenShare() {
  return useContext(ShareContext);
}

export function ShareProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openShare = useCallback(() => setOpen(true), []);
  return (
    <ShareContext value={openShare}>
      {children}
      <ShareDialog open={open} onOpenChange={setOpen} />
    </ShareContext>
  );
}
