"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { ShareDialog } from "./share-dialog";
import type { Track } from "@/lib/types";

type OpenShare = (track?: Track) => void;

const ShareContext = createContext<OpenShare>(() => {});

/** Opens the app-wide «share a track» dialog, optionally prefilled with a track. */
export function useOpenShare() {
  return useContext(ShareContext);
}

export function ShareProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [initialTrack, setInitialTrack] = useState<Track | undefined>(undefined);
  // Bumped on every open so the dialog remounts with fresh state for the new track.
  const [openCount, setOpenCount] = useState(0);
  const openShare = useCallback((track?: Track) => {
    setInitialTrack(track);
    setOpenCount((count) => count + 1);
    setOpen(true);
  }, []);
  return (
    <ShareContext value={openShare}>
      {children}
      <ShareDialog key={openCount} open={open} onOpenChange={setOpen} initialTrack={initialTrack} />
    </ShareContext>
  );
}
