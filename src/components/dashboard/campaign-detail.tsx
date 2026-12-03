"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { FollowButton } from "@/components/dashboard/follow-button";
import { Panel, SpendBar, StatusBadge } from "@/components/dashboard/ui";
import {
  ChevronRightIcon,
  CommentIcon,
  HeartIcon,
  LinkIcon,
  NearMeIcon,
  SavedIcon,
  ShareIcon,
} from "@/components/icons";
import { campaigns, naira, type Campaign } from "@/lib/dashboard/campaigns";
import { me } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

/*
 * One campaign. Main column: the cover photo, status and category, the
 * title, who started it (with Follow), like / comment / share / copy link /
 * save, the full story, and the comments with a box to add one. Side: the
 * money (budget, amount spent, the bar), where it is, how many people
 * follow it, and other campaigns in the same category.
 */
export function CampaignDetail({ campaign: c }: { campaign: Campaign }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const related = campaigns
    .filter((x) => x.id !== c.id && x.category === c.category)
    .concat(campaigns.filter((x) => x.id !== c.id && x.category !== c.category))
    .slice(0, 3);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 px-3 pt-5 pb-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <nav
        aria-label="Breadcrumb"
        // Its own full-width row, so the card and the side column start level.
        // Phones: the top bar has ‹ back and the page name instead.
        className="hidden items-center gap-1 text-xs text-muted lg:col-span-full lg:flex"
      >
        <Link href="/campaigns" className="hover:text-foreground">
          Campaigns
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <span className="truncate text-foreground">{c.title}</span>
      </nav>
      <div className="min-w-0 space-y-3">
        <article className="overflow-hidden rounded-[7px] bg-(--card)">
          {c.cover && (
            <div className="relative m-3 mb-0 aspect-[2/1] overflow-hidden rounded-[5px] bg-(--subtle) sm:aspect-[5/2]">
              <Image
                src={c.cover}
                alt=""
                fill
                priority
                sizes="(min-width: 1280px) 720px, 70vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="px-4 pt-4 pb-5 sm:px-5">
            <div className="flex items-center gap-2">
              <StatusBadge status={c.status} />
              <span className="text-xs text-muted">{c.category}</span>
            </div>
            <h1 className="mt-2.5 text-lg/snug font-semibold text-balance text-foreground">
              {c.title}
            </h1>

            <div className="mt-4 flex items-center gap-2.5">
              <Avatar person={c.author} size="md" />
              <div className="min-w-0 flex-1">
                <Name
                  person={c.author}
                  className="text-sm font-semibold text-foreground"
                />
                <p className="text-[0.6875rem] text-muted">
                  {c.author.role} · started {c.time}
                </p>
              </div>
              {c.author.handle !== me.handle && <FollowButton />}
            </div>

            {/* Actions */}
            <div className="mt-4 flex flex-wrap items-center gap-0.5 border-y border-(--line) py-1.5">
              <Action
                label={String(c.likes + (liked ? 1 : 0))}
                name="Like"
                onClick={() => setLiked((l) => !l)}
                pressed={liked}
                className={cn(liked && "text-primary hover:text-primary")}
              >
                <HeartIcon active={liked} className="size-4" />
              </Action>
              <Action label={String(c.comments.length)} name="Comments">
                <CommentIcon className="size-4" />
              </Action>
              <Action label="Share" name="Share">
                <ShareIcon className="size-4" />
              </Action>
              <Action
                label={copied ? "Copied" : "Copy link"}
                name="Copy link"
                onClick={copy}
              >
                <LinkIcon className="size-4" />
              </Action>
              <button
                type="button"
                onClick={() => setSaved((s) => !s)}
                aria-pressed={saved}
                className={cn(
                  "ml-auto inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[0.8125rem] font-medium transition-colors",
                  saved
                    ? "bg-(--tint) text-primary"
                    : "text-foreground/70 hover:bg-(--hover) hover:text-foreground",
                )}
              >
                <SavedIcon active={saved} className="size-4" />
                {saved ? "Saved" : "Save"}
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm/6 text-foreground/80">
              {c.body.map((p, k) => (
                <p key={k}>{p}</p>
              ))}
            </div>
          </div>
        </article>

        {/* Comments */}
        <Panel>
          <h2 className="text-[0.9375rem] font-semibold text-foreground">
            Comments{" "}
            <span className="font-normal text-muted">{c.comments.length}</span>
          </h2>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-4 flex items-center gap-3"
          >
            <Avatar person={me} size="sm" />
            <input
              placeholder="Add an update or a comment…"
              aria-label="Add a comment"
              className="h-10 flex-1 rounded-[7px] border border-(--field-line) bg-(--card) px-4 text-sm outline-none placeholder:text-muted focus:ring-primary"
            />
          </form>
          {c.comments.length === 0 ? (
            <p className="mt-5 text-sm text-muted">
              No comments yet. Been to the site? Share what you saw.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-(--line)">
              {c.comments.map((m, k) => (
                <li key={k} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                  <Avatar person={m.who} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-semibold text-foreground">
                        {m.who.name}
                      </span>{" "}
                      <span className="text-xs text-muted">{m.time}</span>
                    </p>
                    <p className="mt-0.5 text-sm/6 text-foreground/75">
                      {m.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <aside>
        <div className="space-y-3 lg:sticky lg:top-19">
          <Panel>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              The money
            </h2>
            {c.budget !== undefined ? (
              <>
                <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-x-4 gap-y-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">Budget</dt>
                    <dd className="mt-0.5 text-lg font-semibold break-words text-foreground">
                      {naira(c.budget)}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">Amount spent</dt>
                    {c.spent !== undefined ? (
                      <dd className="mt-0.5 text-lg font-semibold break-words text-foreground">
                        {naira(c.spent)}
                      </dd>
                    ) : (
                      <dd className="mt-1 text-sm font-medium text-foreground/60">
                        Not published yet
                      </dd>
                    )}
                  </div>
                </dl>
                {c.spent !== undefined && (
                  <SpendBar
                    budget={c.budget}
                    spent={c.spent}
                    className="mt-4"
                  />
                )}
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No budget has been published for this project yet.
              </p>
            )}
          </Panel>

          <Panel>
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <NearMeIcon className="mt-0.5 size-4 text-(--ink-accent)" />
                <div>
                  <dt className="text-xs text-muted">Location</dt>
                  <dd className="font-medium text-foreground">
                    {c.lga}, {c.state}, Nigeria
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <HeartIcon className="mt-0.5 size-5 text-primary" />
                <div>
                  <dt className="text-xs text-muted">
                    Following this campaign
                  </dt>
                  <dd className="font-medium text-foreground">
                    {c.followers.toLocaleString("en-NG")} people
                  </dd>
                </div>
              </div>
            </dl>
          </Panel>

          <Panel>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              More campaigns
            </h2>
            <ul className="mt-3 divide-y divide-(--line)">
              {related.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/campaigns/${r.id}`}
                    className="flex items-center gap-3 py-3"
                  >
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-[5px] bg-(--subtle)">
                      {r.cover && (
                        <Image
                          src={r.cover}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[0.8125rem] font-medium text-foreground">
                        {r.title}
                      </span>
                      <span className="text-xs text-muted">{r.state}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </aside>
    </div>
  );
}

function Action({
  children,
  label,
  name,
  onClick,
  pressed,
  className,
}: {
  children: React.ReactNode;
  label: string;
  name: string;
  onClick?: () => void;
  pressed?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={name === label ? name : `${name} (${label})`}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[0.8125rem] whitespace-nowrap text-foreground/70 transition-colors hover:bg-(--hover) hover:text-foreground",
        className,
      )}
    >
      {children}
      {label}
    </button>
  );
}
