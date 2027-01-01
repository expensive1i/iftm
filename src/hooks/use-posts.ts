"use client";

import { mapPage, usePages, type Pages } from "@/hooks/use-pages";
import {
  call,
  listMyBookmarks,
  listPosts,
  type ListPostsData,
  type Post,
} from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { toPost, type LivePost } from "@/lib/posts/live";

type Query = NonNullable<ListPostsData["query"]>;
export type Posts = Pages<LivePost>;

const load = async (query: Query) =>
  mapPage(
    await call(listPosts({ query }), "We couldn’t load the posts."),
    toPost,
  );

/** Posts from the API (see use-pages). Waits until we know who's asking,
    so each post comes with whether you liked or saved it. */
export function usePosts(query: Query | null) {
  const { status } = useSession();
  return usePages(load, status === "loading" ? null : query);
}

const loadSaved = async (query: { page?: number; per_page?: number }) =>
  mapPage(
    await call(
      listMyBookmarks({ query: { ...query, type: "post" } }),
      "We couldn’t load your saved posts.",
    ),
    // Asked for posts only, so that's what these are.
    (x) => toPost(x as Post),
  );

/** The posts you saved. */
export function useSavedPosts() {
  const { status } = useSession();
  return usePages(loadSaved, status === "in" ? { per_page: 100 } : null);
}
