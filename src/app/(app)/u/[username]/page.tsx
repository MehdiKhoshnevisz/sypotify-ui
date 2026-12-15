import { Suspense } from "react";
import { Skeleton } from "@kashi-ui/react";
import { ProfileView } from "@/components/profile-view";
import { USERS } from "@/lib/mock-data";

// Known mock users are prerendered; any other username renders on request (and shows «not found»).
export function generateStaticParams() {
  return USERS.map((u) => ({ username: u.username }));
}

export async function generateMetadata({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  const user = USERS.find((u) => u.username === decodeURIComponent(username));
  return { title: `${user?.displayName ?? "کاربر"} · سایپوتیفای` };
}

async function UserProfile({ params }: Pick<PageProps<"/u/[username]">, "params">) {
  const { username } = await params;
  return <ProfileView username={decodeURIComponent(username)} />;
}

export default function UserProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <Suspense fallback={<Skeleton width="100%" height={320} />}>
      <UserProfile params={params} />
    </Suspense>
  );
}
