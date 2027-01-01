"use client";

import { useRouter } from "next/navigation";

import { NotHere } from "@/components/dashboard/not-here";
import { PostCard } from "@/components/dashboard/post-card";
import { PageGrid } from "@/components/dashboard/ui";
import { mapOne, useOne } from "@/hooks/use-one";
import { call, getPost } from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { toPost } from "@/lib/posts/live";

const load = async (id: string) =>
  mapOne(await call(getPost({ path: { id } })), toPost);

/** One post on its own page (where shared links go), comments open. */
export function PostPage({ id }: { id: string }) {
  const router = useRouter();
  const signedIn = useSession().status === "in";
  const found = useOne(load, id);
  const home = signedIn
    ? { href: "/feed", label: "Go to the feed" }
    : { href: "/campaigns", label: "See campaigns" };
  if (!found.item) return <NotHere what="post" found={found} back={home} />;
  return (
    <PageGrid>
      <div className="mx-auto w-full max-w-[45rem]">
        <PostCard
          // Read again after signing in: yours to like, save or edit.
          key={found.version}
          post={found.item}
          full
          onDeleted={() => router.replace("/feed")}
        />
      </div>
    </PageGrid>
  );
}
