"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Dialog, Input, Skeleton, Textarea, toast } from "@kashi-ui/react";
import { AlbumCover } from "./album-cover";
import { LinkIcon, ShareMusicIcon } from "./icons";
import { UserAvatar } from "./user-avatar";
import { SAMPLE_TRACKS, parseSpotifyTrackLink, resolveTrack, sampleLink } from "@/lib/spotify";
import { publishPost, useMe } from "@/lib/store";
import type { Track } from "@/lib/types";

const CAPTION_MAX = 280;

type Lookup =
  | { status: "idle" }
  | { status: "invalid"; error: string }
  | { status: "loading" }
  | { status: "ready"; track: Track }
  | { status: "failed" };

/** Result of the last async lookup, tagged with the track id it was for. */
type Resolved = { trackId: string; track: Track } | { trackId: string; failed: true };

export function ShareDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const me = useMe();
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [resolved, setResolved] = useState<Resolved | null>(null);
  const [publishing, setPublishing] = useState(false);
  // Errors stay hidden while typing; they show after a pause, on blur, or on submit.
  const [showError, setShowError] = useState(false);
  const urlRef = useRef<HTMLInputElement>(null);

  // The link is parsed on every render; only the (async) track lookup is kept in state.
  const parsed = parseSpotifyTrackLink(url);
  const trackId = parsed.ok ? parsed.trackId : null;
  const lookup: Lookup = !url.trim()
    ? { status: "idle" }
    : !parsed.ok
      ? { status: "invalid", error: parsed.error }
      : resolved?.trackId !== parsed.trackId
        ? { status: "loading" }
        : "failed" in resolved
          ? { status: "failed" }
          : { status: "ready", track: resolved.track };

  useEffect(() => {
    if (!trackId) return;
    const controller = new AbortController();
    resolveTrack(trackId, controller.signal).then(
      (track) => setResolved({ trackId, track }),
      (err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setResolved({ trackId, failed: true });
      },
    );
    return () => controller.abort();
  }, [trackId]);

  // Show a format error once typing pauses, instead of on every keystroke.
  const invalid = lookup.status === "invalid";
  useEffect(() => {
    if (!invalid) return;
    const t = setTimeout(() => setShowError(true), 700);
    return () => clearTimeout(t);
  }, [invalid, url]);

  function reset() {
    setUrl("");
    setCaption("");
    setResolved(null);
    setShowError(false);
    setPublishing(false);
  }

  function close() {
    onOpenChange(false);
    // Clear after the closing animation so the content doesn't flash empty.
    setTimeout(reset, 200);
  }

  async function onSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (lookup.status !== "ready") {
      setShowError(true);
      urlRef.current?.focus();
      return;
    }
    setPublishing(true);
    // Stand-in for the network request.
    await new Promise((r) => setTimeout(r, 600));
    const post = publishPost(lookup.track, caption);
    toast.success("آهنگت منتشر شد", { description: `${post.track.title} · ${post.track.artist}` });
    close();
    const path = window.location.pathname;
    if (path !== "/home" && path !== "/profile") router.push("/home");
  }

  const urlError =
    showError && (lookup.status === "invalid" || lookup.status === "idle")
      ? (parsed.ok ? undefined : parsed.error)
      : lookup.status === "failed"
        ? "اطلاعات این آهنگ پیدا نشد. دوباره امتحان کن."
        : undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title="اشتراک آهنگ"
      description="آهنگی که این روزا تکرارش می‌کنی رو با بقیه به اشتراک بذار."
      icon={<ShareMusicIcon size={22} />}
      size="md"
      footer={
        <>
          <Button variant="secondary" shape="pill" onClick={close} disabled={publishing}>
            انصراف
          </Button>
          <Button
            variant="primary"
            shape="pill"
            onClick={() => onSubmit()}
            loading={publishing}
            loadingLabel="در حال انتشار"
            disabled={lookup.status === "loading"}
          >
            انتشار آهنگ
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-2">
          <Input
            ref={urlRef}
            label="لینک آهنگ Spotify"
            placeholder="https://open.spotify.com/track/…"
            dir="ltr"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setShowError(false);
            }}
            onBlur={() => url.trim() && setShowError(true)}
            onClear={() => setUrl("")}
            clearable
            loading={lookup.status === "loading"}
            addonStart={<LinkIcon size={18} />}
            error={urlError}
            hint={urlError ? undefined : "توی اسپاتیفای روی Share › Copy Song Link بزن و اینجا بچسبون."}
            required
          />
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-sp-secondary">
            <span>یا یه لینک نمونه:</span>
            {SAMPLE_TRACKS.map((t) => (
              <button
                key={t.sampleId}
                type="button"
                dir="auto"
                onClick={() => {
                  setUrl(sampleLink(t.sampleId!));
                  setShowError(false);
                }}
                className="rounded-sp-full bg-sp-surface-mid px-2.5 py-1 font-bold text-sp-near-white transition-colors hover:bg-sp-card hover:text-sp-white"
              >
                {t.title}
              </button>
            ))}
          </div>
        </div>

        <Textarea
          label="متن پست"
          optional
          placeholder="درباره این آهنگ بنویس…"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={CAPTION_MAX}
          showCount
          autoResize
          rows={2}
          maxRows={6}
        />

        <section aria-labelledby="share-preview-title" className="flex flex-col gap-2">
          <h3 id="share-preview-title" className="text-sm font-bold text-sp-near-white">
            پیش‌نمایش
          </h3>
          <div aria-live="polite" aria-busy={lookup.status === "loading"}>
            {lookup.status === "ready" ? (
              <div className="sp-rise flex items-center gap-4 rounded-xl border border-white/[0.07] bg-sp-base/60 p-3">
                <AlbumCover track={lookup.track} sizes="88px" className="w-22 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center gap-2 text-xs text-sp-secondary">
                    <UserAvatar user={me} size="xs" />
                    <span className="truncate">{me.displayName}</span>
                  </div>
                  <p className="truncate font-bold"><bdi>{lookup.track.title}</bdi></p>
                  <p className="truncate text-sm text-sp-secondary"><bdi>{lookup.track.artist} · {lookup.track.album}</bdi></p>
                  {caption.trim() && (
                    <p dir="auto" className="line-clamp-2 text-xs leading-5 text-sp-near-white">{caption}</p>
                  )}
                </div>
              </div>
            ) : lookup.status === "loading" ? (
              <div className="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-sp-base/60 p-3">
                <Skeleton width={88} height={88} />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton width="60%" height={14} />
                  <Skeleton width="40%" height={12} />
                </div>
                <span className="sr-only">در حال پیدا کردن آهنگ</span>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-white/15 p-4 text-sm text-sp-secondary">
                <ShareMusicIcon size={22} className="shrink-0" />
                لینک رو که بذاری، آهنگ اینجا نشون داده می‌شه.
              </div>
            )}
          </div>
          <p className="text-[11px] leading-5 text-sp-secondary">
            این نسخه به اسپاتیفای وصل نیست؛ اطلاعات آهنگ نمونه‌ست ولی لینک خودت توی پست می‌مونه.
          </p>
        </section>
        {/* Lets Enter in the link field submit the form. */}
        <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      </form>
    </Dialog>
  );
}
