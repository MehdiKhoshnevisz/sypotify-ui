import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import { Button } from "@kashi-ui/react";

// Fisher–Yates shuffle, returning a new array.
function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Every image in public/landing. Add a filename here when a new image is dropped into that folder.
const LANDING_IMAGES = [
  "adele.jpeg",
  "anathema.jpeg",
  "archive.jpeg",
  "ariana-grande.jpeg",
  "bahram.jpeg",
  "behnam-bani.jpeg",
  "billie-eilish.jpeg",
  "coldplay.jpeg",
  "dorcci.jpeg",
  "drake.jpeg",
  "dua-lipa.jpeg",
  "ebi.jpeg",
  "ghomeyshi.jpg",
  "hayede.jpeg",
  "lana-del-ray.jpeg",
  "mohsen-yegane.jpeg",
  "park.jpeg",
  "pink-floyd.jpeg",
  "pishro.jpeg",
  "radiohead.jpeg",
  "shadmehr.jpeg",
  "sorena.jpg",
  "theweekend.jpeg",
  "yas.jpeg",
  "zedbazi.jpeg",
  "tataloo.jpeg",
  "rammstein.jpeg",
  "hans-zimmer.jpeg",
  "aaron.jpeg",
  "anima.jpeg",
  "crows-in-the-rain.jpeg",
];

// Speeds (seconds per loop) for each row. Shuffled on every request so the rows feel different each refresh.
// 11 rows: enough for the tilted wall to cover a full desktop screen corner to corner.
const ROW_DURATIONS = [40, 46, 36, 50, 42, 38, 44, 48, 34, 52, 45];

// Larger than the visible panel so the rotated, swaying wall never shows empty edges.
const TILES_PER_ROW = 7;

// The tile wall is randomised per request, so it lives in its own async component behind <Suspense>.
// That keeps the rest of the page prerendered while this part streams in on each visit.
async function TileWall() {
  // Opt into per-request rendering so the shuffle below changes on every refresh instead of being baked in at build time.
  await connection();
  const images = shuffle(LANDING_IMAGES);
  const durations = shuffle(ROW_DURATIONS);

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex scale-110 -rotate-[24deg] flex-col gap-1">
        {durations.map((duration, rowIndex) => (
          <div key={rowIndex} className="flex">
            <div
              className="landing-track landing-track-right flex w-max"
              style={{ animationDuration: `${duration}s` }}
            >
              {/* Four identical copies; the animation moves exactly one copy's width, so the loop is seamless and the screen stays full. */}
              {[0, 1, 2, 3].map((copy) => (
                <div key={copy} className="flex shrink-0 gap-1 pe-1">
                  {Array.from({ length: TILES_PER_ROW }, (_, tileIndex) => {
                    const slot = rowIndex * TILES_PER_ROW + tileIndex;
                    // Walk the list across the whole wall so every image shows up; wrap when it runs out.
                    const image = images[slot % images.length];
                    return (
                      <div
                        key={tileIndex}
                        className="relative size-28 shrink-0 overflow-hidden bg-sp-card lg:size-40"
                      >
                        <Image
                          src={`/landing/${image}`}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 200px, 112px"
                          className="object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    // Under dir="rtl" the first flex child sits on the right, so the content column comes first in the DOM.
    // The tile wall is a full-page background behind it on every screen size.
    <div className="relative flex min-h-dvh w-full bg-sp-base text-sp-white">
      {/* Above the tile wall. On desktop it is a dark glass panel that blurs the wall behind it. */}
      <main className="relative z-10 flex w-full flex-col justify-center px-6 lg:w-1/2 lg:border-e lg:border-white/10 lg:bg-sp-base/90 lg:px-16 lg:backdrop-blur-2xl">
        <div className="mx-auto flex w-full max-w-md flex-col gap-8">
          <div className="flex items-center gap-2 self-start">
            {/* Logo slot: add the Spotify icon here later. */}
            <span className="landing-blink w-2 h-2 rounded-full bg-sp-green"></span>
            <span className="text-lg font-bold">سایپوتیفای</span>
          </div>

          <div className="flex flex-col gap-6">
            <h1 className="text-3xl font-bold leading-tight lg:text-5xl">
              اینجا موسیقی ما رو به هم وصل می‌کنه.
            </h1>
            <p className="text-sm leading-normal text-sp-secondary lg:text-base">
              موسیقی گوش کن، سلیقه‌تو به اشتراک بذار و آدم‌های جدید پیدا کن.
              اینجا جمع فارسی‌زبون شنونده‌های اسپاتیفایه.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <Button
              variant="primary"
              size="xl"
              shape="pill"
              block
              // No auth in the MVP: this enters the app with the sample account.
              href="/home"
              iconEnd={
                // Icon slot: add the Spotify icon here later.
                <span aria-hidden="true" className="size-6" />
              }
            >
              ورود با اسپاتیفای
            </Button>
            <p className="text-center text-xs leading-normal text-sp-secondary">
              این نسخهٔ نمایشیه؛ فعلاً با یه حساب نمونه وارد می‌شی و به
              اسپاتیفای وصل نمی‌شه.
            </p>
          </div>
        </div>
      </main>

      <section
        aria-hidden="true"
        className="group/wall absolute inset-0 overflow-hidden bg-sp-base"
      >
        <Suspense fallback={null}>
          <TileWall />
        </Suspense>
        {/* Desktop: a Spotify-green tint over the whole wall. It fades out while the cursor is over the wall. */}
        <div className="pointer-events-none absolute inset-0 hidden transition-opacity duration-500 ease-out lg:block" />
        {/* Dark overlay so the text stays readable over the wall on mobile. */}
        <div className="absolute inset-0 bg-sp-base/90 lg:hidden" />
      </section>
    </div>
  );
}
