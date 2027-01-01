"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { EditProfile } from "@/components/dashboard/edit-profile";
import { Button } from "@/components/dashboard/kit/button";
import { CampaignRows } from "@/components/dashboard/campaign-row";
import { CountBadge } from "@/components/dashboard/kit/count-badge";
import { PostList } from "@/components/dashboard/post-list";
import {
  PhotoGrid,
  photosOf,
  ProfileLinks,
  ProfileStats,
} from "@/components/dashboard/profile-bits";
import { ThemeRow } from "@/components/dashboard/theme-toggle";
import { Empty, PageGrid, Tabs } from "@/components/dashboard/ui";
import {
  ChevronRightIcon,
  EditIcon,
  GroupsIcon,
  MessagesIcon,
  NearMeIcon,
  NotificationsIcon,
  OrganizationsIcon,
  PhotoIcon,
  ReportsIcon,
  SavedIcon,
  SmartReportIcon,
  type IconComponent,
} from "@/components/icons";
import { useCampaigns } from "@/hooks/use-campaigns";
import { usePosts, type Posts } from "@/hooks/use-posts";
import { useUnreadMessages } from "@/hooks/use-messages";
import { unreadNotifications } from "@/lib/dashboard/inbox";
import { signOut } from "@/lib/auth/session";
import { useMe } from "@/lib/dashboard/me-store";

/*
 * Your profile.
 *
 * Wide screens: one header card with your photo, name, details, bio, links
 * and counts, and the Posts / Photos tabs at its bottom, with the tab's
 * content under it.
 *
 * Phones, like a mobile app's "Me" screen: the same centred, then the
 * places the menu used to hold, as rows in separate blocks. My posts and
 * My photos open their own pages (/profile/reports, /profile/photos).
 */
