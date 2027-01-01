"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/dashboard/kit/button";
import { Sheet } from "@/components/dashboard/kit/sheet";

/**
 * Asks before something that can't be undone (delete, ban). Returns the
 * window and an `ask(question, then)` to open it.
 */
export function useConfirm() {
  const [q, setQ] = useState<{
    title: string;
    body?: string;
    yes: string;
    run: () => void;
  } | null>(null);
  // Kept apart, so the words stay while the window fades away.
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ask = useCallback(
    (
      title: string,
      run: () => void,
      opts?: { body?: string; yes?: string },
    ) => {
      setQ({ title, run, body: opts?.body, yes: opts?.yes ?? "Yes, do it" });
      setOpen(true);
    },
    [],
  );
  // Nothing on the page until the first question.
  const node = q && (
    <Sheet open={open} onClose={close} label={q.title} className="sm:w-[26rem]">
      <div className="px-5 pt-5 pb-4">
        <h2 className="text-base font-semibold text-foreground">{q.title}</h2>
        {q.body && <p className="mt-1.5 text-sm text-muted">{q.body}</p>}
      </div>
      <div className="flex justify-end gap-2 border-t border-(--line) px-5 py-3">
        <Button variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button
          onClick={() => {
            q.run();
            close();
          }}
        >
          {q.yes}
        </Button>
      </div>
    </Sheet>
  );
  return [node, ask] as const;
}
