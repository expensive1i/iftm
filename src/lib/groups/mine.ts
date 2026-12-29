import { call, listGroups } from "@/lib/api";
import { toGroup, type LiveGroup } from "@/lib/groups/live";
import { perPerson } from "@/lib/per-person";

/** The groups you're in: the sidebar, and where a post can go. */
const store = perPerson<LiveGroup[]>(async () => {
  const r = await call(listGroups({ query: { scope: "mine", per_page: 100 } }));
  return r.ok ? r.body.data.map(toGroup) : null;
});
export const useMyGroups = store.use;
export const refreshMyGroups = store.refresh;
