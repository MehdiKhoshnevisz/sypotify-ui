"use client";

import { useState } from "react";
import { HeartIcon } from "./icons";
import { fa, cn } from "@/lib/format";
import { likesFor, toggleLike, useLiked } from "@/lib/store";
import type { Post } from "@/lib/types";

export function LikeButton({ post, size = "md" }: { post: Post; size?: "sm" | "md" }) {
  const liked = useLiked();
  const isLiked = liked.includes(post.id);
  const count = likesFor(post, liked);
  // Bumped on each like so the heart re-mounts and replays its pop animation.
  const [pop, setPop] = useState(0);

  return (
    <button
      type="button"
      aria-pressed={isLiked}
      aria-label={isLiked ? `برداشتن پسند، ${fa(count)} پسند` : `پسندیدن، ${fa(count)} پسند`}
      onClick={() => {
        if (toggleLike(post.id)) setPop((n) => n + 1);
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sp-full font-bold transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sp-green/60",
        size === "md" ? "h-9 px-3 text-sm" : "h-8 px-2.5 text-xs",
        isLiked
          ? "bg-sp-green/12 text-sp-green hover:bg-sp-green/18"
          : "text-sp-secondary hover:bg-white/[0.06] hover:text-sp-white",
      )}
    >
      <HeartIcon key={pop} filled={isLiked} size={size === "md" ? 20 : 17} className={pop ? "sp-pop" : undefined} />
      <span className="tabular-nums">{fa(count)}</span>
    </button>
  );
}
