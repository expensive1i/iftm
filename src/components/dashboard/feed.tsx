"use client";

import { Avatar } from "@/components/dashboard/avatar";
import { Composer } from "@/components/dashboard/composer";
import { PersonLink } from "@/components/dashboard/person-link";
import { PostList } from "@/components/dashboard/post-list";
import { RightRail } from "@/components/dashboard/right-rail";
import { useToast } from "@/components/dashboard/toast";
import { Empty } from "@/components/dashboard/ui";
import { usePosts } from "@/hooks/use-posts";
import { useFollowing } from "@/lib/people/following";

/*
 * The feed: the people you follow, a place to start a post, then everyone's
 * posts, newest first. On wide screens the side column sits beside it.
 */
export function Feed() {
  const posts = usePosts({ per_page: 10 });
  const [toast, notify] = useToast();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 px-3 pt-7 pb-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-3">
        <Following />
        <Composer
          onPosted={(post, to) => {
            // A group's posts show on the group's page.
            if (!to.id) posts.add(post);
            notify(to.id ? `Posted in ${to.name}` : "Posted");
          }}
        />
        <PostList
          posts={posts}
          end
          empty={
            <Empty title="No posts yet">
              Be the first to share what you found out.
            </Empty>
          }
        />
      </div>
      {/* The right column is for wider screens; phones get the feed. */}
      <aside className="hidden lg:block">
        <div className="sticky top-19">
          <RightRail posts={posts.list} />
        </div>
      </aside>
      {toast}
    </div>
  );
}

/** The people you follow, in a row; nothing until you follow someone. */
function Following() {
  const people = useFollowing()?.list;
  if (!people?.length) return null;
  return (
    <section
      aria-label="People you follow"
      className="rounded-[7px] bg-(--card) px-4 py-3"
    >
      <h2 className="text-[0.9375rem] font-semibold text-foreground">
        People you follow
      </h2>
      <ul className="-mx-2 mt-2 flex [scrollbar-width:none] gap-4 overflow-x-auto px-2 py-1.5">
        {people.map((p) => (
          <li key={p.id} className="w-16 shrink-0">
            <PersonLink
              person={p}
              className="flex flex-col items-center gap-1.5"
            >
              <Avatar person={p} size="lg" ring />
              <span className="w-full truncate text-center text-xs text-foreground">
                {p.name.split(" ")[0]}
              </span>
            </PersonLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
