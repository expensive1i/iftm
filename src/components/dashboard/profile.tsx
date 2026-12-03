"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { PostCard } from "@/components/dashboard/post-card";
import { ThemeRow } from "@/components/dashboard/theme-toggle";
import { Empty, PageGrid, Tabs } from "@/components/dashboard/ui";
import {
  ChevronRightIcon,
  GroupsIcon,
  MessagesIcon,
  NotificationsIcon,
  OrganizationsIcon,
  PhotoIcon,
  ReportsIcon,
  SavedIcon,
  type IconComponent,
} from "@/components/icons";
import { unreadMessages, unreadNotifications } from "@/lib/dashboard/inbox";
import { posts, profile } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

/*
 * Your profile.
 *
 * Wide screens, kept calm: one header card with your photo, name, a single
 * line of details (handle, role, place, joined), the bio, the counts as
 * plain text, and Edit profile; the Reports / Field photos tabs sit at the
 * bottom of that card.
 *
 * Phones, like a mobile app's "Me" screen: your photo, name and details
 * centred, the counts in three columns, Edit profile across the width;
 * then the places the menu used to hold, as rows in separate blocks with
 * a fine line between rows (Saved, My groups, Organizations · Messages,
 * Notifications · Log out), with My reports and Field photos opening their
 * own pages (/profile/reports, /profile/photos).
 *
 * Wide screens show your reports, or your field photos, under the card.
 */
export function Profile() {
  const { person, bio, stats, joined, photos } = profile;
  const [tab, setTab] = useState<"posts" | "photos">("posts");
  const own = posts.filter((p) => p.author.handle === person.handle);

  const tabs = [
    { key: "posts", label: "Reports", count: own.length },
    { key: "photos", label: "Field photos", count: photos.length },
  ] as const;

  const editButton = (className?: string) => (
    <button
      type="button"
      className={cn(
        "h-9 shrink-0 rounded-md bg-(--hover) px-4 text-[0.8125rem] font-semibold text-foreground transition-colors hover:bg-(--subtle)",
        className,
      )}
    >
      Edit profile
    </button>
  );

  return (
    <PageGrid>
      {/* Wide screens: the header card */}
      <section className="hidden rounded-md bg-(--card) p-6 lg:block">
        <div className="flex items-start gap-5">
          <Avatar person={person} size="xl" className="size-20" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-foreground">
                  <Name person={person} />
                </h1>
                <p className="mt-0.5 text-[0.8125rem] text-muted">
                  @{person.handle} · {person.role} · {person.place} · {joined}
                </p>
              </div>
              {editButton()}
            </div>
            <p className="mt-3 max-w-2xl text-sm/6 text-foreground/75">{bio}</p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
              {stats.map((s) => (
                <span key={s.label}>
                  <span className="font-semibold text-foreground">
                    {s.value}
                  </span>{" "}
                  {s.label.toLowerCase()}
                </span>
              ))}
            </p>
          </div>
        </div>
        <div className="mt-5 border-t border-(--line) pt-3">
          <Tabs label="Profile" tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </section>

      {/* Phones: the app-style "Me" screen */}
      <div className="space-y-3 lg:hidden">
        <section className="rounded-md bg-(--card) px-5 pt-6 pb-5 text-center">
          <Avatar person={person} size="xl" className="mx-auto size-20" />
          <h1 className="mt-3 text-lg font-semibold text-foreground">
            <Name person={person} className="justify-center" />
          </h1>
          <p className="mt-0.5 text-[0.8125rem] text-muted">
            @{person.handle} · {person.role}
          </p>
          <p className="text-[0.8125rem] text-muted">
            {person.place} · {joined}
          </p>
          <p className="mx-auto mt-3 max-w-sm text-sm/6 text-foreground/75">
            {bio}
          </p>
          <dl className="mt-4 grid grid-cols-3 divide-x divide-(--line) border-y border-(--line) py-3">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="text-base font-semibold text-foreground">
                  {s.value}
                </dd>
                <dt className="text-xs text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
          {editButton("mt-4 w-full")}
        </section>

        <Block>
          <Row
            href="/profile/reports"
            icon={ReportsIcon}
            label="My reports"
            note={String(own.length)}
          />
          <Row
            href="/profile/photos"
            icon={PhotoIcon}
            label="Field photos"
            note={String(photos.length)}
          />
        </Block>

        <Block>
          <Row href="/saved" icon={SavedIcon} label="Saved" />
          <Row href="/groups" icon={GroupsIcon} label="My groups" />
          <Row
            href="/organizations"
            icon={OrganizationsIcon}
            label="Organizations"
          />
        </Block>

        <Block>
          <Row
            href="/messages"
            icon={MessagesIcon}
            label="Messages"
            count={unreadMessages}
          />
          <Row
            href="/notifications"
            icon={NotificationsIcon}
            label="Notifications"
            count={unreadNotifications}
          />
        </Block>

        <Block>
          <ThemeRow />
        </Block>

        <Block>
          <li>
            <Link
              href="/login"
              className="flex h-12 items-center justify-center text-sm font-semibold text-primary"
            >
              Log out
            </Link>
          </li>
        </Block>
      </div>

      {/* Wide screens: the tab's content. Phones open these as their own
          pages from the rows above. */}
      <div className="hidden lg:block">
        {tab === "posts" ? <ReportsList /> : <PhotoGrid />}
      </div>
    </PageGrid>
  );
}

