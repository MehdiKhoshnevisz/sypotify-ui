import type { Metadata } from "next";
import { MyFriends } from "@/components/my-friends";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "دوستان · سایپوتیفای" };

export default function FriendsPage() {
  return (
    <>
      <PageHeader title="دوستان" description="کسایی که دنبالشون می‌کنی." />
      <MyFriends />
    </>
  );
}
