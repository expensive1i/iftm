"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { call, setLike, toggleBookmark } from "@/lib/api";
import { useSession } from "@/lib/auth/session";

export type Reactions = {
  likes: number;
  comments: number;
  liked: boolean;
  saved: boolean;
};

/**
 * Liking and saving a post or a campaign. A button changes right away and
 * goes back if the API says no. Visitors go to log in, then come back.
 * `read` fetches your own state when the page was made for everyone (it
 * must never change between renders).
 */
export function useReactions(
  type: "post" | "campaign",
  id: number,
  start: Reactions,
  read?: (id: number) => Promise<Reactions | null>,
) {
  const router = useRouter();
  const path = usePathname();
  const { status } = useSession();
  const [mine, setMine] = useState(start);
  const [problem, setProblem] = useState<string>();
  // Presses since the page opened: an answer read before one is out of date.
  const presses = useRef(0);
  const busy = useRef({ like: false, save: false });

  useEffect(() => {
    if (status !== "in" || !read) return;
    let live = true;
    const before = presses.current;
    void read(id).then((x) => {
      if (live && x && before === presses.current) setMine(x);
    });
    return () => {
      live = false;
    };
  }, [id, status, read]);

  /** True when signed in; sends visitors to log in. */
  const ready = () => {
    if (status === "out")
      router.push(`/login?next=${encodeURIComponent(path)}`);
    return status === "in";
  };

  const like = async () => {
    if (!ready() || busy.current.like) return;
    busy.current.like = true;
    presses.current++;
    setProblem(undefined);
    const { liked, likes } = mine;
    setMine((m) => ({
      ...m,
      liked: !liked,
      likes: Math.max(0, likes + (liked ? -1 : 1)),
    }));
    const r = await call(
      setLike({
        body: { type, id, ...(liked ? { unlike: true } : { like: true }) },
      }),
      "We couldn’t save your like. Please try again.",
    );
    busy.current.like = false;
    if (!r.ok) setProblem(r.message);
    setMine((m) => ({
      ...m,
      liked: r.ok ? r.body.data.liked : liked,
      likes: r.ok ? r.body.data.likes_count : likes,
    }));
  };

  const save = async () => {
    if (!ready() || busy.current.save) return;
    busy.current.save = true;
    presses.current++;
    setProblem(undefined);
    const { saved } = mine;
    setMine((m) => ({ ...m, saved: !saved }));
    const r = await call(
      toggleBookmark({ body: { type, id } }),
      `We couldn’t save this ${type}. Please try again.`,
    );
    busy.current.save = false;
    if (!r.ok) setProblem(r.message);
    setMine((m) => ({ ...m, saved: r.ok ? r.body.data.bookmarked : saved }));
  };

  return {
    ...mine,
    problem,
    ready,
    like,
    save,
    commented: () => {
      presses.current++;
      setMine((m) => ({ ...m, comments: m.comments + 1 }));
    },
  };
}
