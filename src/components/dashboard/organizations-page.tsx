"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import { FollowPill } from "@/components/dashboard/follow-button";
import { Button } from "@/components/dashboard/kit/button";
import { useToast } from "@/components/dashboard/toast";
import { Empty, PageGrid, PageIntro, Toolbar } from "@/components/dashboard/ui";
import { useDebounced } from "@/hooks/use-debounced";
import {
  useOrgFollow,
  useOrganizations,
  useOrgTypes,
} from "@/hooks/use-organizations";
import { useSession } from "@/lib/auth/session";
import type { LiveOrg } from "@/lib/organizations/live";
import { cn } from "@/lib/utils";

/*
 * Organizations: civil society groups, NGOs and coalitions on the
 * platform. The search card with a Type pill; then the organizations
 * three to a row: the mark, name, type and place, what it does, and along
 * the bottom edge its followers, campaigns and Follow. Each opens its page.
 */
export function OrganizationsPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const s = useDebounced(q.trim());
  const types = useOrgTypes();
  const typeId = types.find((t) => t.name === type)?.id;
  const orgs = useOrganizations({
    per_page: 21,
    s: s || undefined,
    organization_type_id: typeId,
  });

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
        placeholder="Find an organization by name"
      >
        {types.length > 0 && (
          <FilterPills active={type ? 1 : 0} onClear={() => setType("")}>
            <FilterPill
              label="Type"
              allLabel="Any type"
              value={type}
              onChange={setType}
              options={types.map((t) => t.name)}
            />
          </FilterPills>
        )}
      </Toolbar>

      {orgs.list.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {orgs.list.map((o) => (
              <OrgCard key={o.id} org={o} />
            ))}
          </div>
          {orgs.more && (
            <Button
              variant="outline"
              block
              disabled={orgs.adding}
              onClick={orgs.more}
            >
              {orgs.adding ? "Loading…" : "Show more organizations"}
            </Button>
          )}
        </>
      ) : orgs.loading ? (
        <Empty title="Loading organizations…" />
      ) : orgs.problem ? (
        <Empty title={orgs.problem}>
          <Button variant="outline" size="md" onClick={orgs.retry}>
            Try again
          </Button>
        </Empty>
      ) : (
        <Empty
          title={s || type ? "No organizations found" : "No organizations yet"}
        >
          {s || type ? "Try another name or type." : null}
        </Empty>
      )}
    </PageGrid>
  );
}

function OrgCard({ org: o }: { org: LiveOrg }) {
  // Following changes the count here too.
  const [followers, setFollowers] = useState(o.followers);
  return (
    <article className="flex flex-col rounded-[7px] bg-(--card) p-4">
      <Link href={`/organizations/${o.id}`} className="group">
        <div className="flex gap-3.5">
          <OrgMark org={o} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.9375rem] font-semibold text-foreground group-hover:underline">
              {o.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">
              {[o.type, o.place].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
        <p className="mt-3 mb-4 line-clamp-2 text-[0.8125rem]/5 text-foreground/70">
          {o.about}
        </p>
      </Link>
      {/* Counts and Follow along the card's full width */}
      <div className="mt-auto flex items-center gap-4 border-t border-(--line) pt-3">
        <OrgCounts org={o} followers={followers} />
        <span className="ml-auto">
          <OrgFollow
            org={o}
            onChange={(on) =>
              setFollowers((n) => Math.max(0, n + (on ? 1 : -1)))
            }
          />
        </span>
      </div>
    </article>
  );
}

/** Followers and campaigns, small. */
export function OrgCounts({
  org: o,
  followers = o.followers,
}: {
  org: LiveOrg;
  followers?: number;
}) {
  return (
    <>
      <p className="text-xs text-muted">
        <span className="font-semibold text-foreground">
          {followers.toLocaleString("en-NG")}
        </span>{" "}
        {followers === 1 ? "follower" : "followers"}
      </p>
      <p className="text-xs text-muted">
        <span className="font-semibold text-foreground">{o.campaigns}</span>{" "}
        {o.campaigns === 1 ? "campaign" : "campaigns"}
      </p>
    </>
  );
}

/**
 * Follow an organization. Not shown for your own; signed-out people are
 * sent to log in.
 */
export function OrgFollow({
  org,
  big,
  onChange,
}: {
  org: LiveOrg;
  big?: boolean;
  /** Told once it's saved, e.g. to change the follower count. */
  onChange?: (on: boolean) => void;
}) {
  const { status } = useSession();
  const router = useRouter();
  const path = usePathname();
  const { on, toggle } = useOrgFollow(org.id, org.followed);
  const [toast, notify] = useToast();
  if (org.mine) return null;
  return (
    <>
      <FollowPill
        on={on}
        big={big}
        disabled={status === "loading"}
        onClick={async () => {
          if (status !== "in") {
            router.push(`/login?next=${encodeURIComponent(path)}`);
            return;
          }
          const r = await toggle();
          if (r.problem) notify(r.problem);
          else onChange?.(r.on);
        }}
      />
      {toast}
    </>
  );
}

/**
 * An organization's logo, or its initials on a soft, neutral rounded
 * square (calm, so pages aren't full of colour).
 */
export function OrgMark({
  org,
  size = "md",
  className,
}: {
  org: Pick<LiveOrg, "name" | "logo">;
  size?: "md" | "lg" | "xl";
  className?: string;
}) {
  const initials = org.name
    .split(" ")
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[10px] bg-(--subtle) font-semibold text-foreground/75",
        size === "xl"
          ? "size-16 text-lg sm:size-20"
          : size === "lg"
            ? "size-12 text-base"
            : "size-11 text-sm",
        className,
      )}
    >
      {org.logo ? (
        <Image
          src={org.logo}
          alt=""
          fill
          sizes="80px"
          className="object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}
