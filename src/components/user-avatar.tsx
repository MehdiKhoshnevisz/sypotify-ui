import { Avatar, type AvatarSize } from "@kashi-ui/react";
import { cn } from "@/lib/format";
import type { User } from "@/lib/types";

const tones: Record<string, string> = {
  "u-negar": "bg-[#493a53] text-[#e4cef9]",
  "u-kaveh": "bg-[#493921] text-[#f7d897]",
  "u-melika": "bg-[#522f35] text-[#ffcbce]",
  "u-saman": "bg-[#223c50] text-[#bbe0fd]",
};

export function UserAvatar({
  user,
  size = "md",
  className,
  online,
}: {
  user: Pick<User, "displayName" | "avatar"> & Partial<Pick<User, "id">>;
  size?: AvatarSize;
  className?: string;
  online?: boolean;
}) {
  return (
    <Avatar
      name={user.displayName}
      src={user.avatar}
      size={size}
      status={online ? "online" : undefined}
      className={cn("shrink-0 border border-sp-border text-lg font-extrabold", tones[user.id ?? ""] ?? "bg-[#1b3d35] text-[#a6e5cc]", className)}
    />
  );
}

export function profileHref(user: Pick<User, "id" | "username">) {
  return user.id === "me" ? "/profile" : `/u/${user.username}`;
}
