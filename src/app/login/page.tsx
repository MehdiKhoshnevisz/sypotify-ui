import { Suspense } from "react";
import { connection } from "next/server";
import { Button } from "@kashi-ui/react";
import { LogoMark } from "@/components/logo";

type LoginSearchParams = Promise<{ error?: string }>;

// Error codes set by /auth/spotify/callback when the Spotify flow fails.
const ERROR_MESSAGES: Record<string, string> = {
  spotify_denied: "دسترسی لغو شد. برای ورود باید به سایپوتیفای اجازه دسترسی بدی.",
  invalid_state: "درخواست ورود معتبر نبود یا منقضی شده. دوباره تلاش کن.",
  token_exchange: "ارتباط با اسپاتیفای برقرار نشد. کمی بعد دوباره امتحان کن.",
  profile_fetch:
    "اطلاعات حسابت از اسپاتیفای خوانده نشد. اگر این مشکل ادامه داشت، بعداً دوباره امتحان کن.",
};

const FALLBACK_ERROR = "یه خطای ناشناخته پیش اومد. دوباره تلاش کن.";

const PERMISSIONS = [
  {
    title: "مشاهده‌ی اطلاعات حساب اسپاتیفای",
    items: [
      "ایمیل تو",
      "نام، نام کاربری، عکس پروفایل، دنبال‌کننده‌ها و پلی‌لیست‌های عمومی",
      "کشور حساب و تنظیمات فیلتر محتوای صریح",
    ],
  },
  {
    title: "مشاهده‌ی فعالیت تو در اسپاتیفای",
    items: [
      "آهنگ‌های اخیراً شنیده‌شده",
      "هنرمندان و محتوای پرشنونده‌ی تو",
      "پلی‌لیست‌ها و آهنگ‌های داخلشون",
    ],
  },
];

export default function LoginPage({
  searchParams,
}: {
  searchParams: LoginSearchParams;
}) {
  return (
    <Suspense fallback={null}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: LoginSearchParams;
}) {
  // Error state comes from the URL, so render per request instead of at build time.
  await connection();
  const { error } = await searchParams;
  const errorMessage = error
    ? (ERROR_MESSAGES[error] ?? FALLBACK_ERROR)
    : null;

  return (
    <main className="sp-ambient flex min-h-dvh w-full items-center justify-center bg-sp-base px-4 py-10 text-sp-white">
      <div className="sp-rise flex w-full max-w-md flex-col items-center gap-6">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-sp-card">
          <LogoMark className="size-9" />
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm font-bold">اجازه بده سایپوتیفای به اسپاتیفای وصل شه</p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="w-full rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm leading-normal text-red-200"
          >
            {errorMessage}
          </div>
        )}

        <div className="w-full overflow-hidden rounded-xl bg-sp-surface">
          <p className="px-5 pt-5 text-sm text-sp-near-white">
            با ادامه، سایپوتیفای به موارد زیر دسترسی پیدا می‌کند:
          </p>

          <div className="mt-4 flex flex-col gap-4 bg-sp-surface-mid px-5 py-5">
            {PERMISSIONS.map((group, index) => (
              <section
                key={group.title}
                className={index > 0 ? "border-t border-white/10 pt-4" : undefined}
              >
                <h2 className="text-sm font-bold">{group.title}</h2>
                <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 text-sm leading-normal text-sp-secondary">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="flex items-center justify-end gap-4 px-5 py-4">
            <Button variant="tertiary" href="/" size="lg">
              انصراف
            </Button>
            <Button variant="primary" href="/auth/spotify/login" shape="pill" size="lg">
              {error ? "تلاش دوباره" : "موافقم"}
            </Button>
          </div>
        </div>

        <p className="text-center text-xs leading-normal text-sp-secondary">
          هر زمان بخوای می‌تونی این دسترسی رو از تنظیمات حساب اسپاتیفای حذف کنی.
        </p>
      </div>
    </main>
  );
}
