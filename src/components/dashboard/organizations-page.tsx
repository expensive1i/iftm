"use client";

import { useState } from "react";

import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import { FollowButton } from "@/components/dashboard/follow-button";
import { Empty, PageGrid, PageIntro, Toolbar } from "@/components/dashboard/ui";
import { VerifiedIcon } from "@/components/icons";
import { organizations, type Organization } from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * Organisations: civil society groups, NGOs and coalitions on the
 * platform. The search card with a Type pill; then the organisations three
 * to a row, in the same shape as the group cards: the mark, name, type and
 * place, what it does, and along the bottom edge its followers, campaigns
 * and Follow.
 */
const TYPES = [...new Set(organizations.map((o) => o.type))].sort();

export function OrganizationsPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const term = q.trim().toLowerCase();
  const list = organizations.filter(
    (o) =>
      (!type || o.type === type) &&
      (!term ||
        `${o.name} ${o.type} ${o.place} ${o.about}`
          .toLowerCase()
          .includes(term)),
  );

  return (
    <PageGrid>
      <PageIntro
        title="Organizations"
        description="Groups following the money with you, from community networks to national NGOs."
      />

      <Toolbar
        filterCount={type ? 1 : 0}
        value={q}
        onChange={setQ}
        placeholder="Find an organisation by name, type or place"
      >
        <FilterPills active={type ? 1 : 0} onClear={() => setType("")}>
          <FilterPill
            label="Type"
            allLabel="Any type"
            value={type}
            onChange={setType}
            options={TYPES}
          />
        </FilterPills>
      </Toolbar>

      {list.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((o) => (
            <article
              key={o.id}
              className="flex flex-col rounded-[7px] bg-(--card) p-4"
            >
              <div className="flex gap-3.5">
                <OrgMark org={o} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.9375rem] font-semibold text-foreground">
                    {o.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {o.type} · {o.place}
                  </p>
                </div>
              </div>
              <p className="mt-3 mb-4 line-clamp-2 text-[0.8125rem]/5 text-foreground/70">
                {o.about}
              </p>
              {/* Counts and Follow along the card's full width */}
              <div className="mt-auto flex items-center gap-4 border-t border-(--line) pt-3">
                <p className="text-xs text-muted">
                  <span className="font-semibold text-foreground">
                    {o.followers.toLocaleString("en-NG")}
                  </span>{" "}
                  followers
                </p>
                <p className="text-xs text-muted">
                  <span className="font-semibold text-foreground">
                    {o.campaigns}
                  </span>{" "}
                  campaigns
                </p>
                <span className="ml-auto">
                  <FollowButton />
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty title="No organisations found">Try another name or type.</Empty>
      )}
    </PageGrid>
  );
}

/**
 * An organisation's mark: its initials on a soft, neutral rounded square
 * (calm, so pages aren't full of colour), with the verified tick.
 */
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
        "relative grid shrink-0 place-items-center rounded-[10px] bg-(--subtle) font-semibold text-foreground/75",
        size === "lg" ? "size-12 text-base" : "size-11 text-sm",
      )}
    >
      {initials}
      {org.verified && (
        <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-(--card)">
          <VerifiedIcon className="size-4 text-[#1D9BF0]" />
        </span>
      )}
    </span>
  );
}
