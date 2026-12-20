"use client";

import { useState } from "react";
import { IconSearch, IconSparkles } from "@kashi-ui/icons/react";
import { cn, fa } from "@/lib/format";
import { listeners } from "@/lib/listeners";
import { FeaturedListener, ListenerCard } from "./listener-card";

const filters = ["برای تو", "هم‌سلیقه‌ترین‌ها", "فعال این هفته", "تازه‌واردها"] as const;

function normalize(value: string) {
  return value.trim().toLowerCase().replaceAll("ي", "ی").replaceAll("ك", "ک").replaceAll("‌", "");
}

export function Discovery() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>(filters[0]);
  const term = normalize(query);
  const results = listeners.filter(({ user, artists, genre, track }) =>
    [user.displayName, `@${user.username}`, ...artists, genre, track.artist].some((text) => normalize(text).includes(term)),
  );
  if (filter === "هم‌سلیقه‌ترین‌ها") results.sort((a, b) => b.match - a.match);
  if (filter === "فعال این هفته") results.sort((a, b) => a.minutes - b.minutes);
  if (filter === "تازه‌واردها") results.sort((a, b) => a.daysJoined - b.daysJoined);
  const [featured, ...others] = results;

  return (
    <div className="min-w-0">
      <header>
        <div className="sp-label"><IconSparkles size={16} /> جمعِ حالِ خوبِ موسیقی</div>
        <h1 className="mt-3 text-2xl leading-[1.25] font-black sm:text-3xl">شنونده‌ای پیدا کن که حال‌وهوایت را می‌فهمد.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-sp-secondary">بر اساس هنرمندهای مشترک و فعالیت اخیر، آدم‌هایی را پیشنهاد می‌کنیم که ارزش شنیدن و شناختنشان را دارند.</p>
      </header>
      <label className="relative mt-6 block">
        <IconSearch size={20} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-sp-secondary" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="جستجوی دوست بر اساس نام، هنرمند یا ژانر" placeholder="جستجو بر اساس نام، هنرمند یا ژانر…" className="h-13 w-full rounded-2xl border border-sp-border bg-sp-surface ps-12 pe-4 text-sm placeholder:text-sp-secondary focus:border-sp-green focus:ring-2 focus:ring-sp-green/30 focus:outline-none" />
      </label>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {filters.map((option) => (
          <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} className={cn("h-9 shrink-0 rounded-full px-4 text-xs font-bold transition-colors focus-visible:-outline-offset-2", filter === option ? "bg-sp-green text-sp-on-green" : "border border-sp-border bg-sp-surface text-sp-secondary hover:bg-sp-hover hover:text-sp-white")}>
            {option}
          </button>
        ))}
      </div>
      <section className="mt-5">
        <p className="sr-only" role="status">{fa(results.length)} شنونده</p>
        {featured ? <FeaturedListener listener={featured} /> : (
          <div className="sp-panel p-10 text-center">
            <p className="font-bold">شنونده‌ای پیدا نشد.</p>
            <button type="button" className="mt-3 text-sm text-sp-green" onClick={() => setQuery("")}>پاک کردن جستجو</button>
          </div>
        )}
        {others.length > 0 && (
          <div className="mt-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold">بقیهٔ پیشنهادها</h2>
              <span className="text-xs text-sp-secondary">{fa(others.length)} شنوندهٔ دیگر</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {others.map((listener) => <ListenerCard key={listener.user.id} listener={listener} />)}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
