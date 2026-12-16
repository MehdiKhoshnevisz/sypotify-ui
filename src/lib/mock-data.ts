import type { Album, Post, Track, User } from "./types";

// Spotify search links always resolve, so mock tracks open something real without guessing track ids.
export function spotifySearchUrl(artist: string, title: string) {
  return `https://open.spotify.com/search/${encodeURIComponent(`${artist} ${title}`)}`;
}

function track(
  id: string,
  title: string,
  artist: string,
  album: string,
  cover?: string,
): Track {
  return {
    id,
    title,
    artist,
    album,
    cover: cover ? `/landing/${cover}` : undefined,
    spotifyUrl: spotifySearchUrl(artist, title),
  };
}

export const CURRENT_USER_ID = "me";

export const DEFAULT_ME: User = {
  id: CURRENT_USER_ID,
  username: "arman.r",
  displayName: "آرمان رضایی",
  bio: "شب‌ها با هدفون، روزها با پلی‌لیست. از چاوشی تا ریدیوهد.",
};

export const USERS: User[] = [
  {
    id: "u-negar",
    username: "negar.music",
    displayName: "نگار",
    bio: "پیانو می‌زنم و دنبال آهنگ‌هایی‌ام که آدمو یاد یه جای خاص بندازه.",
  },
  {
    id: "u-kaveh",
    username: "kaveh_k",
    displayName: "کاوه کریمی",
    bio: "راک دهه نود، رپ فارسی و هر چیزی که بلند پخش بشه.",
  },
  {
    id: "u-melika",
    username: "melika.plays",
    displayName: "ملیکا",
    bio: "آوازِ ایرانی دوست دارم، ولی بیلی آیلیش رو هم ول نمی‌کنم.",
  },
  {
    id: "u-saman",
    username: "saman.beats",
    displayName: "سامان",
    bio: "تهیه‌کننده‌ی آماتور. هر هفته یه آهنگ قدیمی رو دوباره کشف می‌کنم.",
  },
  {
    id: "u-parastoo",
    username: "parastoo",
    displayName: "پرستو احمدی",
    bio: "موسیقی فیلم، پاپ قدیمی، و رانندگی شبانه.",
  },
];

interface SeedPost {
  id: string;
  userId: string;
  track: Track;
  caption: string;
  /** Minutes before the first visit. Turned into a real date on first load. */
  minutesAgo: number;
  likeCount: number;
}

export const SEED_POSTS: SeedPost[] = [
  {
    id: "p-1",
    userId: "u-negar",
    track: track("t-chavoshi-amir", "امیر بی‌گزند", "محسن چاوشی", "امیر بی‌گزند"),
    caption: "صدای چاوشی روی شعر مولانا… هر بار یه چیز تازه می‌شنوم.",
    minutesAgo: 12,
    likeCount: 48,
  },
  {
    id: "p-2",
    userId: "u-kaveh",
    track: track("t-weeknd-blinding", "Blinding Lights", "The Weeknd", "After Hours", "theweekend.jpeg"),
    caption: "هنوزم وقتی شروع می‌شه صدای ماشینو بیشتر می‌کنم.",
    minutesAgo: 47,
    likeCount: 132,
  },
  {
    id: "p-3",
    userId: "u-melika",
    track: track("t-shajarian-chera", "چرا رفتی", "همایون شجریان", "چرا رفتی"),
    caption: "",
    minutesAgo: 95,
    likeCount: 76,
  },
  {
    id: "p-4",
    userId: "u-saman",
    track: track("t-radiohead-nosurprises", "No Surprises", "Radiohead", "OK Computer", "radiohead.jpeg"),
    caption: "آرام‌ترین آهنگ ناراحت دنیا.",
    minutesAgo: 180,
    likeCount: 91,
  },
  {
    id: "p-5",
    userId: "u-parastoo",
    track: track("t-yegane-ghol", "بهت قول می‌دم", "محسن یگانه", "بهت قول می‌دم", "mohsen-yegane.jpeg"),
    caption: "برای همه‌ی اونایی که این روزا دلشون تنگه.",
    minutesAgo: 320,
    likeCount: 64,
  },
  {
    id: "p-6",
    userId: "u-melika",
    track: track("t-billie-birds", "BIRDS OF A FEATHER", "Billie Eilish", "HIT ME HARD AND SOFT", "billie-eilish.jpeg"),
    caption: "از وقتی این آلبوم اومده از پلی‌لیستم بیرون نرفته.",
    minutesAgo: 600,
    likeCount: 158,
  },
  {
    id: "p-7",
    userId: "u-kaveh",
    track: track("t-shayea-khodahafez", "خداحافظ", "شایع", "خداحافظ"),
    caption: "رپ فارسی با این حال‌وهوا کم داریم.",
    minutesAgo: 900,
    likeCount: 39,
  },
  {
    id: "p-8",
    userId: CURRENT_USER_ID,
    track: track("t-arctic-dowanna", "Do I Wanna Know?", "Arctic Monkeys", "AM"),
    caption: "اون ریف اول آهنگ… کافیه.",
    minutesAgo: 1440,
    likeCount: 27,
  },
  {
    id: "p-9",
    userId: "u-negar",
    track: track("t-coldplay-yellow", "Yellow", "Coldplay", "Parachutes", "coldplay.jpeg"),
    caption: "اولین آهنگی که باهاش گیتار یاد گرفتم.",
    minutesAgo: 2100,
    likeCount: 85,
  },
  {
    id: "p-10",
    userId: "u-saman",
    track: track("t-hayede-saghf", "سقف", "هایده", "سقف", "hayede.jpeg"),
    caption: "صدایی که هیچ‌وقت قدیمی نمی‌شه.",
    minutesAgo: 2900,
    likeCount: 103,
  },
  {
    id: "p-11",
    userId: CURRENT_USER_ID,
    track: track("t-ebi-shabzadeh", "شب‌زده", "ابی", "شب‌زده", "ebi.jpeg"),
    caption: "",
    minutesAgo: 4300,
    likeCount: 58,
  },
  {
    id: "p-12",
    userId: "u-parastoo",
    track: track("t-zimmer-time", "Time", "Hans Zimmer", "Inception", "hans-zimmer.jpeg"),
    caption: "برای وقتایی که باید تمرکز کنم.",
    minutesAgo: 5800,
    likeCount: 71,
  },
];

