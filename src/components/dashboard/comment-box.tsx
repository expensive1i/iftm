"use client";

import { useState, type Ref } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { SendIcon } from "@/components/icons";
import { useMe } from "@/lib/dashboard/me-store";
import { cn } from "@/lib/utils";

/**
 * "Add a comment": your photo, a rounded box, and a send button that
 * lights up once there's something to send. Enter sends too.
 */
export function CommentBox({
  onSend,
  className,
  inputRef,
}: {
  onSend: (text: string) => void;
  className?: string;
  /** To focus the box from elsewhere (e.g. the Comment button). */
  inputRef?: Ref<HTMLInputElement>;
}) {
  // You, as you've set yourself up in Edit profile.
  const me = useMe().person;
  const [text, setText] = useState("");
  const ready = text.trim().length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        onSend(text.trim());
        setText("");
      }}
      className={cn("flex items-center gap-2.5", className)}
    >
      <Avatar person={me} size="sm" />
      <div className="relative min-w-0 flex-1">
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
          aria-label="Add a comment"
          className="h-10 w-full rounded-full border border-(--field-line) bg-(--card) pr-11 pl-4 text-sm text-foreground outline-none placeholder:text-muted focus:border-primary"
        />
        <button
          type="submit"
          aria-label="Post comment"
          disabled={!ready}
          className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-primary text-white transition-[opacity,transform] hover:bg-primary-hover disabled:scale-90 disabled:opacity-0"
        >
          <SendIcon className="size-4" />
        </button>
      </div>
    </form>
  );
}
