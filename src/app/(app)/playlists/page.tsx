import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@kashi-ui/react";
import { PageHeader } from "@/components/page-header";
import { PlaylistCover } from "@/components/playlist-cover";
import { fa } from "@/lib/format";
import { SpotifyApiError, getPlaylists, type PlaylistSummary } from "@/lib/spotify/api";
import { getSession } from "@/lib/spotify/auth";

export const metadata: Metadata = { title: "پلی‌لیست‌های من · سایپوتیفای" };

// Reads the session cookie and the Spotify API, so it renders per request.
export const instant = false;

export default async function PlaylistsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  let playlists: PlaylistSummary[] = [];
  let error: "forbidden" | "failed" | null = null;

  try {
    playlists = await getPlaylists(session);
  } catch (cause) {
    if (cause instanceof SpotifyApiError && (cause.status === 401 || cause.status === 403)) {
      error = "forbidden";
    } else {
      console.error("Failed to load playlists from Spotify:", cause);
      error = "failed";
    }
  }

  return (
    <>
      <PageHeader
        title="پلی‌لیست‌های من"
        description={
          playlists.length > 0
            ? `${fa(playlists.length)} پلی‌لیست از حساب اسپاتیفای تو`
            : "پلی‌لیست‌هایی که توی اسپاتیفای داری."
        }
      />

      {error ? (
        <div className="rounded-sp-md bg-sp-surface/35 p-6 text-center backdrop-blur-xl">
          <p className="text-sm text-sp-secondary">
            {error === "forbidden"
              ? "برای دیدن پلی‌لیست‌هات، لازمه دوباره به اسپاتیفای اجازه‌ی دسترسی به پلی‌لیست‌ها رو بدی."
              : "ارتباط با اسپاتیفای برقرار نشد. کمی بعد دوباره امتحان کن."}
          </p>
          {error === "forbidden" && (
            <Button className="mt-4" variant="secondary" shape="pill" href="/auth/spotify/login">
              اتصال دوباره به اسپاتیفای
            </Button>
          )}
        </div>
      ) : playlists.length === 0 ? (
        <p className="rounded-sp-md bg-sp-surface/35 p-6 text-center text-sp-secondary backdrop-blur-xl">
          هنوز پلی‌لیستی توی اسپاتیفای نداری.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5">
          {playlists.map((playlist, index) => (
            <li key={playlist.id}>
              <Link
                href={`/playlists/${playlist.id}`}
                className="group/cover flex flex-col gap-3 rounded-sp-md outline-none focus-visible:ring-4 focus-visible:ring-sp-green/30"
              >
                <PlaylistCover
                  playlist={playlist}
                  sizes="(min-width: 640px) 200px, 45vw"
                  className="shadow-sp-elevated"
                  priority={index < 3}
                />
                <div className="flex min-w-0 flex-col gap-1 px-1">
                  <h2 className="truncate text-sm font-bold md:text-base">
                    <bdi>{playlist.name}</bdi>
                  </h2>
                  {playlist.description && (
                    <p className="line-clamp-2 text-xs leading-5 text-sp-secondary">
                      <bdi>{playlist.description}</bdi>
                    </p>
                  )}
                  <p className="truncate text-xs text-sp-secondary">
                    {fa(playlist.trackCount)} آهنگ
                    {playlist.ownerName && (
                      <>
                        {" · "}
                        <bdi>{playlist.ownerName}</bdi>
                      </>
                    )}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
