import type { Metadata } from "next";
import { Button } from "@kashi-ui/react";
import { InviteIcon } from "@/components/icons";
import { MyFriends } from "@/components/my-friends";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "دوستان · سایپوتیفای" };

export default function FriendsPage() {
  return (
    <>
      <PageHeader
        title="دوستان"
        description="کسایی که دنبالشون می‌کنی."
        action={
          <Button href="/invite" variant="secondary" shape="pill" iconStart={<InviteIcon size={18} />}>
            دعوت از دوستان
          </Button>
        }
      />
      <MyFriends />
    </>
  );
}
