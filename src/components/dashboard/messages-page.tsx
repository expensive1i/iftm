"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { ActionMenu } from "@/components/dashboard/action-menu";
import { Avatar, Name } from "@/components/dashboard/avatar";
import { Button } from "@/components/dashboard/kit/button";
import { CountBadge } from "@/components/dashboard/kit/count-badge";
import { useConfirm } from "@/components/dashboard/kit/use-confirm";
import { useToast } from "@/components/dashboard/toast";
import { SearchBox } from "@/components/dashboard/ui";
import {
  ChevronRightIcon,
  MessagesIcon,
  SendIcon,
  TrashIcon,
} from "@/components/icons";
import { removeChat, useChats, useThread } from "@/hooks/use-messages";
import { markSeen, type Msg } from "@/lib/messages/live";
import { cn } from "@/lib/utils";

/*
 * Messages: one white panel split in two. Left: search and your chats
 * (photo, name, the last line, when, and a red dot if something's new).
 * Right: the open chat (yours in red on the right, theirs on soft grey on
 * the left) and a box to write. Phones show one side at a time.
 *
 * /messages?with=12 opens (or starts) the chat with person 12, which is
 * what "Message" on someone's profile does.
 */
export function MessagesPage() {
  const { chats, loading, problem, again } = useChats();
  const router = useRouter();
  // Asked to open a chat with someone (from their profile).
  const asked = Number(useSearchParams().get("with")) || undefined;
  const [picked, setPicked] = useState<number>();
  // Phones show one side at a time: the list, or the open chat.
  const [chatShown, setShowChat] = useState<boolean>();
  const showChat = chatShown ?? !!asked;
  const [q, setQ] = useState("");

  // With nothing picked, the newest chat is open (on wide screens).
  const openId = picked ?? asked ?? chats[0]?.with.id;
  const term = q.trim().toLowerCase();
  const list = useMemo(
    () =>
      chats.filter(
        (c) =>
          !term ||
          `${c.with.name} ${c.with.handle}`.toLowerCase().includes(term),
      ),
    [chats, term],
  );

  const choose = (id: number) => {
    setPicked(id);
    setShowChat(true);
  };

  return (
    <div className="px-3 pt-4 pb-3 lg:pt-7">
      <h1 className="page-title mb-3 border-b border-(--line) pb-3 text-base font-semibold text-foreground">
        Messages
      </h1>
      <div className="grid h-[calc(100dvh-12.5rem)] min-h-[28rem] grid-cols-1 overflow-hidden rounded-[7px] bg-(--card) lg:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Chats */}
        <div
          className={cn(
            "min-h-0 flex-col border-(--line) lg:flex lg:border-r",
            showChat ? "hidden" : "flex",
          )}
        >
          <div className="p-4">
            <SearchBox
              value={q}
              onChange={setQ}
              placeholder="Search messages"
              filled
            />
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {loading &&
              [0, 1, 2, 3].map((k) => (
                <li key={k} className="flex items-center gap-3 px-3 py-3">
                  <span className="size-10 shrink-0 animate-pulse rounded-full bg-(--subtle)" />
                  <span className="flex-1 space-y-2">
                    <span className="block h-3 w-2/5 animate-pulse rounded bg-(--subtle)" />
                    <span className="block h-3 w-4/5 animate-pulse rounded bg-(--subtle)" />
                  </span>
                </li>
              ))}
            {problem && (
              <li className="px-3 py-8 text-center text-sm text-muted">
                {problem}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void again()}
                  className="mx-auto mt-3 flex"
                >
                  Try again
                </Button>
              </li>
            )}
            {list.map((c) => {
              const on = c.with.id === openId;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => choose(c.with.id)}
                    aria-current={on ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[7px] px-3 py-3 text-left transition-colors",
                      // Phones show the list alone, so nothing is "open".
                      on
                        ? "hover:bg-(--hover) lg:bg-(--tint)"
                        : "hover:bg-(--hover)",
                    )}
                  >
                    <Avatar person={c.with} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span
                          className={cn(
                            "truncate text-sm text-foreground",
                            c.unread ? "font-bold" : "font-semibold",
                          )}
                        >
                          {c.with.name}
                        </span>
                        <span className="ml-auto shrink-0 text-[0.6875rem] text-muted">
                          {c.last?.time}
                        </span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span
                          className={cn(
                            "truncate text-xs",
                            c.unread
                              ? "font-medium text-foreground"
                              : "text-muted",
                          )}
                        >
                          {c.last?.mine && "You: "}
                          {c.last?.text ?? "No messages yet"}
                        </span>
                        <CountBadge
                          count={c.unread ? 1 : 0}
                          className="ml-auto"
                        />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {!loading && !problem && list.length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-muted">
                {term
                  ? "No chats found."
                  : "No messages yet. Open someone’s profile and choose Message to start a chat."}
              </li>
            )}
          </ul>
        </div>

        {/* The open chat */}
        {openId ? (
          <Thread
            key={openId}
            userId={openId}
            chat={chats.find((c) => c.with.id === openId)}
            shown={showChat}
            onBack={() => setShowChat(false)}
            onGone={() => {
              setPicked(undefined);
              setShowChat(false);
              if (asked) router.replace("/messages");
            }}
          />
        ) : (
          <div className="hidden place-items-center p-6 text-center lg:grid">
            {!loading && (
              <div>
                <MessagesIcon className="mx-auto size-8 text-muted" />
                <p className="mt-2 text-sm text-muted">
                  Your chats show up here.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Thread({
  userId,
  chat,
  shown,
  onBack,
  onGone,
}: {
  userId: number;
  chat?: ReturnType<typeof useChats>["chats"][number];
  shown: boolean;
  onBack: () => void;
  onGone: () => void;
}) {
  const t = useThread(userId);
  const [draft, setDraft] = useState("");
  // The message of yours you tapped, to delete it.
  const [chosen, setChosen] = useState<number>();
  const [confirm, ask] = useConfirm();
  const [toast, say] = useToast();
  const end = useRef<HTMLDivElement>(null);
  const who = t.who ?? chat?.with;
  const newest = t.msgs.at(-1);

  // Keep the newest message in view.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [newest?.id]);

  // Seeing the chat reads it. Phones show it only once it's opened.
  const lastId = chat?.last?.id;
  useEffect(() => {
    const seen = shown || matchMedia("(min-width: 64rem)").matches;
    if (chat && lastId && seen) markSeen(chat.id, lastId);
  }, [chat, lastId, shown]);

  const send = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const failed = await t.send(text);
    if (failed) {
      // Give the words back, so nothing is lost.
      setDraft((d) => d || text);
      say(failed);
    }
  };

  const remove = (m: Msg) =>
    ask(
      "Delete this message?",
      async () => {
        const failed = await t.remove(m.id);
        setChosen(undefined);
        say(failed ?? "Message deleted");
      },
      { yes: "Delete", body: "This can’t be undone." },
    );

  const removeAll = () =>
    chat &&
    ask(
      "Delete this chat?",
      async () => {
        const failed = await removeChat(chat);
        if (failed) return say(failed);
        say("Chat deleted");
        onGone();
      },
      {
        yes: "Delete",
        body: "Every message in it goes. This can’t be undone.",
      },
    );

  return (
    <section
      aria-label={who ? `Chat with ${who.name}` : "Chat"}
      className={cn("min-h-0 flex-col lg:flex", shown ? "flex" : "hidden")}
    >
      <header className="flex items-center gap-3 border-b border-(--line) px-4 py-3 lg:px-6 lg:py-4">
        {/* Phones: back to the list of chats. */}
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to messages"
          className="-ml-1 grid size-9 place-items-center rounded-[7px] text-foreground/70 hover:bg-(--hover) lg:hidden"
        >
          <ChevronRightIcon className="size-5 rotate-180" />
        </button>
        {who ? (
          <>
            <Avatar person={who} />
            <div className="min-w-0 flex-1">
              <Name
                person={who}
                className="text-[0.9375rem] font-semibold text-foreground"
              />
              <p className="truncate text-xs text-muted">@{who.handle}</p>
            </div>
            <Link
              href={`/people/${who.id}`}
              className="inline-flex h-9 items-center rounded-[7px] px-3 text-sm font-semibold text-primary hover:bg-(--tint)"
            >
              View profile
            </Link>
            {chat && (
              <ActionMenu
                label="Chat options"
                items={[
                  {
                    label: "Delete chat",
                    icon: TrashIcon,
                    danger: true,
                    onSelect: removeAll,
                  },
                ]}
              />
            )}
          </>
        ) : (
          <span className="h-10 flex-1" />
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-6 lg:px-6">
        {t.more && (
          <div className="text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                const failed = await t.older();
                if (failed) say(failed);
              }}
            >
              Show earlier messages
            </Button>
          </div>
        )}
        {t.loading && (
          <p className="py-10 text-center text-sm text-muted">Loading…</p>
        )}
        {t.problem && (
          <div className="py-10 text-center text-sm text-muted">
            {t.problem}
            <Button
              variant="outline"
              size="sm"
              onClick={t.again}
              className="mx-auto mt-3 flex"
            >
              Try again
            </Button>
          </div>
        )}
        {!t.loading && !t.problem && t.msgs.length === 0 && who && (
          <p className="py-10 text-center text-sm text-muted">
            Say hello to {who.name.split(" ")[0]}.
          </p>
        )}
        {t.msgs.map((m, k) => {
          const next = t.msgs[k + 1];
          const lastOfRun = !next || next.mine !== m.mine;
          const picked = chosen === m.id;
          return (
            <div
              key={m.id}
              className={cn("flex items-end gap-2", m.mine && "justify-end")}
            >
              {!m.mine && (
                <span className="w-8 shrink-0">
                  {lastOfRun && who && (
                    <Avatar person={who} size="xs" className="size-8" />
                  )}
                </span>
              )}
              <div className={cn("max-w-[75%]", m.mine && "text-right")}>
                {/* Tap one of yours to delete it. */}
                {m.mine && !m.sending ? (
                  <button
                    type="button"
                    onClick={() => setChosen(picked ? undefined : m.id)}
                    aria-expanded={picked}
                    className={bubble(m)}
                  >
                    {m.text}
                  </button>
                ) : (
                  <p className={bubble(m)}>{m.text}</p>
                )}
                {(lastOfRun || picked) && (
                  <p
                    className={cn(
                      "mt-1 flex items-center gap-3 px-1 text-[0.6875rem] text-muted",
                      m.mine ? "justify-end" : "justify-start",
                    )}
                  >
                    <span>{m.time}</span>
                    {picked && (
                      <button
                        type="button"
                        onClick={() => remove(m)}
                        className="font-semibold text-primary"
                      >
                        Delete
                      </button>
                    )}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="flex items-center gap-2 border-t border-(--line) px-4 py-3"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={who ? `Message ${who.name.split(" ")[0]}…` : "Message…"}
          aria-label="Write a message"
          maxLength={2000}
          disabled={!!t.problem}
          className="h-11 flex-1 rounded-full border border-(--field-line) bg-(--card) px-4 text-sm outline-none placeholder:text-muted focus:ring-primary"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!draft.trim() || !!t.problem}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover disabled:bg-primary/35"
        >
          <SendIcon className="size-5" />
        </button>
      </form>
      {confirm}
      {toast}
    </section>
  );
}

const bubble = (m: Msg) =>
  cn(
    "inline-block rounded-[16px] px-4 py-2.5 text-left text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line",
    m.mine
      ? "rounded-br-[5px] bg-primary text-white"
      : "rounded-bl-[5px] bg-(--subtle) text-foreground",
    m.sending && "opacity-60",
  );
