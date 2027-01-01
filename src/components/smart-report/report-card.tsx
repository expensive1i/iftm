import type { ReactNode } from "react";

import { Tag } from "@/components/dashboard/kit/tag";
import { Linked } from "@/components/dashboard/linked";
import { PhotoGallery } from "@/components/dashboard/photo-gallery";
import { NearMeIcon } from "@/components/icons";
import { DELIVERY, type LiveReport } from "@/lib/reports/live";
import { cn } from "@/lib/utils";

/**
 * A Smart report: how the project is, its name and place, what was seen,
 * and the photo. Never who sent it. Used for the preview before sending
 * and in the lists.
 */
export function ReportCard({
  report: r,
  badge,
  children,
  className,
}: {
  report: Omit<LiveReport, "mine">;
  /** On the right of the top line, e.g. "Waiting for review". */
  badge?: ReactNode;
  /** Under the report, e.g. a note from the team and the buttons. */
  children?: ReactNode;
  className?: string;
}) {
  const how = DELIVERY.find((d) => d.key === r.delivery);
  return (
    <article className={cn("rounded-[7px] bg-(--card) p-4", className)}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        {how && (
          <Tag tone={how.tone} dot={false}>
            <how.icon className="size-3.5" />
            {how.label}
          </Tag>
        )}
        {badge}
      </header>
      <h3 className="mt-2.5 text-[0.9375rem]/6 font-semibold [overflow-wrap:anywhere] text-foreground">
        {r.project}
      </h3>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          <NearMeIcon className="size-3.5 shrink-0" />
          {[r.lga, r.state].filter(Boolean).join(", ")}
        </span>
        {[r.time, r.id].filter(Boolean).map((x) => (
          <span key={x}>· {x}</span>
        ))}
      </p>
      <p className="mt-2.5 text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/75">
        <Linked text={r.story} />
      </p>
      {r.photo && <PhotoGallery photos={[r.photo]} />}
      {children}
    </article>
  );
}
