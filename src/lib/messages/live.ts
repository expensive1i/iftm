import {
  call,
  listConversations,
  type ChatMessage,
  type Conversation,
} from "@/lib/api";
import type { Person } from "@/lib/dashboard/sample";
import { toPersonLite } from "@/lib/people/live";

/*
 * Your private messages, from the API. The list of chats is kept here
 * once for the whole app (the Messages page and the red count in the
 * menu read the same copy) and read again every half minute while
 * something shows it.
 *
 * The API doesn't say what you've read, so this device remembers the
 * newest message you saw in each chat.
 */

export type Msg = {
  id: number;
  mine: boolean;
  text: string;
  /** "09:12", "Mon", "12 Nov": as the API words it. */
  time: string;
  /** On its way; it has no real id yet. */
  sending?: boolean;
};

export type Chat = {
  id: number;
  with: Person & { id: number };
  last?: Msg;
};

export const toMsg = (m: ChatMessage, me?: number): Msg => ({
  id: m.id,
  mine: m.sender_user_id != null && m.sender_user_id === me,
  text: m.content || m.message,
  time: m.created_time_for_humans ?? "",
});

/** The person on the other side; you, for a chat with yourself. */
const other = (c: Conversation, me?: number) =>
  c.participants.find((p) => p.id !== me) ?? c.participants[0];

export function toChat(c: Conversation, me?: number): Chat | undefined {
  const them = other(c, me);
  if (!them) return undefined;
  return {
    id: c.id,
    with: { ...toPersonLite(them), id: them.id },
    last: c.last_message ? toMsg(c.last_message, me) : undefined,
  };
}

/* ---------- What you've read (this device only) ---------- */

const SEEN = "iftm.messages.seen";

function readSeen(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SEEN) ?? "{}");
  } catch {
    return {};
  }
}

/** The chat has a message from them you haven't opened yet. */
export const isUnread = (c: Chat, seen: Record<string, number>) =>
  !!c.last && !c.last.mine && c.last.id > (seen[c.id] ?? 0);

/* ---------- The shared list ---------- */

type State = {
  chats?: Conversation[];
  problem?: string;
  seen: Record<string, number>;
};

let state: State = { seen: {} };
const EMPTY: State = { seen: {} };
const subs = new Set<() => void>();
let watchers = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let busy = false;

function set(next: Partial<State>) {
  state = { ...state, ...next };
  subs.forEach((f) => f());
}

/** Reads your chats again. */
export async function loadChats() {
  if (busy) return;
  busy = true;
  const r = await call(
    listConversations({ query: { per_page: 50 } }),
    "We couldn’t load your messages.",
  );
  busy = false;
  if (r.ok) set({ chats: r.body.data, problem: undefined });
  // Keep what's on screen if a later read fails.
  else if (!state.chats) set({ problem: r.message });
}

/** You opened the chat up to this message. */
export function markSeen(chat: number, message: number) {
  if ((state.seen[chat] ?? 0) >= message) return;
  const seen = { ...readSeen(), [chat]: message };
  try {
    localStorage.setItem(SEEN, JSON.stringify(seen));
  } catch {
    // Private windows may refuse; it still counts until you leave.
  }
  set({ seen });
}

/** Put a chat's newest message in the list straight away. */
export function setLast(chat: Conversation["id"], m: ChatMessage) {
  if (!state.chats) return;
  const at = state.chats.findIndex((c) => c.id === chat);
  if (at < 0) return void loadChats();
  const moved = { ...state.chats[at], last_message: m };
  set({
    chats: [moved, ...state.chats.filter((_, k) => k !== at)],
  });
}

export function dropChat(chat: number) {
  if (state.chats) set({ chats: state.chats.filter((c) => c.id !== chat) });
}

/** Forget everything (signing out). */
export function clearChats() {
  set({ chats: undefined, problem: undefined });
}

const refresh = () => {
  if (document.visibilityState === "visible") void loadChats();
};

export function subscribe(cb: () => void) {
  subs.add(cb);
  return () => subs.delete(cb);
}

/** Keep the list fresh while at least one thing on screen shows it. */
export function watch() {
  if (watchers++ === 0) {
    state = { ...state, seen: readSeen() };
    void loadChats();
    timer = setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
  }
  return () => {
    if (--watchers > 0) return;
    clearInterval(timer);
    window.removeEventListener("focus", refresh);
  };
}

export const snapshot = () => state;
export const serverSnapshot = () => EMPTY;
