"use client";

import { Button } from "@kashi-ui/react";
import { ShareMusicIcon } from "./icons";
import { useOpenShare } from "./share-provider";

export function ShareButton({ className }: { className?: string }) {
  const openShare = useOpenShare();
  return (
    <Button
      variant="primary"
      shape="pill"
      size="lg"
      onClick={() => openShare()}
      iconStart={<ShareMusicIcon size={20} />}
      className={className}
    >
      اشتراک آهنگ
    </Button>
  );
}
