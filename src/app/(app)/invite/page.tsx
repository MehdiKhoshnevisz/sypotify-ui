import type { Metadata } from "next";
import { InviteCard } from "@/components/invite-card";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "دعوت از دوستان · سایپوتیفای" };

export default function InvitePage() {
  return (
    <>
      <PageHeader title="دعوت از دوستان" description="لینک رو بفرست تا دوستات هم بیان و آهنگ‌هاشونو به اشتراک بذارن." />
      <InviteCard />
    </>
  );
}