export function Profile() {
  const unreadMessages = useUnreadMessages();
  const { person, bio, links, stats, joined } = useMe();
  const posts = useMyPosts();
  const photos = photosOf(posts.list);
  const campaigns = useCampaigns(
    person.id ? { user_id: person.id, per_page: 4 } : null,
  ).list;
  const [tab, setTab] = useState<"posts" | "photos">("posts");
  const [editing, setEditing] = useState(false);

  const tabs = [
    { key: "posts", label: "Posts", count: posts.total },
    { key: "photos", label: "Photos", count: photos.length },
  ] as const;

  const editButton = (className?: string) => (
    <Button
      variant="outline"
      size="md"
      onClick={() => setEditing(true)}
      className={className}
    >
      <EditIcon className="size-4" />
      Edit profile
    </Button>
  );

  return (
    <PageGrid
      asideOnPhones={false}
      aside={
        <>
          {/* Your photos, a peek */}
          {photos.length > 0 && (
            <section className="rounded-md bg-(--card) p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Photos
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("photos")}
                  className="text-xs font-semibold text-(--ink-accent) hover:underline"
                >
                  See all
                </button>
              </div>
              <ul className="mt-3 grid grid-cols-3 gap-1.5">
                {photos.slice(0, 6).map((src) => (
                  <li
                    key={src}
                    className="relative aspect-square overflow-hidden rounded-[5px] bg-(--subtle)"
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="100px"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-md bg-(--card) p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Your campaigns
            </h2>
            {campaigns.length > 0 ? (
              <CampaignRows campaigns={campaigns} note={(c) => c.status} />
            ) : (
              <p className="mt-2 text-[0.8125rem] text-muted">
                None yet.{" "}
                <Link
                  href="/campaigns/new"
                  className="font-semibold text-(--ink-accent) hover:underline"
                >
                  Start one
                </Link>
              </p>
            )}
          </section>
        </>
      }
    >
      {/* Wide screens: the header card */}
      <section className="hidden overflow-hidden rounded-md bg-(--card) lg:block">
        {/* A quiet brand band behind the photo */}
        <div
          aria-hidden
          className="h-24 bg-[linear-gradient(120deg,var(--tint-strong),var(--tint)_55%,transparent)]"
        />
        <div className="px-6 pb-4">
          <div className="flex items-end justify-between gap-4">
            <Avatar
              person={person}
              size="xl"
              className="-mt-12 size-24 ring-4 ring-(--card)"
            />
            <div className="flex gap-2">
              <Button variant="ghost" size="md" onClick={() => void signOut()}>
                Log out
              </Button>
              {editButton()}
            </div>
          </div>
          <h1 className="mt-3 text-lg font-semibold text-foreground">
            <Name person={person} />
          </h1>
          <p className="text-[0.8125rem] text-muted">
            @{person.handle} · {person.role}
          </p>
          {bio && (
            <p className="mt-2.5 max-w-2xl text-sm/6 text-foreground/80">
              {bio}
            </p>
          )}
          <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            {person.place && (
              <span className="inline-flex items-center gap-1">
                <NearMeIcon className="size-3.5" />
                {person.place}
              </span>
            )}
            {joined && <span>{joined}</span>}
          </p>
          <ProfileLinks links={links} className="mt-2.5" />
          <div className="mt-3">
            <ProfileStats id={person.id} stats={stats} />
          </div>
        </div>
        <div className="border-t border-(--line) px-4 py-2">
          <Tabs label="Profile" tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </section>

      {/* Phones: the app-style "Me" screen */}
      <div className="space-y-3 lg:hidden">
        <section className="rounded-md bg-(--card) px-5 pt-6 pb-5 text-center">
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="Change your photo"
            className="relative mx-auto block rounded-full"
          >
            <Avatar person={person} size="xl" className="size-20" />
            <span className="absolute right-0 bottom-0 grid size-6 place-items-center rounded-full bg-primary text-white ring-2 ring-(--card)">
              <EditIcon className="size-3" />
            </span>
          </button>
          <h1 className="mt-3 text-lg font-semibold text-foreground">
            <Name person={person} className="justify-center" />
          </h1>
          <p className="mt-0.5 text-[0.8125rem] text-muted">
            @{person.handle} · {person.role}
          </p>
          <p className="text-[0.8125rem] text-muted">
            {[person.place, joined].filter(Boolean).join(" · ")}
          </p>
          {bio && (
            <p className="mx-auto mt-3 max-w-sm text-sm/6 text-foreground/75">
              {bio}
            </p>
          )}
          <ProfileLinks links={links} className="mt-2 justify-center" />
          <div className="mt-4">
            <ProfileStats id={person.id} stats={stats} columns />
          </div>
          {editButton("mt-4 w-full")}
        </section>

        <Block>
          <Row
            href="/profile/reports"
            icon={ReportsIcon}
            label="My posts"
            note={String(posts.total)}
          />
          <Row
            href="/profile/photos"
            icon={PhotoIcon}
            label="My photos"
            note={String(photos.length)}
          />
          <Row
            href="/smart-report/mine"
            icon={SmartReportIcon}
            label="My reports"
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
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex h-12 w-full items-center justify-center text-sm font-semibold text-primary"
            >
              Log out
            </button>
          </li>
        </Block>
      </div>

      {/* Wide screens: the tab's content. Phones open these as their own
          pages from the rows above. */}
      <div className="hidden lg:block">
        {tab === "posts" ? (
          <MyPosts posts={posts} />
        ) : (
          <PhotoGrid photos={photos} loading={posts.loading} />
        )}
      </div>

      <EditProfile open={editing} onClose={() => setEditing(false)} />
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
        <CountBadge count={count} />
        <ChevronRightIcon className="size-4 text-foreground/35" />
      </Link>
    </li>
  );
}

/** Your posts, enough at once for the photos too. */
function useMyPosts() {
  const { id } = useMe().person;
  return usePosts(id ? { user_id: id, per_page: 30 } : null);
}

function MyPosts({ posts }: { posts: Posts }) {
  return (
    <PostList
      posts={posts}
      empty={
        <Empty title="No posts yet">
          Your posts about public money will show here.
        </Empty>
      }
    />
  );
}

/** A profile sub-page (My posts, My photos): back to Profile, a title. */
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
  const posts = useMyPosts();
  const n = posts.total;
  return (
    <SubPage title="My posts" note={`${n} ${n === 1 ? "post" : "posts"}`}>
      <MyPosts posts={posts} />
    </SubPage>
  );
}

/** /profile/photos */
export function ProfilePhotosPage() {
  const posts = useMyPosts();
  const photos = photosOf(posts.list);
  const n = photos.length;
  return (
    <SubPage title="My photos" note={`${n} ${n === 1 ? "photo" : "photos"}`}>
      <PhotoGrid photos={photos} loading={posts.loading} />
    </SubPage>
  );
}
