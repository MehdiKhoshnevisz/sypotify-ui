"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button, Input, Textarea, toast } from "@kashi-ui/react";
import { ResponsiveDialog } from "./responsive-dialog";
import { CameraIcon, EditIcon } from "./icons";
import { UserAvatar } from "./user-avatar";
import { updateProfile } from "@/lib/store";
import type { User } from "@/lib/types";

const NAME_MAX = 40;
const BIO_MAX = 160;
const AVATAR_PX = 256;
const AVATAR_MAX_BYTES = 8 * 1024 * 1024;

/** Crops to a centred square and scales down, so the data URL stays small enough for localStorage. */
async function toAvatarDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = AVATAR_PX;
  canvas.getContext("2d")!.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_PX,
    AVATAR_PX,
  );
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function EditProfileDialog({
  me,
  open,
  onOpenChange,
}: {
  me: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Rendered only while open (see ProfileView), so the initial state is always the latest profile.
  const [displayName, setDisplayName] = useState(me.displayName);
  const [bio, setBio] = useState(me.bio);
  const [avatar, setAvatar] = useState(me.avatar);
  const [nameError, setNameError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPickFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("فقط فایل تصویری قبوله.");
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error("حجم عکس باید کمتر از ۸ مگابایت باشه.");
      return;
    }
    setProcessing(true);
    try {
      setAvatar(await toAvatarDataUrl(file));
    } catch {
      toast.error("این عکس باز نشد. یه عکس دیگه امتحان کن.");
    } finally {
      setProcessing(false);
    }
  }

  async function onSubmit(e?: FormEvent) {
    e?.preventDefault();
    const name = displayName.trim();
    if (!name) {
      setNameError("نام نمایشی نمی‌تونه خالی باشه.");
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    const ok = updateProfile({ displayName: name, bio: bio.trim(), avatar });
    setSaving(false);
    if (!ok) {
      toast.error("ذخیره نشد", { description: "فضای مرورگر پر شده؛ یه عکس کوچیک‌تر امتحان کن." });
      return;
    }
    toast.success("پروفایلت به‌روز شد");
    onOpenChange(false);
  }

  const preview = { displayName: displayName.trim() || me.displayName, avatar };

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title="ویرایش پروفایل"
      icon={<EditIcon size={22} />}
      size="sm"
      footer={
        <>
          <Button variant="secondary" shape="pill" onClick={() => onOpenChange(false)} disabled={saving} className="hidden md:inline-flex">
            انصراف
          </Button>
          <Button variant="primary" shape="pill" onClick={() => onSubmit()} loading={saving} disabled={processing}>
            ذخیره
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="group/avatar relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sp-green"
            aria-label="انتخاب عکس پروفایل"
          >
            <UserAvatar user={preview} size="xl" />
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/55 text-sp-white opacity-0 transition-opacity group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100">
              <CameraIcon size={22} />
            </span>
          </button>
          <div className="flex flex-col items-start gap-1">
            <Button size="sm" shape="pill" variant="secondary" onClick={() => fileRef.current?.click()} loading={processing}>
              {avatar ? "عوض کردن عکس" : "انتخاب عکس"}
            </Button>
            {avatar && (
              <Button size="sm" shape="pill" variant="tertiary" onClick={() => setAvatar(undefined)}>
                حذف عکس
              </Button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              void onPickFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        <Input
          label="نام نمایشی"
          value={displayName}
          onChange={(e) => {
            setDisplayName(e.target.value);
            setNameError(undefined);
          }}
          maxLength={NAME_MAX}
          error={nameError}
          required
        />
        <Textarea
          label="درباره من"
          optional
          placeholder="چی گوش می‌دی؟ از سلیقه‌ت بگو…"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={BIO_MAX}
          showCount
          autoResize
          rows={3}
          maxRows={6}
        />
      </form>
    </ResponsiveDialog>
  );
}
