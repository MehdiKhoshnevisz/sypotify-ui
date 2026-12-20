"use client";

import { Button } from "@kashi-ui/react";
import { FollowIcon, FollowingIcon } from "./icons";
import { toggleFollow, useIsFollowing } from "@/lib/store";
import { cn } from "@/lib/format";

/**
 * Follow toggle with an icon. By default mobile shows the icon only and wider screens add the label;
 * `compact` keeps it icon-only everywhere (for dense lists).
 */
export function FollowButton({
  userId,
  compact = false,
  alwaysLabel = false,
  size = "md",
  className,
}: {
  userId: string;
  compact?: boolean;
  /** Show the icon and label at every width, with no icon-only mobile version. */
  alwaysLabel?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const following = useIsFollowing(userId);
  const Icon = following ? FollowingIcon : FollowIcon;
  const label = following ? "دنبال می‌کنی" : "دنبال کن";
  const variant = following ? "secondary" : "primary";
  const iconSize = size === "sm" ? 16 : 18;

  return (
    <>
      {!alwaysLabel && (
        <Button
          variant={variant}
          shape="pill"
          size={size}
          iconOnly
          aria-label={label}
          title={label}
          aria-pressed={following}
          onClick={() => toggleFollow(userId)}
          className={compact ? undefined : "sm:hidden"}
        >
          <Icon size={iconSize} />
        </Button>
      )}
      {(alwaysLabel || !compact) && (
        <Button
          variant={variant}
          shape="pill"
          size={size}
          aria-pressed={following}
          onClick={() => toggleFollow(userId)}
          iconStart={<Icon size={iconSize} />}
          className={cn("font-extrabold", following && "border border-sp-border bg-sp-surface-mid text-sp-near-white hover:bg-sp-hover", !alwaysLabel && "hidden sm:inline-flex", className)}
        >
          {label}
        </Button>
      )}
    </>
  );
}
