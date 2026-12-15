import type { Metadata } from "next";
import { AlbumCover } from "@/components/album-cover";
import { ExternalIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { MY_ALBUMS } from "@/lib/mock-data";

export const metadata: Metadata = { title: "آلبوم‌های من · سایپوتیفای" };

export default function AlbumsPage() {
  return (
    <>
      <PageHeader title="آلبوم‌های من" description="آلبوم‌هایی که توی اسپاتیفای ذخیره کردی." />

      {MY_ALBUMS.length === 0 ? (
        <p className="rounded-sp-md bg-sp-surface/35 p-6 text-center text-sp-secondary backdrop-blur-xl">
          هنوز آلبومی ذخیره نکردی.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5">
          {MY_ALBUMS.map((album) => (
            <li key={album.id}>
              <a
                href={album.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/cover flex flex-col gap-3 rounded-sp-md outline-none focus-visible:ring-4 focus-visible:ring-sp-green/30"
              >
                <AlbumCover
                  track={album}
                  sizes="(min-width: 640px) 200px, 45vw"
                  className="shadow-sp-elevated"
                />
                <div className="flex min-w-0 flex-col gap-1 px-1">
                  <h2 className="flex items-center gap-1.5 truncate text-sm font-bold md:text-base">
                    <span className="truncate">{album.title}</span>
                    <ExternalIcon size={14} className="shrink-0 text-sp-secondary" />
                  </h2>
                  <p className="truncate text-xs text-sp-secondary md:text-sm">
                    {album.artist} · {album.year}
                  </p>
                  <p className="text-xs text-sp-secondary">{album.trackCount} آهنگ</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
