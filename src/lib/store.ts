"use client";

import { useSyncExternalStore } from "react";
import { CURRENT_USER_ID, DEFAULT_ME, SEED_FOLLOWING, SEED_LIKED, SEED_MY_FOLLOWING, USERS, seedPosts } from "./mock-data";
import type { Post, Track, User } from "./types";

/**
 * A tiny client store for the MVP: posts, likes and the current user's profile, saved to
 * localStorage so the demo survives refreshes. Swap the action bodies for API calls later;
 * components only use the hooks and actions below.
 */

interface State {
  /** False during server render and hydration; components show skeletons until it flips. */
  hydrated: boolean;
  me: User;
  /** Spotify account id that seeded `me`, so local profile edits survive reloads. */
  spotifyId: string | null;
  posts: Post[];
  liked: string[];
  /** User ids the current user follows. */
  following: string[];
}

interface Persisted {
  version: 1;
  me: User;
  /** Optional so data saved before Spotify login existed still loads. */
  spotifyId?: string;
  posts: Post[];
  liked: string[];
  /** Optional so data saved before follows existed still loads. */
  following?: string[];
}

const STORAGE_KEY = "sapotify:v1";

// Rendered on the server and during hydration. Nothing time-based is shown while hydrated is false,
// so the fixed date here never reaches the screen.
const SERVER_STATE: State = {
  hydrated: false,
  me: DEFAULT_ME,
  spotifyId: null,
  posts: seedPosts(0),
  liked: SEED_LIKED,
  following: SEED_MY_FOLLOWING,
};

let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Persisted;
      if (saved.version === 1) {
        return {
          hydrated: true,
          me: saved.me,
          spotifyId: saved.spotifyId ?? null,
          posts: saved.posts,
          liked: saved.liked,
          following: saved.following ?? [],
        };
      }
    }
  } catch {
    // Corrupt or blocked storage: fall back to fresh seed data.
  }
  return {
    hydrated: true,
    me: DEFAULT_ME,
    spotifyId: null,
    posts: seedPosts(Date.now()),
    liked: SEED_LIKED,
    following: SEED_MY_FOLLOWING,
  };
}

function getState(): State {
  state ??= load();
  return state;
}

/** Saves and notifies. Returns false if the browser refused to store it (e.g. quota exceeded). */
function setState(next: State): boolean {
  let saved = true;
  try {
    const persisted: Persisted = {
      version: 1,
      me: next.me,
      spotifyId: next.spotifyId ?? undefined,
      posts: next.posts,
      liked: next.liked,
      following: next.following,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    saved = false;
  }
  state = next;
  listeners.forEach((l) => l());
  return saved;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other open tabs in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(getState()),
    () => select(SERVER_STATE),
  );
}

// ---------- Selectors ----------

export function useHydrated() {
  return useStore((s) => s.hydrated);
}

export function useMe() {
  return useStore((s) => s.me);
}

export function usePosts() {
  return useStore((s) => s.posts);
}

export function useLiked() {
  return useStore((s) => s.liked);
}

export function useIsFollowing(userId: string) {
  return useStore((s) => s.following.includes(userId));
}

const NO_IDS: string[] = [];

/**
 * The users someone follows: the current user's live list, or the sample list for anyone else.
 * Only app users resolve here — followed artists from Spotify are never part of this list.
 */
export function useFollowingOf(userId: string): User[] {
  const ids = useStore((s) => (userId === CURRENT_USER_ID ? s.following : (SEED_FOLLOWING[userId] ?? NO_IDS)));
  const users = useUsers();
  return ids.flatMap((id) => users.find((u) => u.id === id) ?? []);
}

/** All users, with the current user's live (editable) profile. */
export function useUsers(): User[] {
  const me = useMe();
  return [me, ...USERS];
}

export function findUser(users: User[], id: string) {
  return users.find((u) => u.id === id);
}

export function likesFor(post: Post, liked: readonly string[]) {
  return post.likeCount + (liked.includes(post.id) ? 1 : 0);
}

export function isMe(userId: string) {
  return userId === CURRENT_USER_ID;
}

// ---------- Actions ----------

/**
 * Seeds the current user from the signed-in Spotify account. Runs once per Spotify account,
 * so later edits to the display name or avatar made in the profile dialog are kept.
 */
export function syncSpotifyUser(user: { id: string; displayName: string; image?: string }) {
  const s = getState();
  if (s.spotifyId === user.id) return;
  setState({
    ...s,
    spotifyId: user.id,
    me: {
      ...s.me,
      username: user.id,
      displayName: user.displayName,
      avatar: user.image,
      bio: "",
    },
  });
}

/** Returns the new liked state. */
export function toggleLike(postId: string): boolean {
  const s = getState();
  const liked = s.liked.includes(postId);
  setState({ ...s, liked: liked ? s.liked.filter((id) => id !== postId) : [...s.liked, postId] });
  return !liked;
}

/** Returns the new following state for that user. */
export function toggleFollow(userId: string): boolean {
  const s = getState();
  const following = s.following.includes(userId);
  setState({
    ...s,
    following: following ? s.following.filter((id) => id !== userId) : [...s.following, userId],
  });
  return !following;
}

export function publishPost(track: Track, caption: string): Post {
  const s = getState();
  const post: Post = {
    id: `p-${Date.now().toString(36)}`,
    userId: CURRENT_USER_ID,
    track,
    caption: caption.trim(),
    createdAt: new Date().toISOString(),
    likeCount: 0,
  };
  setState({ ...s, posts: [post, ...s.posts] });
  return post;
}

/** Removes a post and returns a function that puts it back where it was. */
export function deletePost(postId: string): () => void {
  const s = getState();
  const index = s.posts.findIndex((p) => p.id === postId);
  if (index === -1) return () => {};
  const post = s.posts[index];
  setState({ ...s, posts: s.posts.filter((p) => p.id !== postId) });
  return () => {
    const now = getState();
    if (now.posts.some((p) => p.id === postId)) return;
    const posts = [...now.posts];
    posts.splice(Math.min(index, posts.length), 0, post);
    setState({ ...now, posts });
  };
}

/** Returns false if the profile could not be saved (usually an avatar too big for localStorage). */
export function updateProfile(patch: Pick<User, "displayName" | "bio" | "avatar">): boolean {
  const s = getState();
  const next = { ...s, me: { ...s.me, ...patch } };
  const saved = setState(next);
  if (!saved) setState(s);
  return saved;
}
