import { Avatar } from "@/components/dashboard/avatar";
import { Button } from "@/components/dashboard/kit/button";
import { PersonLink } from "@/components/dashboard/person-link";
import type { Comments } from "@/hooks/use-comments";
import { toPersonLite } from "@/lib/people/live";
import { cn } from "@/lib/utils";

/** The comments on something, newest first, with "Show more". */
export function CommentList({
  comments: c,
  divided,
  className,
}: {
  comments: Comments;
  /** A fine line between them (on a page of their own). */
  divided?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      {c.problem && (
        <p role="alert" className="mb-3 text-[0.8125rem] text-primary">
          {c.problem}
        </p>
      )}
      {!c.list.length && !c.problem && (
        <p className="text-sm text-muted">
          {c.loading
            ? "Loading comments…"
            : "No comments yet. Start the conversation."}
        </p>
      )}
      <ul className={divided ? "divide-y divide-(--line)" : "space-y-4"}>
        {c.list.map((m) => {
          const who = toPersonLite(m.author);
          return (
            <li
              key={m.id}
              className={cn(
                "flex gap-3",
                divided && "py-4 first:pt-0 last:pb-0",
              )}
            >
              <PersonLink person={who}>
                <Avatar person={who} size="sm" />
              </PersonLink>
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <PersonLink
                    person={who}
                    className="font-semibold text-foreground hover:underline"
                  >
                    {who.name}
                  </PersonLink>{" "}
                  <span className="text-xs text-muted">
                    {m.human_created_at}
                  </span>
                </p>
                <p className="mt-0.5 text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/75">
                  {m.comment}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {c.more && (
        <Button
          variant="ghost"
          size="md"
          className="mt-3"
          disabled={c.adding}
          onClick={c.more}
        >
          {c.adding ? "Loading…" : "Show more comments"}
        </Button>
      )}
    </div>
  );
}
