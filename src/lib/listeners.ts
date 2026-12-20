import { SEED_POSTS, USERS } from "./mock-data";
import { fa } from "./format";

// Sample listening activity, separate from what each user has posted to the feed.
const suggestions = [
  { id: "u-negar", match: 94, artists: ["Radiohead", "Coldplay", "همایون شجریان"], genre: "آلترناتیو راک", trackId: "t-radiohead-nosurprises", minutes: 12, daysJoined: 22, online: true },
  { id: "u-melika", match: 86, artists: ["Billie Eilish", "Coldplay", "Lana Del Rey"], genre: "پاپ", trackId: "t-billie-birds", minutes: 120, daysJoined: 3, online: false },
  { id: "u-kaveh", match: 89, artists: ["Radiohead", "Pink Floyd", "شایع"], genre: "راک، رپ فارسی", trackId: "t-weeknd-blinding", minutes: 47, daysJoined: 32, online: true },
  { id: "u-parastoo", match: 78, artists: ["محسن یگانه", "Hans Zimmer", "ابی"], genre: "موسیقی فیلم، پاپ", trackId: "t-yegane-ghol", minutes: 300, daysJoined: 1, online: true },
  { id: "u-saman", match: 83, artists: ["Radiohead", "Anathema", "Coldplay"], genre: "راک", trackId: "t-radiohead-nosurprises", minutes: 180, daysJoined: 12, online: false },
];

export const listeners = suggestions.flatMap(({ id, trackId, minutes, ...details }) => {
  const user = USERS.find((u) => u.id === id);
  const track = SEED_POSTS.find((p) => p.track.id === trackId)?.track;
  if (!user || !track) return [];
  const lastActive = minutes < 60 ? `${fa(minutes)} دقیقه پیش` : `${fa(Math.round(minutes / 60))} ساعت پیش`;
  return [{ user, track, minutes, lastActive, ...details }];
});

export type Listener = (typeof listeners)[number];
