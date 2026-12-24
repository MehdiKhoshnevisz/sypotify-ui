import Link from "next/link";
import {
  IconActivity,
  IconArrowLeft,
  IconBroadcast,
  IconCheck,
  IconMusicNote,
  IconSparkles,
  IconWaveform,
} from "@kashi-ui/icons/react";
import { FriendsIcon } from "@/components/icons";
import { FeaturedListener } from "@/components/listener-card";
import Logo from "@/components/logo";
import { UserAvatar, profileHref } from "@/components/user-avatar";
import { fa } from "@/lib/format";
import { listeners } from "@/lib/listeners";

const steps = [
  {
    icon: IconBroadcast,
    title: "سلیقه‌ات را بشناسیم",
    text: "هنرمندهای مشترک، نقطهٔ شروع پیشنهادهاست.",
  },
  {
    icon: IconActivity,
    title: "آدم‌های فعال را ببین",
    text: "پیشنهادهایی که این روزها واقعاً همراهند.",
  },
  {
    icon: IconMusicNote,
    title: "با موسیقی آشنا شوید",
    text: "آهنگ‌ها مسیر شروع گفتگو را کوتاه می‌کنند.",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-48 top-1/3 size-[520px] rounded-full bg-sp-green/5 blur-3xl"
      />
      <nav className="relative mx-auto flex h-24 max-w-[1400px] items-center justify-between gap-2 px-5 sm:px-8">
        <Logo />
        <Link
          className="inline-flex h-10 items-center gap-2 rounded-full border border-sp-border bg-sp-surface px-4 text-xs font-bold text-sp-near-white transition-colors hover:bg-sp-hover sm:px-5"
          href="/auth/spotify/login"
        >
          ورود به جمع <IconArrowLeft size={16} />
        </Link>
      </nav>
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-5 pt-10 pb-16 sm:px-8 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pt-0 lg:pb-24">
        <section className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sp-border bg-sp-surface/70 px-3 py-2 text-xs font-bold text-sp-green sm:text-xs">
            <span className="size-2 shrink-0 rounded-full bg-sp-green shadow-sp-brand" />
            جمع فارسی‌زبان‌هایی که اسپاتیفای گوش می‌دهند
          </div>
          <h1 className="mt-7 text-4xl leading-[1.35] font-black tracking-tight sm:text-5xl xl:text-[3.5rem]">
            کسی را پیدا کن که
            <span className="mt-1 block text-sp-green">مثل تو گوش می‌دهد.</span>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-8 text-sp-secondary sm:text-base">
            سایپوتیفای با هنرمندهای مشترک و فعالیت اخیر، شنونده‌های هم‌سلیقه‌ات
            را پیدا می‌کند. آهنگ اینجا فقط بهانهٔ شروع یه دوستی خوبه.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link className="sp-primary h-13 px-7" href="/auth/spotify/login">
              <IconWaveform size={20} /> ورود با اسپاتیفای{" "}
              <IconArrowLeft size={16} />
            </Link>
            <a
              href="#how"
              className="inline-flex h-13 items-center justify-center rounded-full px-6 text-sm font-bold text-sp-near-white transition-colors hover:bg-sp-surface-mid"
            >
              چطور کار می‌کند؟
            </a>
          </div>
          <p className="mt-4 text-xs leading-5 text-sp-secondary">
            این نسخه نمایشی است؛ با حساب اسپاتیفای وارد می‌شوی، اما پیشنهادها و
            آهنگ‌ها هنوز نمونه‌اند.
          </p>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-sp-secondary">
            {[
              "پیشنهاد بر اساس سلیقه",
              "شنونده‌های فعال",
              "بدون شلوغی و غریبه‌بازی",
            ].map((text) => (
              <span key={text} className="inline-flex items-center gap-2">
                <IconCheck size={16} className="text-sp-green" />
                {text}
              </span>
            ))}
          </div>
        </section>
        <Preview />
      </div>
      <section
        id="how"
        className="relative mx-auto grid max-w-[1200px] gap-3 border-t border-sp-border px-5 py-10 sm:grid-cols-3 sm:px-8"
      >
        {steps.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4 p-3">
            <span className="sp-symbol size-11 rounded-2xl">
              <Icon size={20} />
            </span>
            <div>
              <h2 className="text-sm font-extrabold">{title}</h2>
              <p className="mt-1 text-xs leading-5 text-sp-secondary">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

function Preview() {
  const [featured, next] = [...listeners].sort((a, b) => b.match - a.match);
  if (!featured) return null;
  return (
    <section className="relative mx-auto w-full min-w-0 max-w-[560px]">
      <div
        aria-hidden="true"
        className="absolute -inset-8 rounded-[3rem] bg-sp-green/5 blur-2xl"
      />
      <div className="sp-panel sp-feature relative rounded-[2rem] p-4 sm:p-6">
        <div className="flex items-center justify-between px-1 pt-1 pb-5">
          <div>
            <p className="text-xs font-bold text-sp-green">پیشنهادهای امروز</p>
            <p className="mt-1 text-xs text-sp-secondary">
              بر اساس سلیقه و فعالیت تو
            </p>
          </div>
          <span className="sp-symbol size-10 rounded-2xl">
            <IconSparkles size={20} />
          </span>
        </div>
        <FeaturedListener listener={featured} preview />
        {next && (
          <Link
            href={profileHref(next.user)}
            className="relative mx-3 -mt-1 flex items-center gap-3 rounded-b-3xl border border-t-0 border-sp-border bg-sp-surface/60 p-4 hover:bg-sp-hover sm:mx-6"
          >
            <UserAvatar user={next.user} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold">{next.user.displayName}</p>
              <p className="mt-1 truncate text-xs text-sp-secondary">
                <bdi>{next.artists[0]}</bdi> و {fa(next.artists.length - 1)}{" "}
                هنرمند مشترک دیگر
              </p>
            </div>
            <span className="text-xs font-extrabold text-sp-green">
              {fa(next.match)}٪
            </span>
          </Link>
        )}
      </div>
      <div className="pointer-events-none absolute -start-3 -bottom-5 flex items-center gap-3 rounded-2xl border border-sp-border bg-sp-popover px-4 py-3 shadow-2xl sm:-start-7">
        <span className="sp-symbol size-9">
          <FriendsIcon size={16} />
        </span>
        <div>
          <p className="text-xs font-extrabold">یه جمع تازه</p>
          <p className="mt-0.5 text-xs text-sp-secondary">
            با یه آهنگ مشترک شروع می‌شه
          </p>
        </div>
      </div>
    </section>
  );
}
