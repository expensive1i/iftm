"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { CampaignComments } from "@/components/dashboard/campaign-comments";
import { CampaignPhoto } from "@/components/dashboard/campaign-photo";
import { CampaignRows } from "@/components/dashboard/campaign-row";
import { FollowButton } from "@/components/dashboard/follow-button";
import { PersonLink } from "@/components/dashboard/person-link";
import { PhotoGallery } from "@/components/dashboard/photo-gallery";
import { Panel, SpendBar, StatusBadge } from "@/components/dashboard/ui";
import {
  ChevronRightIcon,
  CommentIcon,
  HeartIcon,
  LinkIcon,
  NearMeIcon,
  EyeIcon,
  SavedIcon,
  type IconComponent,
} from "@/components/icons";
import { useReactions } from "@/hooks/use-reactions";
import { call, getCampaign } from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { placeOf, type LiveCampaign } from "@/lib/campaigns/live";
import { amount } from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * One campaign. Main column: the cover photo, status and category, the
 * title, who started it, like / comments / views / Copy link / Save, the
 * full story with its photos and files, and the comments. Side: the money
 * (budget, amount spent, the bar), where it is, and other campaigns.
 */

/** The page is the same for everyone; this is what you liked and saved. */
async function readMine(id: number) {
  const r = await call(getCampaign({ path: { id: String(id) } }));
  if (!r.ok) return null;
  const x = r.body.data;
  return {
    likes: x.likes_count,
    comments: x.comments_count,
    liked: x.is_liked,
    saved: x.is_bookmarked,
  };
}

export function CampaignDetail({
  campaign: c,
  related,
}: {
  campaign: LiveCampaign;
  related: LiveCampaign[];
}) {
  const signedIn = useSession().status === "in";
  const [copied, setCopied] = useState(false);
  const mine = useReactions(
    "campaign",
    c.apiId,
    { likes: c.likes, comments: c.commentCount, liked: false, saved: false },
    readMine,
  );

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
              <CampaignPhoto
                src={c.cover}
                priority
                sizes="(min-width: 1280px) 720px, 70vw"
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
              <PersonLink person={c.author}>
                <Avatar person={c.author} size="md" />
              </PersonLink>
              <div className="min-w-0 flex-1">
                <PersonLink person={c.author} className="hover:underline">
                  <Name
                    person={c.author}
                    className="text-sm font-semibold text-foreground"
                  />
                </PersonLink>
                {c.time && (
                  <p className="text-[0.6875rem] text-muted">
                    Started {c.time}
                  </p>
                )}
              </div>
              {signedIn && <FollowButton person={c.author} />}
            </div>

            {/* Its numbers and actions */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-(--line) py-1.5 text-[0.8125rem] text-foreground/70">
              <Action
                onClick={mine.like}
                pressed={mine.liked}
                className="-ml-2.5"
              >
                <HeartIcon active={mine.liked} className="size-4" />
                {mine.likes.toLocaleString("en-NG")}{" "}
                {mine.likes === 1 ? "like" : "likes"}
              </Action>
              <Stat
                icon={CommentIcon}
                n={mine.comments}
                one="comment"
                many="comments"
              />
              <Stat icon={EyeIcon} n={c.views} one="view" many="views" />
              <span className="ml-auto flex items-center">
                <Action onClick={copy}>
                  <LinkIcon className="size-4" />
                  {copied ? "Copied" : "Copy link"}
                </Action>
                <Action onClick={mine.save} pressed={mine.saved}>
                  <SavedIcon active={mine.saved} className="size-4" />
                  {mine.saved ? "Saved" : "Save"}
                </Action>
              </span>
            </div>
            {mine.problem && (
              <p role="alert" className="mt-3 text-[0.8125rem] text-primary">
                {mine.problem}
              </p>
            )}

            <div className="mt-4 space-y-3 text-sm/6 [overflow-wrap:anywhere] text-foreground/80">
              {c.body.map((p, k) => (
                <p key={k}>{p}</p>
              ))}
            </div>
            {c.photos.length > 0 && <PhotoGallery photos={c.photos} />}
            {c.files.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {c.files.map((f) => (
                  <li key={f.url}>
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-(--link) hover:underline"
                    >
                      <LinkIcon className="size-4" />
                      {f.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>

        <CampaignComments
          campaign={c}
          count={mine.comments}
          onAdded={mine.commented}
        />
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
                      {amount(c.budget, c.currency)}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">Amount spent</dt>
                    {c.spent !== undefined ? (
                      <dd className="mt-0.5 text-lg font-semibold break-words text-foreground">
                        {amount(c.spent, c.currency)}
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
                  <dd className="font-medium text-foreground">{placeOf(c)}</dd>
                </div>
              </div>
            </dl>
          </Panel>

          {related.length > 0 && (
            <Panel>
              <h2 className="text-[0.9375rem] font-semibold text-foreground">
                More campaigns
              </h2>
              <CampaignRows campaigns={related} note={(r) => r.state} />
            </Panel>
          )}
        </div>
      </aside>
    </div>
  );
}

/** One of its numbers: "12 likes". */
function Stat({
  icon: Icon,
  n,
  one,
  many,
}: {
  icon: IconComponent;
  n: number;
  one: string;
  many: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-4" />
      {n.toLocaleString("en-NG")} {n === 1 ? one : many}
    </span>
  );
}

/** A small button in that row; red while it's on. */
function Action({
  children,
  onClick,
  pressed,
  className,
}: {
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 font-medium whitespace-nowrap transition-colors hover:bg-(--hover)",
        pressed ? "text-primary" : "hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}
