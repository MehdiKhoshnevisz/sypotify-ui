import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button, EmptyState } from "@kashi-ui/react";
import { IconArrowRight } from "@kashi-ui/icons/react";
import { ExternalIcon, PlaylistIcon } from "@/components/icons";
import { PlaylistCover } from "@/components/playlist-cover";
import { PlaylistTracks } from "@/components/playlist-tracks";
import { fa } from "@/lib/format";
import { SpotifyApiError, getPlaylist, type PlaylistDetail } from "@/lib/spotify/api";
import { getSession } from "@/lib/spotify/auth";

export const metadata: Metadata = { title: "پلی‌لیست · سایپوتیفای" };

// Reads the session cookie and the Spotify API, so it renders per request.
export const instant = false;

type ErrorKind = "notfound" | "forbidden" | "failed";

export default async function PlaylistPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const playlistId = decodeURIComponent(id);

  let playlist: PlaylistDetail | null = null;
  let error: ErrorKind | null = null;

  try {
    playlist = await getPlaylist(session, playlistId);
  } catch (cause) {
    if (cause instanceof SpotifyApiError) {
      if (cause.status === 404) error = "notfound";
      else if (cause.status === 401 || cause.status === 403) error = "forbidden";
      else error = "failed";
    } else {
      error = "failed";
    }
    if (error === "failed") console.error("Failed to load playlist from Spotify:", cause);
  }

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/playlists"
        className="inline-flex items-center gap-2 self-start text-sm font-bold text-sp-secondary transition-colors hover:text-sp-white"
      >
        <IconArrowRight size={16} /> برگشت به پلی‌لیست‌ها
      </Link>

      {error === "notfound" ? (
        <EmptyState
          size="lg"
          icon={<PlaylistIcon size={28} />}
          title="این پلی‌لیست پیدا نشد"
          description="شاید حذف شده یا لینکش درست نیست."
          actions={
            <Button as={Link} href="/playlists" variant="secondary" shape="pill">
              برگشت به پلی‌لیست‌ها
            </Button>
          }
        />
      ) : error ? (
        <div className="rounded-sp-md bg-sp-surface/35 p-6 text-center backdrop-blur-xl">
          <p className="text-sm text-sp-secondary">
            {error === "forbidden"
              ? "برای دیدن این پلی‌لیست، لازمه دوباره به اسپاتیفای اجازه‌ی دسترسی به پلی‌لیست‌هات رو بدی."
              : "ارتباط با اسپاتیفای برقرار نشد. کمی بعد دوباره امتحان کن."}
          </p>
          {error === "forbidden" && (
            <Button className="mt-4" variant="secondary" shape="pill" href="/auth/spotify/login">
              اتصال دوباره به اسپاتیفای
            </Button>
          )}
        </div>
      ) : playlist ? (
        <>
          <PlaylistHeader playlist={playlist} />

          {playlist.tracks.length === 0 ? (
            <p className="rounded-sp-md bg-sp-surface/35 p-6 text-center text-sp-secondary backdrop-blur-xl">
              این پلی‌لیست هنوز آهنگی نداره.
            </p>
          ) : (
            <section className="flex flex-col gap-4">
              <div className="flex flex-col items-center gap-1 text-center sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:text-start">
                <h2 className="text-lg font-extrabold">آهنگ‌ها</h2>
                <p className="text-xs text-sp-secondary">
                  {playlist.tracks.length < playlist.trackCount
                    ? `نمایش ${fa(playlist.tracks.length)} آهنگ اول از ${fa(playlist.trackCount)}`
                    : `${fa(playlist.tracks.length)} آهنگ`}
                </p>
              </div>
              <PlaylistTracks tracks={playlist.tracks} />
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}

/** Spotify playlist descriptions are sometimes HTML from old editors; keep plain text only. */
function plainDescription(description: string) {
  return description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function PlaylistHeader({ playlist }: { playlist: PlaylistDetail }) {
  const description = plainDescription(playlist.description);

  return (
    <section className="sp-panel sp-feature p-6 sm:p-8">
      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-start">
        <PlaylistCover
          playlist={playlist}
          sizes="(min-width: 640px) 180px, 45vw"
          className="w-40 shrink-0 shadow-sp-elevated sm:w-44"
          priority
        />

        <div className="flex min-w-0 w-full flex-1 flex-col items-center sm:items-stretch">
          <p className="sp-label">پلی‌لیست اسپاتیفای</p>
          <h1 className="mt-2 text-2xl leading-snug font-black sm:text-3xl">
            <bdi>{playlist.name}</bdi>
          </h1>

          {description && (
            <p dir="auto" className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-sp-near-white sm:mx-0">
              {description}
            </p>
          )}

          <p className="mt-4 text-sm text-sp-secondary">
            {fa(playlist.trackCount)} آهنگ
            {playlist.ownerName && (
              <>
                {" · ساخته‌ی "}
                <bdi>{playlist.ownerName}</bdi>
              </>
            )}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <a
              href={playlist.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-bold transition-colors hover:border-white/40 hover:bg-white/[0.04]"
            >
              باز کردن در اسپاتیفای <ExternalIcon size={14} />
            </a>
            {playlist.tracks.length > 0 && (
              <p className="text-xs text-sp-secondary">
                از دکمه‌ی اشتراک کنار هر آهنگ می‌تونی همون آهنگ رو با بقیه به اشتراک بذاری.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
