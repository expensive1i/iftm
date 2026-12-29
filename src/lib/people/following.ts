import { call, listMyFollowings, toggleUserFollow } from "@/lib/api";
import { refreshUser } from "@/lib/auth/session";
import { toPerson, type LivePerson } from "@/lib/people/live";
import { perPerson } from "@/lib/per-person";
import type { Person } from "@/lib/dashboard/sample";

/**
 * The people you follow (the first hundred), shared by every Follow button,
 * and the API's latest answer for anyone you pressed it on.
 */
type Following = { list: LivePerson[]; answers: Record<number, boolean> };

const store = perPerson<Following>(async () => {
  const r = await call(listMyFollowings({ query: { per_page: 100 } }));
  return r.ok ? { list: r.body.data.map(toPerson), answers: {} } : null;
});
export const useFollowing = store.use;

/** Do you follow them? `followed` is what came with the person, if it did. */
export const isFollowing = (
  f: Following | null,
  p: { id: number; followed?: boolean },
) =>
  f
    ? (f.answers[p.id] ??
      (f.list.some((x) => x.id === p.id) ||
        // Past the first hundred, go by what came with them.
        (!!p.followed && f.list.length >= 100)))
    : !!p.followed;

/** Follow, or stop following. Gives back a message if it failed. */
export async function toggleFollow(person: Person & { id: number }) {
  const r = await call(
    toggleUserFollow({ path: { id: person.id } }),
    "We couldn’t save that. Please try again.",
  );
  if (!r.ok) return { problem: r.message };
  const on = r.body.data.is_followed;
  store.change((f) => ({
    answers: { ...f.answers, [person.id]: on },
    list: [
      ...(on ? [{ ...person, followed: true }] : []),
      ...f.list.filter((p) => p.id !== person.id),
    ],
  }));
  // Your "Following" count.
  void refreshUser();
  return { on };
}
