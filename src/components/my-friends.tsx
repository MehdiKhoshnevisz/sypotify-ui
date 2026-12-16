"use client";

import Link from "next/link";
import { Button } from "@kashi-ui/react";
import { FriendsList } from "./friends-list";
import { CURRENT_USER_ID } from "@/lib/mock-data";

/** The people the current user follows. */
export function MyFriends() {
  return (
    <FriendsList
      userId={CURRENT_USER_ID}
      emptyTitle="هنوز کسی رو دنبال نکردی"
      emptyDescription="از توی فید روی اسم آدم‌ها بزن و پروفایلشون رو دنبال کن تا اینجا ببینیشون."
      emptyAction={
        <Button as={Link} href="/home" variant="primary" shape="pill">
          رفتن به خانه
        </Button>
      }
    />
  );
}
