"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  call,
  deleteConversation,
  deleteMessage,
  getConversationWithUser,
  sendMessage,
} from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import type { Person } from "@/lib/dashboard/sample";
import {
  clearChats,
  dropChat,
  isUnread,
  loadChats,
  serverSnapshot,
  setLast,
  snapshot,
  subscribe,
  toChat,
  toMsg,
  watch,
  type Chat,
  type Msg,
} from "@/lib/messages/live";
import { toPersonLite } from "@/lib/people/live";

function useMyId() {
  const s = useSession();
  return s.status === "in" ? s.user?.id : undefined;
}

/** Your chats, newest first, and how many have something new. */
export function useChats() {
  const me = useMyId();
  const { status } = useSession();
  const s = useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  useEffect(() => {
    if (status === "in") return watch();
    if (status === "out") clearChats();
  }, [status]);

  const chats = useMemo(
    () =>
      (s.chats ?? []).flatMap((c) => {
        const chat = toChat(c, me);
        return chat ? [{ ...chat, unread: isUnread(chat, s.seen) }] : [];
      }),
    [s.chats, s.seen, me],
  );
  return {
    chats,
    loading: !s.chats && !s.problem,
    problem: s.problem,
    unread: chats.filter((c) => c.unread).length,
    again: loadChats,
  };
}

/** The red count on Messages in the menu. */
export const useUnreadMessages = () => useChats().unread;

const PAGE = 30;

/**
 * Your messages with one person, oldest first. New ones are fetched every
 * few seconds while the chat is open; older ones on request.
 */
export function useThread(userId: number | undefined) {
  const me = useMyId();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [who, setWho] = useState<(Person & { id: number }) | undefined>();
  const [more, setMore] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [loaded, setLoaded] = useState<number>();
  const [tries, setTries] = useState(0);
  const temp = useRef(-1);

  useEffect(() => {
    // Each chat gets its own copy of this (keyed by person), so there's
    // nothing to clear first.
    if (!userId || !me) return;
    let live = true;
    // The newest page, merged into what's on screen (keeping older pages).
    const latest = (first: boolean) =>
      call(
        getConversationWithUser({ path: { userId }, query: { limit: PAGE } }),
        "We couldn’t load this chat.",
      ).then((r) => {
        if (!live) return;
        if (!r.ok) {
          if (first) setProblem(r.message);
          return;
        }
        const d = r.body.data;
        const got = d.messages.map((m) => toMsg(m, me)).reverse();
        if (d.with_user) setWho({ ...toPersonLite(d.with_user), id: userId });
        setProblem(undefined);
        setLoaded(userId);
        setMsgs((now) => {
          if (first) return got;
          const oldest = got[0]?.id ?? Infinity;
          const keep = now.filter((m) => !m.sending && m.id < oldest);
          const waiting = now.filter((m) => m.sending);
          return [...keep, ...got, ...waiting];
        });
        if (first) setMore(d.has_more);
      });
    void latest(true);
    const t = setInterval(() => {
      if (document.visibilityState === "visible") void latest(false);
    }, 8_000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [userId, me, tries]);

  const older = useCallback(async () => {
    const first = msgs.find((m) => !m.sending);
    if (!userId || !first) return;
    const r = await call(
      getConversationWithUser({
        path: { userId },
        query: { before_id: first.id, limit: PAGE },
      }),
      "We couldn’t load older messages.",
    );
    if (!r.ok) return r.message;
    const got = r.body.data.messages.map((m) => toMsg(m, me)).reverse();
    setMsgs((now) => [...got.filter((g) => g.id < first.id), ...now]);
    setMore(r.body.data.has_more);
  }, [msgs, userId, me]);

  /** Sends it; gives back a message to show if it didn't go. */
  const send = useCallback(
    async (text: string) => {
      if (!userId) return;
      const id = temp.current--;
      setMsgs((now) => [
        ...now,
        { id, mine: true, text, time: "Sending…", sending: true },
      ]);
      const r = await call(
        sendMessage({ body: { recipient: userId, message: text } }),
        "Your message didn’t send. Please try again.",
      );
      if (!r.ok) {
        setMsgs((now) => now.filter((m) => m.id !== id));
        return r.message;
      }
      const m = r.body.data;
      setMsgs((now) =>
        now.some((x) => x.id === m.id)
          ? now.filter((x) => x.id !== id)
          : now.map((x) => (x.id === id ? toMsg(m, me) : x)),
      );
      // A first message starts a chat the list doesn't have yet.
      setLast(m.chat_room_id, m);
    },
    [userId, me],
  );

  const remove = useCallback(async (msg: number) => {
    const r = await call(
      deleteMessage({ path: { id: msg } }),
      "We couldn’t delete that message.",
    );
    if (!r.ok) return r.message;
    setMsgs((now) => now.filter((m) => m.id !== msg));
    void loadChats();
  }, []);

  return {
    who,
    msgs,
    more,
    problem,
    loading: loaded !== userId && !problem,
    older,
    send,
    remove,
    again: useCallback(() => {
      setProblem(undefined);
      setTries((n) => n + 1);
    }, []),
  };
}

/** Deletes the whole chat; gives back a message if it couldn't. */
export async function removeChat(chat: Chat) {
  const r = await call(
    deleteConversation({ path: { id: chat.id } }),
    "We couldn’t delete this chat.",
  );
  if (!r.ok) return r.message;
  dropChat(chat.id);
}