/** Posts the current user has liked on first visit, so the feed doesn't start blank. */
export const SEED_LIKED = ["p-2", "p-6"];

/** Who the current user follows on a fresh visit. */
export const SEED_MY_FOLLOWING = ["u-negar", "u-kaveh"];

/** Who each sample user follows. Fixed in the MVP; comes from the API later. */
export const SEED_FOLLOWING: Record<string, string[]> = {
  "u-negar": ["u-melika", "u-parastoo", CURRENT_USER_ID],
  "u-kaveh": ["u-saman", CURRENT_USER_ID],
  "u-melika": ["u-negar", "u-parastoo"],
  "u-saman": ["u-kaveh", "u-negar", "u-melika"],
  "u-parastoo": [],
};

/**
 * Tracks the share dialog can "find" for a pasted link while there is no Spotify API.
 * `sampleId` entries are offered as one-click sample links in the dialog.
 */
export const CATALOG: (Track & { sampleId?: string })[] = [
  { ...track("t-adele-someone", "Someone Like You", "Adele", "21", "adele.jpeg"), sampleId: "4kflIGfjdZJW4ot2ioixTB" },
  { ...track("t-behnam-khoshbakhtam", "خوشبختم", "بهنام بانی", "خوشبختم", "behnam-bani.jpeg"), sampleId: "1mXVgsBdtIVeCLJnSnmtdV" },
  { ...track("t-lana-summertime", "Summertime Sadness", "Lana Del Rey", "Born To Die", "lana-del-ray.jpeg"), sampleId: "1Ist6PR2BZR3n2z2Y5R6S1" },
  track("t-pinkfloyd-wish", "Wish You Were Here", "Pink Floyd", "Wish You Were Here", "pink-floyd.jpeg"),
  track("t-shadmehr-ghadimiha", "قدیمی‌ها", "شادمهر عقیلی", "قدیمی‌ها", "shadmehr.jpeg"),
  track("t-dua-levitating", "Levitating", "Dua Lipa", "Future Nostalgia", "dua-lipa.jpeg"),
  track("t-anathema-untouchable", "Untouchable, Part 1", "Anathema", "Weather Systems", "anathema.jpeg"),
  track("t-archive-again", "Again", "Archive", "You All Look the Same to Me", "archive.jpeg"),
  track("t-drake-hotline", "Hotline Bling", "Drake", "Views", "drake.jpeg"),
  track("t-ghomeyshi-ghesse", "قصه‌ی عشق", "سیاوش قمیشی", "قصه‌ی عشق", "ghomeyshi.jpg"),
];

/** A short intro used in the context panel. */
export const BRAND_MESSAGE = "اینجا موسیقی ما رو به هم وصل می‌کنه.";

export function seedPosts(now: number): Post[] {
  return SEED_POSTS.map(({ minutesAgo, ...post }) => ({
    ...post,
    createdAt: new Date(now - minutesAgo * 60_000).toISOString(),
  }));
}

function album(
  id: string,
  title: string,
  artist: string,
  year: number,
  trackCount: number,
  cover?: string,
): Album {
  return {
    id,
    title,
    artist,
    year,
    trackCount,
    cover: cover ? `/landing/${cover}` : undefined,
    spotifyUrl: spotifySearchUrl(artist, title),
  };
}

/** The signed-in user's albums. Placeholder data until the Spotify API is connected. */
export const MY_ALBUMS: Album[] = [
  album("al-adele-21", "21", "Adele", 2011, 11, "adele.jpeg"),
  album("al-lana-born", "Born To Die", "Lana Del Rey", 2012, 12, "lana-del-ray.jpeg"),
  album("al-weeknd-afterhours", "After Hours", "The Weeknd", 2020, 14, "theweekend.jpeg"),
  album("al-radiohead-okc", "OK Computer", "Radiohead", 1997, 12, "radiohead.jpeg"),
  album("al-billie-hmhas", "HIT ME HARD AND SOFT", "Billie Eilish", 2024, 10, "billie-eilish.jpeg"),
  album("al-yegane-bahtGhol", "بهت قول می‌دم", "محسن یگانه", 2019, 9, "mohsen-yegane.jpeg"),
  album("al-behnam-khoshbakhtam", "خوشبختم", "بهنام بانی", 2016, 8, "behnam-bani.jpeg"),
  album("al-pinkfloyd-wywh", "Wish You Were Here", "Pink Floyd", 1975, 5, "pink-floyd.jpeg"),
  album("al-shajarian-chera", "چرا رفتی", "همایون شجریان", 1989, 7),
  album("al-dua-futurenostalgia", "Future Nostalgia", "Dua Lipa", 2020, 11, "dua-lipa.jpeg"),
  album("al-anathema-ws", "Weather Systems", "Anathema", 2012, 10, "anathema.jpeg"),
  album("al-shadmehr-ghadimiha", "قدیمی‌ها", "شادمهر عقیلی", 2015, 10, "shadmehr.jpeg"),
];
