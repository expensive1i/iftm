"use client";

import { useMemo, useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import { FollowButton } from "@/components/dashboard/follow-button";
import { OrgMark } from "@/components/dashboard/organizations-page";
import {
  Empty,
  FilterSelect,
  PageGrid,
  PageIntro,
  Panel,
  ExpandingSearch,
  SearchSelect,
} from "@/components/dashboard/ui";
import {
  CATEGORIES,
  STATES,
  STATUSES,
  campaigns,
  organizations,
} from "@/lib/dashboard/campaigns";
import { me, people } from "@/lib/dashboard/sample";
import { takePendingSearch } from "@/lib/dashboard/search";
import { cn } from "@/lib/utils";

/*
 * Discover: search in the page header; the results, with a count, in the
 * main column; and the filters in the side column (what you're looking
 * for, state, status, and the project list with counts, click to filter).
 */
const PEOPLE = "People & organisations";

export function DiscoverPage() {
  // "" = campaigns, or PEOPLE
  const [view, setView] = useState("");
  // Starts with whatever was typed in the top bar search, if anything.
  const [q, setQ] = useState(takePendingSearch);
  const [state, setState] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const term = q.trim().toLowerCase();

  const found = useMemo(
    () =>
      campaigns.filter(
        (c) =>
          (!state || c.state === state) &&
          (!status || c.status === status) &&
          (!category || c.category === category) &&
          (!term || c.title.toLowerCase().includes(term)),
      ),
    [state, status, category, term],
  );

  const persons = Object.values(people).filter(
    (p) =>
      p.handle !== me.handle &&
      (!term || `${p.name} ${p.role} ${p.place}`.toLowerCase().includes(term)),
  );
  const orgs = organizations.filter(
    (o) =>
      !term || `${o.name} ${o.type} ${o.place}`.toLowerCase().includes(term),
  );

  return (
    <PageGrid
      aside={
        <Panel>
          <div className="flex items-center justify-between">
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              Filters
            </h2>
            {(state || status || category || view) && (
              <button
                type="button"
                onClick={() => {
                  setView("");
                  setState("");
                  setStatus("");
                  setCategory("");
                }}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="mt-4 space-y-4">
            <Labelled label="Looking for">
              <FilterSelect
                filled
                label="Looking for"
                allLabel="Campaigns"
                value={view}
                onChange={setView}
                options={[PEOPLE]}
                className="w-full"
              />
            </Labelled>
            {!view && (
              <>
                <Labelled label="State">
                  <SearchSelect
                    filled
                    label="States"
                    allLabel="All states"
                    value={state}
                    onChange={setState}
                    options={STATES}
                  />
                </Labelled>
                <Labelled label="Status">
                  <FilterSelect
                    filled
                    label="Status"
                    allLabel="All statuses"
                    value={status}
                    onChange={setStatus}
                    options={STATUSES}
                    className="w-full"
                  />
                </Labelled>
              </>
            )}
          </div>

          {!view && (
            <div className="mt-5 border-t border-(--line) pt-4">
              <p className="px-1 text-xs font-semibold text-foreground/70">
                Project
              </p>
              <ul className="mt-2 space-y-0.5">
                {CATEGORIES.map((cat) => {
                  const n = campaigns.filter((c) => c.category === cat).length;
                  const on = category === cat;
                  return (
                    <li key={cat}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setCategory(on ? "" : cat)}
                        className={cn(
                          "flex h-9 w-full items-center rounded-[7px] px-3 text-left text-sm transition-colors",
                          on
                            ? "bg-(--tint) font-semibold text-primary"
                            : "text-foreground/75 hover:bg-(--hover)",
                        )}
                      >
                        {cat}
                        <span className="ml-auto text-xs text-muted">{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </Panel>
      }
    >
      <PageIntro
        title="Discover"
        description="Find campaigns, trackers and organisations near you."
        action={
          <ExpandingSearch
            value={q}
            onChange={setQ}
            placeholder={
              view ? "Search people and organisations" : "Search campaigns"
            }
          />
        }
      />

      <p className="text-sm text-muted">
        {view ? (
          <>
            <span className="font-semibold text-foreground">
              {persons.length + orgs.length}
            </span>{" "}
            people and organisations
          </>
        ) : (
          <>
            <span className="font-semibold text-foreground">
              {found.length}
            </span>{" "}
            {found.length === 1 ? "campaign" : "campaigns"} in{" "}
            {state || "Nigeria"}
            {status && ` · ${status}`}
            {category && ` · ${category}`}
          </>
        )}
      </p>

      {!view ? (
        found.length > 0 ? (
          <CampaignGrid>
            {found.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </CampaignGrid>
        ) : (
          <Empty title="No campaigns found">
            Try another state, status or category.
          </Empty>
        )
      ) : (
        <div className="space-y-5">
          <Panel>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              People
            </h2>
            <ul className="mt-2 divide-y divide-(--line)">
              {persons.map((p) => (
                <li key={p.handle} className="flex items-center gap-3 py-3.5">
                  <Avatar person={p} />
                  <div className="min-w-0 flex-1">
                    <Name
                      person={p}
                      className="text-sm font-semibold text-foreground"
                    />
                    <p className="text-xs text-muted">
                      {p.role} · {p.place}
                    </p>
                  </div>
                  <FollowButton />
                </li>
              ))}
              {persons.length === 0 && (
                <li className="py-6 text-sm text-muted">No people found.</li>
              )}
            </ul>
          </Panel>
          <Panel>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              Organisations
            </h2>
            <ul className="mt-2 divide-y divide-(--line)">
              {orgs.map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-3.5">
                  <OrgMark org={o} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {o.name}
                    </p>
                    <p className="text-xs text-muted">
                      {o.type} · {o.place}
                    </p>
                  </div>
                  <FollowButton />
                </li>
              ))}
              {orgs.length === 0 && (
                <li className="py-6 text-sm text-muted">
                  No organisations found.
                </li>
              )}
            </ul>
          </Panel>
        </div>
      )}
    </PageGrid>
  );
}

/** A filter with a small label above it. */
function Labelled({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 px-1 text-xs font-semibold text-foreground/70">
        {label}
      </p>
      {children}
    </div>
  );
}
