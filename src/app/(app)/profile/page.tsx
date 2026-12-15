import type { Metadata } from "next";
import { ProfileView } from "@/components/profile-view";

export const metadata: Metadata = { title: "پروفایل من · سایپوتیفای" };

export default function MyProfilePage() {
  return <ProfileView />;
}
