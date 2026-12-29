"use client";

import { mapPage, usePages } from "@/hooks/use-pages";
import { call, listGroups, type ListGroupsData } from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { toGroup } from "@/lib/groups/live";

type Query = NonNullable<ListGroupsData["query"]>;

const load = async (query: Query) =>
  mapPage(
    await call(listGroups({ query }), "We couldn’t load the groups."),
    toGroup,
  );

/** Groups from the API (see use-pages). */
export function useGroups(query: Query | null) {
  const { status } = useSession();
  return usePages(load, status === "loading" ? null : query);
}