/** A block of rows on the phone "Me" screen, a fine line between rows. */
function Block({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-(--line) overflow-hidden rounded-md bg-(--card)">
      {children}
    </ul>
  );
}

/** One row: icon, name, an optional red count, and a chevron. */
function Row({
  href,
  icon: Glyph,
  label,
  count = 0,
  note,
}: {
  href: string;
  icon: IconComponent;
  label: string;
  count?: number;
  /** A plain grey figure on the right, e.g. how many reports. */
  note?: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex h-12 items-center gap-3 px-4 text-sm text-foreground active:bg-(--hover)"
      >
        <Glyph className="size-5 shrink-0 text-foreground/60" />
        <span className="flex-1">{label}</span>
        {note && <span className="text-[0.8125rem] text-muted">{note}</span>}
        {count > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[0.6875rem] font-bold text-white">
            {count}
          </span>
        )}
        <ChevronRightIcon className="size-4 text-foreground/35" />
      </Link>
    </li>
  );
}

/** Your reports (posts). */
function ReportsList() {
  const own = posts.filter((p) => p.author.handle === profile.person.handle);
  return own.length > 0 ? (
    <div className="mx-auto w-full max-w-[45rem] space-y-3">
      {own.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  ) : (
    <Empty title="No reports yet">
      Your posts about public money will show here.
    </Empty>
  );
}

/** Your field photos, as an even grid. */
function PhotoGrid() {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
      {profile.photos.map((src) => (
        <li
          key={src}
          className="relative aspect-square overflow-hidden rounded-md bg-(--hover)"
        >
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 1280px) 240px, 45vw"
            className="object-cover"
          />
        </li>
      ))}
    </ul>
  );
}

/** A profile sub-page (My reports, Field photos): back to Profile, a title. */
function SubPage({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <PageGrid>
      <div className="page-title flex items-center gap-2 border-b border-(--line) pb-3">
        <Link
          href="/profile"
          aria-label="Back to profile"
          className="-ml-1.5 grid size-9 place-items-center rounded-md text-foreground/70 hover:bg-(--hover) hover:text-foreground"
        >
          <ChevronRightIcon className="size-5 rotate-180" />
        </Link>
        <div>
          <h1 className="text-base font-semibold text-foreground">{title}</h1>
          <p className="text-xs text-muted">{note}</p>
        </div>
      </div>
      {children}
    </PageGrid>
  );
}

/** /profile/reports */
export function ProfileReportsPage() {
  const n = posts.filter(
    (p) => p.author.handle === profile.person.handle,
  ).length;
  return (
    <SubPage title="My reports" note={`${n} ${n === 1 ? "report" : "reports"}`}>
      <ReportsList />
    </SubPage>
  );
}

/** /profile/photos */
export function ProfilePhotosPage() {
  const n = profile.photos.length;
  return (
    <SubPage title="Field photos" note={`${n} ${n === 1 ? "photo" : "photos"}`}>
      <PhotoGrid />
    </SubPage>
  );
}
