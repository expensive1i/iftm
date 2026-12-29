"use client";

import { useEffect, useRef, useState } from "react";

import { mapPage, usePages } from "@/hooks/use-pages";
import {
  call,
  listOrganizations,
  listOrganizationTypes,
  toggleOrganizationFollow,
  type ListOrganizationsData,
} from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { toOrg } from "@/lib/organizations/live";

type Query = NonNullable<ListOrganizationsData["query"]>;

const load = async (query: Query) =>
  mapPage(
    await call(
      listOrganizations({ query }),
      "We couldn’t load the organizations.",
    ),
    toOrg,
  );

/** Organizations from the API (see use-pages). */
export function useOrganizations(query: Query | null) {
  const { status } = useSession();
  return usePages(load, status === "loading" ? null : query);
}

export type OrgType = { id: number; name: string };
let types: OrgType[] | undefined;

/** The kinds of organization (NGO, media…), read once per visit. */
export function useOrgTypes() {
  const [list, setList] = useState(types ?? []);
  useEffect(() => {
    if (types) return;
    void call(listOrganizationTypes()).then((r) => {
      if (!r.ok) return;
      types = r.body.data.map((t) => ({ id: t.id, name: t.name }));
      setList(types);
    });
  }, []);
  return list;
}

/**
 * Follow or stop following an organization. Changes at once and goes back
 * if it couldn't be saved; `problem` says why.
 */
export function useOrgFollow(id: number, followed: boolean) {
  const [on, setOn] = useState(followed);
  const busy = useRef(false);
  const toggle = async (): Promise<{ on: boolean; problem?: string }> => {
    if (busy.current) return { on };
    busy.current = true;
    setOn(!on);
    const r = await call(
      toggleOrganizationFollow({ path: { id } }),
      "We couldn’t save that. Please try again.",
    );
    busy.current = false;
    if (!r.ok) {
      setOn(on);
      return { on, problem: r.message };
    }
    setOn(r.body.data.is_followed);
    return { on: r.body.data.is_followed };
  };
  return { on, toggle };
}
