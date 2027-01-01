"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/dashboard/kit/button";
import { PostCard } from "@/components/dashboard/post-card";
import { Empty } from "@/components/dashboard/ui";
import { CheckCircleIcon } from "@/components/icons";
import type { Posts } from "@/hooks/use-posts";

/**
 * Posts one under another, with "Show more posts", and what to say while
 * they load, when there are none, or when they couldn't be read.
 */
export function PostList({
  posts,
  empty,
  end,
}: {
  posts: Posts;
  /** Shown when there are none. */
  empty: ReactNode;
  /** Say "You're all caught up" after the last one. */
  end?: boolean;
}) {
  if (posts.problem)
    return (
      <Empty title={posts.problem}>
        <Button variant="outline" size="md" onClick={posts.retry}>
          Try again
        </Button>
      </Empty>
    );
  if (!posts.list.length)
    return posts.loading ? <Empty title="Loading posts…" /> : empty;

  return (
    <div className="space-y-3" aria-busy={posts.loading}>
      {posts.list.map((p) => (
        <PostCard
          key={p.version}
          post={p}
          onDeleted={() => posts.remove(p.id)}
        />
      ))}
      {posts.more ? (
        <Button
          variant="outline"
          block
          disabled={posts.adding}
          onClick={posts.more}
        >
          {posts.adding ? "Loading…" : "Show more posts"}
        </Button>
      ) : (
        end && (
          <div className="flex items-center gap-4 py-4 text-sm text-muted">
            <span className="h-px flex-1 bg-foreground/10" />
            <span className="flex items-center gap-2">
              <CheckCircleIcon className="size-5 text-(--ink-accent)" />
              You&apos;re all caught up
            </span>
            <span className="h-px flex-1 bg-foreground/10" />
          </div>
        )
      )}
    </div>
  );
}
