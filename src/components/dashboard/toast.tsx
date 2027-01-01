"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * A short message in a dark pill at the bottom of the screen ("Link
 * copied", "Post deleted"), with an optional action such as Undo. Gone
 * after a few seconds.
 *
 *   const [toast, show] = useToast();
 *   show("Link copied");
 *   show("Post hidden", { label: "Undo", run: undo });
 *   return <>{…}{toast}</>;
 */
type Action = { label: string; run: () => void };

export function useToast() {
  const [msg, setMsg] = useState<{ text: string; action?: Action } | null>(
    null,
  );
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((text: string, action?: Action) => {
    clearTimeout(timer.current);
    setMsg({ text, action });
    timer.current = setTimeout(() => setMsg(null), action ? 5000 : 2400);
  }, []);
  // Leaving the page drops it; pages stay in memory, so it would otherwise
  // be there, stuck, when you come back.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      setMsg(null);
    },
    [],
  );

  const node =
    msg &&
    createPortal(
      <div
        role="status"
        className="ftm-pop fixed inset-x-0 bottom-20 z-[90] flex justify-center px-4 lg:bottom-6"
      >
        <div className="flex items-center gap-4 rounded-[7px] bg-[#1c1c1f] py-2.5 pr-2.5 pl-4 text-[0.8125rem] text-white shadow-lg">
          <span>{msg.text}</span>
          {msg.action && (
            <button
              type="button"
              onClick={() => {
                msg.action?.run();
                setMsg(null);
              }}
              className="rounded-md px-2.5 py-1 font-semibold text-white hover:bg-white/10"
            >
              {msg.action.label}
            </button>
          )}
        </div>
      </div>,
      document.body,
    );

  return [node, show] as const;
}
