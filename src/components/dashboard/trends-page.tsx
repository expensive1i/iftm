"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  FilterMenu,
  FilterSelect,
  Labelled,
  PageGrid,
  PageIntro,
  Panel,
  Segmented,
  Toolbar,
} from "@/components/dashboard/ui";
import { campaigns, trends, type Trend } from "@/lib/dashboard/campaigns";

/*
 * Trends in Nigeria: the hashtags people are posting about this week,
 * ranked, each with its topic and state, a small line of the last seven
 * days, and how many posts. A toolbar card searches hashtags, and its
 * Filters panel narrows to rising ones, a topic or a state. On the side,
 * the campaigns with the most support.
 */
const TOPICS = [
  "Politics",
  "Water, Sanitation & Hygiene",
  "Education",
  "Health Care",
  "Road Construction",
  "Petition",
] as const;

const STATE_OPTIONS = [
  ...new Set(trends.map((t) => t.state).filter((x): x is string => !!x)),
].sort();

export function TrendsPage() {
  const [q, setQ] = useState("");
  const [rising, setRising] = useState(false);
  const [topic, setTopic] = useState("");
  const [state, setState] = useState("");
  const term = q.trim().toLowerCase().replace(/^#/, "");

  const list = trends.filter(
    (t) =>
      (!term || t.tag.toLowerCase().includes(term)) &&
      (!rising || t.week[6] > t.week[0]) &&
      (!topic || t.category === topic) &&
      (!state || t.state === state),
  );
  const top = [...campaigns].sort((a, b) => b.likes - a.likes).slice(0, 4);
  const active = [rising, topic, state].filter(Boolean).length;

  return (
    <PageGrid
      top={
        <>
          <PageIntro
            title="Trends"
            description="What people across Nigeria are tracking this week."
          />
          <Toolbar
            value={q}
            onChange={setQ}
            placeholder="Search hashtags"
            filters={
              <FilterMenu
                active={active}
                results={`${list.length} ${list.length === 1 ? "trend" : "trends"}`}
                onClear={() => {
                  setRising(false);
                  setTopic("");
                  setState("");
                }}
              >
                <Segmented
                  label="Show"
                  options={["All", "Rising"]}
                  value={rising ? "Rising" : "All"}
                  onChange={(v) => setRising(v === "Rising")}
                />
                <Labelled label="Topic">
                  <FilterSelect
                    label="Topic"
                    allLabel="All topics"
                    value={topic}
                    onChange={setTopic}
                    options={TOPICS}
                    className="w-full"
                  />
                </Labelled>
                <Labelled label="State">
                  <FilterSelect
                    label="State"
                    allLabel="All states"
                    value={state}
                    onChange={setState}
                    options={STATE_OPTIONS}
                    className="w-full"
                  />
                </Labelled>
              </FilterMenu>
            }
          />
        </>
      }
      aside={
        <Panel>
          <h2 className="text-[0.9375rem] font-semibold text-foreground">
            Most supported campaigns
          </h2>
          <ul className="mt-3 divide-y divide-(--line)">
            {top.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/campaigns/${c.id}`}
                  className="flex items-center gap-3 py-3"
                >
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-[7px] bg-(--subtle)">
                    {c.cover && (
                      <Image
                        src={c.cover}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-sm font-medium text-foreground">
                      {c.title}
                    </span>
                    <span className="text-xs text-muted">
                      {c.likes.toLocaleString("en-NG")} supporters
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      }
    >
      <Panel className="p-2">
        <h2 className="px-4 pt-3 pb-2 text-[0.9375rem] font-semibold text-foreground">
          Trending in Nigeria
          <span className="ml-2 text-xs font-normal text-muted">
            {list.length} {list.length === 1 ? "trend" : "trends"}
          </span>
        </h2>
        <ol>
          {list.map((t) => (
            <TrendRow key={t.tag} trend={t} rank={trends.indexOf(t) + 1} />
          ))}
        </ol>
        {list.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-muted">
            No trends match. Try other filters.
          </p>
        )}
      </Panel>
    </PageGrid>
  );
}

function TrendRow({ trend: t, rank }: { trend: Trend; rank: number }) {
  const rising = t.week[6] > t.week[0];
  return (
    <li className="flex items-center gap-3 border-b border-(--line) px-4 py-3.5 last:border-b-0 sm:gap-5">
      <span className="w-6 text-center text-sm font-bold text-primary">
        {rank}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[0.9375rem] font-semibold [overflow-wrap:anywhere] text-foreground">
          #{t.tag}
        </p>
        <p className="mt-0.5 text-xs text-foreground/60">
          {t.category === "General" ? "Across Nigeria" : t.category}
          {t.state && ` · ${t.state}`}
        </p>
      </div>
      <Sparkline values={t.week} rising={rising} />
      <div className="w-24 text-right">
        <p className="text-sm font-semibold text-foreground">
          {t.posts.toLocaleString("en-NG")}
        </p>
        <p className="text-xs text-foreground/60">posts</p>
      </div>
    </li>
  );
}

/** Seven days of posts as a small line: solid red when rising, light red when not. */
function Sparkline({ values, rising }: { values: number[]; rising: boolean }) {
  const w = 96;
  const h = 28;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const pts = values
    .map(
      (v, i) =>
        `${((i / (values.length - 1)) * w).toFixed(1)},${(h - 3 - ((v - min) / span) * (h - 6)).toFixed(1)}`,
    )
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="hidden h-7 w-24 shrink-0 sm:block"
      role="img"
      aria-label={rising ? "Rising this week" : "Steady or falling this week"}
    >
      <polyline
        points={pts}
        fill="none"
        stroke={rising ? "var(--primary)" : "rgb(211 0 15 / 0.35)"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
