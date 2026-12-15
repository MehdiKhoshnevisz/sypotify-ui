import { Avatar, type AvatarSize } from "@kashi-ui/react";
import type { User } from "@/lib/types";

export function UserAvatar({
  user,
  size = "md",
  className,
}: {
  user: Pick<User, "displayName" | "avatar">;
  size?: AvatarSize;
  className?: string;
}) {
  return (
    <Avatar
      name={user.displayName}
      src={user.avatar}
      size={size}
      color="neutral"
      className={className}
    />
  );
}

export function profileHref(user: Pick<User, "id" | "username">) {
  return user.id === "me" ? "/profile" : `/u/${user.username}`;
}
