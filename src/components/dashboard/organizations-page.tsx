"use client";

import { useState } from "react";

import { FollowButton } from "@/components/dashboard/follow-button";
import {
  Empty,
  PageGrid,
  PageIntro,
  Panel,
  ExpandingSearch,
} from "@/components/dashboard/ui";
import { organizations, type Organization } from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * Organisations: civil society groups, NGOs and coalitions on the
 * platform, searchable by name, type or place. Each shows its mark, what
 * it does, its followers and campaigns, and a Follow button.
 */
export function OrganizationsPage() {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const list = organizations.filter(
    (o) =>
      !term ||
      `${o.name} ${o.type} ${o.place} ${o.about}`.toLowerCase().includes(term),
  );

  return (
    <PageGrid>
      <PageIntro
        title="Organizations"
        description="Groups following the money with you, from community networks to national NGOs."
        action={
          <ExpandingSearch
            value={q}
            onChange={setQ}
            placeholder="Find by name, type or place"
          />
        }
      />
      {list.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((o) => (
            <Panel key={o.id} as="article" className="flex flex-col">
              <div className="flex items-start gap-4">
                <OrgMark org={o} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">{o.name}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {o.type} · {o.place}
                  </p>
                </div>
              </div>
              <p className="mt-4 line-clamp-2 flex-1 text-sm text-foreground/70">
                {o.about}
              </p>
              <div className="mt-5 flex items-center gap-5 border-t border-(--line) pt-4">
                <p className="text-xs text-muted">
                  <span className="text-sm font-semibold text-foreground">
                    {o.followers.toLocaleString("en-NG")}
                  </span>{" "}
                  followers
                </p>
                <p className="text-xs text-muted">
                  <span className="text-sm font-semibold text-foreground">
                    {o.campaigns}
                  </span>{" "}
                  campaigns
                </p>
                <span className="ml-auto">
                  <FollowButton />
                </span>
              </div>
            </Panel>
          ))}
        </div>
      ) : (
        <Empty title="No organisations found">Try another name or place.</Empty>
      )}
    </PageGrid>
  );
}

/** An organisation's mark: its initials on its colour, rounded square. */
export function OrgMark({
  org,
  size = "md",
}: {
  org: Organization;
  size?: "md" | "lg";
}) {
  const initials = org.name
    .split(" ")
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid shrink-0 place-items-center rounded-[10px] font-semibold text-white",
        size === "lg" ? "size-14 text-lg" : "size-11 text-sm",
      )}
      style={{ backgroundColor: org.tone }}
    >
      {initials}
      {org.verified && (
        <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-(--card)">
          <svg viewBox="0 0 16 16" className="size-4 text-primary">
            <circle cx="8" cy="8" r="7" fill="currentColor" />
            <path
              d="m5.2 8.2 1.9 1.9 3.8-4"
              fill="none"
              stroke="#fff"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </span>
  );
}
