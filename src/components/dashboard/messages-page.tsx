"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { SearchBox } from "@/components/dashboard/ui";
import {
  CampaignsIcon,
  ChevronRightIcon,
  PhotoIcon,
  SendIcon,
} from "@/components/icons";
import {
  conversations as seed,
  type Conversation,
} from "@/lib/dashboard/inbox";
import { cn } from "@/lib/utils";

/*
 * Messages: one white panel split in two. Left: search and your
 * conversations (photo, name, the last line, when, and a red count if
 * unread). Right: the open chat, with who it's with and the campaign it's
 * about, the messages (yours in red on the right, theirs on soft grey on
 * the left) and a box to write. Sending adds your message for now; opening
 * a chat marks it read.
 */
export function MessagesPage() {
  const [chats, setChats] = useState<Conversation[]>(() =>
    // The first chat opens straight away, so it starts read.
    seed.map((c, k) => (k === 0 ? { ...c, unread: 0 } : c)),
  );
  const [openId, setOpenId] = useState(seed[0].id);
  // Phones show one side at a time: the list, or the open chat.
  const [showChat, setShowChat] = useState(false);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);

  const open = chats.find((c) => c.id === openId) ?? chats[0];
  const term = q.trim().toLowerCase();
  const list = useMemo(
    () =>
      chats.filter(
        (c) =>
          !term ||
          `${c.with.name} ${c.about ?? ""}`.toLowerCase().includes(term),
      ),
    [chats, term],
  );

  // Keep the newest message in view.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [openId, open.messages.length]);

  const choose = (id: string) => {
    setOpenId(id);
    setShowChat(true);
    setChats((cs) => cs.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setChats((cs) =>
      cs.map((c) =>
        c.id === open.id
          ? {
              ...c,
              messages: [...c.messages, { from: "me", text, time: "Now" }],
            }
          : c,
      ),
    );
    setDraft("");
  };

  return (
    <div className="px-3 pt-4 pb-3 lg:pt-7">
      <h1 className="page-title mb-3 border-b border-(--line) pb-3 text-base font-semibold text-foreground">
        Messages
      </h1>
      <div className="grid h-[calc(100dvh-12.5rem)] min-h-[28rem] grid-cols-1 overflow-hidden rounded-[7px] bg-(--card) lg:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Conversations */}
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
            {list.map((c) => {
              const last = c.messages[c.messages.length - 1];
              const on = c.id === open.id;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => choose(c.id)}
                    aria-current={on ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[7px] px-3 py-3 text-left transition-colors",
                      on ? "bg-(--tint)" : "hover:bg-(--hover)",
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
                          {last.time}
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
                          {last.from === "me" && "You: "}
                          {last.text}
                        </span>
                        {c.unread > 0 && (
                          <span className="ml-auto grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[0.625rem] font-bold text-white">
                            {c.unread}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {list.length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-muted">
                No conversations found.
              </li>
            )}
          </ul>
        </div>

        {/* The open chat */}
        <section
          aria-label={`Conversation with ${open.with.name}`}
          className={cn(
            "min-h-0 flex-col lg:flex",
            showChat ? "flex" : "hidden",
          )}
        >
          <header className="flex items-center gap-3 border-b border-(--line) px-4 py-3 lg:px-6 lg:py-4">
            {/* Phones: back to the list of chats. */}
            <button
              type="button"
              onClick={() => setShowChat(false)}
              aria-label="Back to messages"
              className="-ml-1 grid size-9 place-items-center rounded-[7px] text-foreground/70 hover:bg-(--hover) lg:hidden"
            >
              <ChevronRightIcon className="size-5 rotate-180" />
            </button>
            <Avatar person={open.with} />
            <div className="min-w-0 flex-1">
              <Name
                person={open.with}
                className="text-[0.9375rem] font-semibold text-foreground"
              />
              <p className="flex items-center gap-1.5 text-xs text-muted">
                {open.about ? (
                  <>
                    <CampaignsIcon className="size-3.5 text-primary" />
                    {open.about}
                  </>
                ) : (
                  `${open.with.role} · ${open.with.place}`
                )}
              </p>
            </div>
            <Link
              href="/profile"
              className="inline-flex h-9 items-center rounded-[7px] px-3 text-sm font-semibold text-primary hover:bg-(--tint)"
            >
              View profile
            </Link>
          </header>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-6">
            {open.messages.map((m, k) => {
              const mine = m.from === "me";
              const next = open.messages[k + 1];
              const lastOfRun = !next || next.from !== m.from;
              return (
                <div
                  key={k}
                  className={cn("flex items-end gap-2", mine && "justify-end")}
                >
                  {!mine && (
                    <span className="w-8 shrink-0">
                      {lastOfRun && (
                        <Avatar
                          person={open.with}
                          size="xs"
                          className="size-8"
                        />
                      )}
                    </span>
                  )}
                  <div className={cn("max-w-[70%]", mine && "text-right")}>
                    <p
                      className={cn(
                        "inline-block rounded-[16px] px-4 py-2.5 text-left text-sm/6",
                        mine
                          ? "rounded-br-[5px] bg-primary text-white"
                          : "rounded-bl-[5px] bg-(--subtle) text-foreground",
                      )}
                    >
                      {m.text}
                    </p>
                    {lastOfRun && (
                      <p className="mt-1 px-1 text-[0.6875rem] text-muted">
                        {m.time}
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
              send();
            }}
            className="flex items-center gap-2 border-t border-(--line) px-4 py-3"
          >
            <button
              type="button"
              aria-label="Attach a photo"
              className="grid size-10 shrink-0 place-items-center rounded-[7px] text-primary hover:bg-(--tint)"
            >
              <PhotoIcon className="size-5" />
            </button>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${open.with.name.split(" ")[0]}…`}
              aria-label="Write a message"
              className="h-11 flex-1 rounded-full border border-(--field-line) bg-(--card) px-4 text-sm outline-none placeholder:text-muted focus:ring-primary"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim()}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover disabled:bg-primary/35"
            >
              <SendIcon className="size-5" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
