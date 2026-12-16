"use client";

import { useSyncExternalStore } from "react";
import { Button, CopyButton, Input, Skeleton } from "@kashi-ui/react";
import {
  IconBrandTelegram,
  IconBrandX,
  IconBrandWhatsapp,
} from "@kashi-ui/icons/react";
import type { ComponentType } from "react";
import { FriendsIcon, LinkIcon, SendIcon } from "./icons";
import { GLASS_CARD } from "./post-card";
import { UserAvatar } from "./user-avatar";
import { useHydrated, useMe } from "@/lib/store";
import { inviteLink, inviteMessage, inviteText } from "@/lib/invite";
import { cn } from "@/lib/format";

// Brand colours: Telegram blue, WhatsApp green, X black. White text on each.
const SHARE_TARGETS: {
  label: string;
  icon: ComponentType<{ size?: number | string; "aria-hidden"?: "true" }>;
  href: (link: string, message: string, text: string) => string;
  className: string;
}[] = [
  {
    label: "تلگرام",
    icon: IconBrandTelegram,
    href: (link, message) =>
      `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(message)}`,
    className: "bg-[#229ED9] text-white",
  },
  {
    label: "واتس‌اپ",
    icon: IconBrandWhatsapp,
    href: (_link, _message, text) =>
      `https://wa.me/?text=${encodeURIComponent(text)}`,
    className: "bg-[#25D366] text-black",
  },
  {
    label: "ایکس",
    icon: IconBrandX,
    href: (link, message) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(link)}`,
    className: "bg-black text-white",
  },
];

// navigator.share exists only in the browser (mostly on phones), so it's read after hydration.
const noop = () => () => {};
function useCanShare() {
  return useSyncExternalStore(
    noop,
    () =>
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );
}

/** Invite card: a preview of the message, then ways to copy or send it. */
export function InviteCard() {
  const me = useMe();
  const hydrated = useHydrated();
  const canShare = useCanShare();

  const link = inviteLink();
  const message = inviteMessage(me.displayName);
  const text = inviteText(me.displayName);

  async function share() {
    try {
      await navigator.share({
        title: "دعوت به سایپوتیفای",
        text: message,
        url: link,
      });
    } catch {
      // Closed the share sheet, or the browser refused: nothing to do.
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <section className={`${GLASS_CARD} flex flex-col gap-5 p-5 md:p-7`}>
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-sp-green/15 text-sp-green">
            <FriendsIcon size={22} />
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 className="font-bold">پیام دعوتت</h2>
            <p className="text-sm text-sp-secondary">
              دوستات این متن رو همراه لینک می‌بینن.
            </p>
          </div>
        </div>

        {/* Message preview, styled like a chat bubble from the inviter. */}
        <div className="flex items-end gap-2.5">
          <UserAvatar user={me} size="sm" className="shrink-0" />
          <div className="flex min-w-0 flex-col gap-2 rounded-2xl rounded-es-sm bg-sp-base/70 p-4">
            {hydrated ? (
              <p className="whitespace-pre-line text-[15px] leading-7 text-sp-near-white">
                {message}
              </p>
            ) : (
              <div className="flex flex-col gap-2" aria-busy="true">
                <Skeleton width={220} height={12} />
                <Skeleton width={260} height={12} />
              </div>
            )}
            <span dir="ltr" className="self-end text-sm text-sp-green">
              {link}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <CopyButton
            value={text}
            variant="primary"
            size="lg"
            shape="pill"
            className="sm:flex-1"
            labels={{
              copy: "کپی پیام و لینک",
              copied: "کپی شد، حالا بفرستش",
              failed: "کپی نشد",
            }}
          />
          {canShare && (
            <Button
              variant="secondary"
              size="lg"
              shape="pill"
              iconStart={<SendIcon size={18} />}
              onClick={share}
              className="sm:flex-1"
            >
              ارسال
            </Button>
          )}
        </div>
      </section>

      <section className={`${GLASS_CARD} flex flex-col gap-4 p-5 md:p-7`}>
        <Input
          label="فقط لینک"
          readOnly
          value={link}
          dir="ltr"
          onFocus={(e) => e.currentTarget.select()}
          addonStart={<LinkIcon size={18} />}
          addonEnd={
            <CopyButton
              value={link}
              iconOnly
              variant="tertiary"
              labels={{ copy: "کپی لینک" }}
            />
          }
        />

        <div className="flex flex-col gap-2">
          <span className="text-sm text-sp-secondary">مستقیم بفرست به</span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SHARE_TARGETS.map(({ label, icon: Icon, href, className }) => (
              <a
                key={label}
                href={href(link, message, text)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`ارسال از طریق ${label}`}
                className={cn(
                  "flex h-12 items-center justify-center gap-2 rounded-sp-full px-4 text-sm font-bold transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sp-green/30",
                  className,
                )}
              >
                <Icon size={20} aria-hidden="true" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
