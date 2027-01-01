"use client";

import { useState } from "react";

import { plural } from "@/components/admin/ui";
import { useConfirm } from "@/components/dashboard/kit/use-confirm";
import { useToast } from "@/components/dashboard/toast";
import { useAct } from "@/hooks/use-act";
import { call } from "@/lib/api";
import {
  deleteContent,
  HIDDEN,
  setStatus,
  SHOWING,
  type Content,
} from "@/lib/admin/content";

const GOES_TOO = {
  post: "Its photos, likes and comments go with it.",
  comment: "It's gone for everyone.",
  campaign: "Its updates, likes and comments go with it.",
};

/**
 * Hiding, putting back and deleting posts, comments and campaigns, and the
 * one that's open in the side panel. Put `windows` at the end of the page.
 */
export function useContent<T extends Content>(reload: () => void) {
  const [open, setOpen] = useState<T | null>(null);
  const [toast, say] = useToast();
  const [confirm, ask] = useConfirm();
  const act = useAct(say, reload);

  const many = (items: T[]) => plural(items.length, items[0]?.kind ?? "");

  const set = async (items: T[], hidden: boolean) => {
    const ok = await act(
      items,
      (c) => call(setStatus(c.kind, c.apiId, hidden ? HIDDEN : SHOWING)),
      `${many(items)} ${hidden ? "hidden" : "showing again"}`,
    );
    // Show the new state in the panel, if it's still the one that's open.
    if (ok)
      setOpen((o) =>
        o && items.some((c) => c.id === o.id) ? { ...o, hidden } : o,
      );
    return ok;
  };

  const del = (items: T[]) =>
    items.length > 0 &&
    ask(
      `Delete ${many(items)}?`,
      async () => {
        const ok = await act(
          items,
          (c) => call(deleteContent(c.kind, c.apiId)),
          `${many(items)} deleted`,
        );
        if (ok) setOpen(null);
      },
      {
        body: `${GOES_TOO[items[0].kind]} It can't be brought back.`,
        yes: "Delete",
      },
    );

  return {
    open,
    setOpen,
    hide: (items: T[]) => void set(items, true),
    show: (items: T[]) => void set(items, false),
    del: (items: T[]) => void del(items),
    act,
    say,
    windows: (
      <>
        {toast}
        {confirm}
      </>
    ),
  };
}
export type ContentActions<T extends Content> = ReturnType<
  typeof useContent<T>
>;
