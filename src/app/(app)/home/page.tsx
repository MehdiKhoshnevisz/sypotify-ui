import type { Metadata } from "next";
import { Feed } from "@/components/feed";
import { PageHeader } from "@/components/page-header";
import { ShareButton } from "@/components/share-button";

export const metadata: Metadata = { title: "خانه · سایپوتیفای" };

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="خانه"
        description="ببین بقیه این روزها به چی گوش می‌دن."
        action={<ShareButton className="hidden sm:inline-flex" />}
      />
      <Feed />
    </>
  );
}
