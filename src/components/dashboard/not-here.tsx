"use client";

import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { Empty, PageGrid } from "@/components/dashboard/ui";
import type { useOne } from "@/hooks/use-one";

/** In place of a post, group or person while it loads or if it can't be. */
export function NotHere({
  what,
  found,
  back,
}: {
  /** "post", "group", "person". */
  what: string;
  found: Pick<
    ReturnType<typeof useOne<unknown>>,
    "missing" | "problem" | "again"
  >;
  back: { href: string; label: string };
}) {
  return (
    <PageGrid>
      {found.missing ? (
        <Empty title={`We can’t find this ${what}`}>
          <p>It may have been removed, or the link is wrong.</p>
          <ButtonLink href={back.href} size="md" className="mt-4">
            {back.label}
          </ButtonLink>
        </Empty>
      ) : found.problem ? (
        <Empty title={found.problem}>
          <Button variant="outline" size="md" onClick={found.again}>
            Try again
          </Button>
        </Empty>
      ) : (
        <Empty title="Loading…" />
      )}
    </PageGrid>
  );
}
