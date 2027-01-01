"use client";

import { useCallback, useState } from "react";

import { usePages } from "@/hooks/use-pages";
import {
  call,
  createComment,
  listCampaignComments,
  listPostComments,
  type Comment,
} from "@/lib/api";

type On = { type: "post" | "campaign"; id: number };

const load = ({ type, id, page }: On & { page?: number }) => {
  const at = { path: { id }, query: { page } };
  return call<{ data: Comment[]; meta: { total: number } }>(
    type === "post" ? listPostComments(at) : listCampaignComments(at),
    "We couldn’t load the comments.",
  );
};

/** The comments on a post or campaign, newest first, and adding one. */
export function useComments(on: On | null, onAdded: () => void) {
  const pages = usePages(load, on);
  const [failed, setFailed] = useState<string>();
  const clear = useCallback(() => setFailed(undefined), []);

  const send = async (comment: string) => {
    if (!on) return false;
    clear();
    const r = await call(
      createComment({ body: { ...on, comment } }),
      "We couldn’t post your comment. Please try again.",
    );
    if (!r.ok) {
      setFailed(r.message);
      return false;
    }
    pages.add(r.body.data);
    onAdded();
    return true;
  };

  return { ...pages, problem: failed ?? pages.problem, send };
}
export type Comments = ReturnType<typeof useComments>;
