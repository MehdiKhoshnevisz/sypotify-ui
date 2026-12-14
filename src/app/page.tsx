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

// Display names shown on hover. Anything not listed is derived from the filename ("pink-floyd.jpeg" -> "Pink Floyd").
const ARTIST_NAMES: Record<string, string> = {
  "theweekend.jpeg": "The Weeknd",
  "lana-del-ray.jpeg": "Lana Del Rey",
  "park.jpeg": "Linkin Park",
};

function artistName(file: string): string {
  return (
    ARTIST_NAMES[file] ??
    file
      .replace(/\.[^.]+$/, "")
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

// Speeds (seconds per loop) for each row. Shuffled on every request so the rows feel different each refresh.
const ROW_DURATIONS = [40, 46, 36, 50, 42, 38, 44];

// Larger than the visible panel so the rotated, swaying wall never shows empty edges.
const TILES_PER_ROW = 7;

// Bottom-half colours for the "This Is" hover cover. Light enough for black text on top.
const COVER_COLORS = [
  "#f59bd6", // pink
  "#ffd23f", // yellow
  "#7fd8ff", // sky blue
  "#1ed760", // spotify green
  "#ff9e5e", // orange
  "#b9a3ff", // lavender
  "#ff7a7a", // coral
  "#9ef0c9", // mint
];

export default async function Home() {
  // Opt into per-request rendering so the shuffle below changes on every refresh instead of being baked in at build time.
  await connection();
  const images = shuffle(LANDING_IMAGES);
  const durations = shuffle(ROW_DURATIONS);
  // One colour per tile slot, so the three copies of a row show the same cover colour for the same artist.
  const coverColors = Array.from(
    { length: durations.length * TILES_PER_ROW },
    () => COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)],
  );

  return (
    // Under dir="rtl" the first flex child sits on the right, so the content comes first in the DOM
    // and the decorative tile wall comes second (on the left).
    <div className="relative flex min-h-dvh w-full bg-sp-base text-sp-white">
      {/* Above the tile wall on mobile, where the wall is the background. */}
      <main className="relative z-10 flex w-full flex-col justify-center px-6 lg:w-1/2 lg:px-16">
        <div className="mx-auto flex w-full max-w-md flex-col gap-8">
          <div className="flex items-center gap-2 self-start">
            {/* Logo slot: add the Spotify icon here later. */}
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
        className="absolute inset-0 overflow-hidden bg-sp-base lg:relative lg:inset-auto lg:w-1/2"
      >
        <div className="absolute inset-0 flex items-center justify-center">
          {/* group/wall: hovering anywhere on the wall dims every tile except the one under the cursor. */}
          <div className="group/wall flex scale-110 -rotate-[14deg] flex-col gap-1">
            {durations.map((duration, rowIndex) => (
              // Raise the hovered row so its enlarged tile draws over the neighbouring rows.
              <div key={rowIndex} className="relative flex lg:hover:z-10">
                <div
                  className={`landing-track flex w-max ${
                    // Rows alternate like trains on parallel tracks: 1st left, 2nd right, and so on.
                    rowIndex % 2 === 0
                      ? "landing-track-left"
                      : "landing-track-right"
                  }`}
                  style={{ animationDuration: `${duration}s` }}
                >
                  {/* Three identical copies, centered; the animation moves exactly one copy's width, so the loop is seamless and the panel stays full. */}
                  {[0, 1, 2].map((copy) => (
                    <div key={copy} className="flex shrink-0 gap-1 pe-1">
                      {Array.from({ length: TILES_PER_ROW }, (_, tileIndex) => {
                        const slot = rowIndex * TILES_PER_ROW + tileIndex;
                        // Walk the list across the whole wall so every image shows up; wrap when it runs out.
                        const image = images[slot % images.length];
                        const src = `/landing/${image}`;
                        return (
                          // Desktop hover: the tile lifts, turns upright (undoing the wall's -14deg tilt) and
                          // flips into a Spotify "This Is" cover; the rest of the wall fades to grey.
                          <div
                            key={tileIndex}
                            className="group/tile relative size-28 shrink-0 overflow-hidden bg-sp-card transition duration-300 ease-out lg:size-40 lg:group-hover/wall:opacity-40 lg:group-hover/wall:grayscale lg:hover:z-10 lg:hover:scale-125 lg:hover:rotate-[14deg] lg:hover:rounded-sp-sm lg:hover:opacity-100! lg:hover:shadow-2xl lg:hover:shadow-black/70 lg:hover:grayscale-0!"
                          >
                            <Image
                              src={src}
                              alt=""
                              fill
                              sizes="(min-width: 1024px) 200px, 112px"
                              className="object-cover"
                            />
                            {/* "This Is" cover: white top half, random colour bottom half, photo in the middle. */}
                            <div
                              dir="ltr"
                              className="pointer-events-none absolute inset-0 hidden flex-col items-center justify-between px-2 pt-2 pb-2 opacity-0 transition-opacity duration-300 lg:flex lg:group-hover/tile:opacity-100"
                              style={{
                                background: `linear-gradient(to bottom, #fff 50%, ${coverColors[slot]} 50%)`,
                              }}
                            >
                              <span className="text-base font-black leading-none tracking-tight text-black">
                                THIS IS
                              </span>
                              <div className="relative aspect-square w-[58%] scale-90 transition-transform duration-500 ease-out lg:group-hover/tile:scale-100">
                                <Image
                                  src={src}
                                  alt=""
                                  fill
                                  sizes="(min-width: 1024px) 200px, 112px"
                                  className="object-cover rounded"
                                />
                              </div>
                              <span className="line-clamp-1 text-center text-sm font-black leading-tight tracking-tight text-black">
                                {artistName(image)}
                              </span>
                            </div>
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
        {/* Dark overlay so the text stays readable over the wall on mobile. */}
        <div className="absolute inset-0 bg-sp-base/80 lg:hidden" />
      </section>
    </div>
  );
}
