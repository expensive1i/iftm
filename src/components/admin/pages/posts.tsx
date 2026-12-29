"use client";

import Image from "next/image";

import {
  contentBulk,
  ContentDecisions,
  contentMenu,
  SeeOnApp,
} from "@/components/admin/content-parts";
import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  Details,
  ItemCell,
  PanelHeading,
  PanelTabs,
  PersonCell,
  Stat,
  StatStrip,
  WIDE_COLUMN,
  When,
} from "@/components/admin/ui";
import { Avatar, Name } from "@/components/dashboard/avatar";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { Linked } from "@/components/dashboard/linked";
import { PhotoGallery } from "@/components/dashboard/photo-gallery";
import { CommentIcon, HeartIcon, PostsIcon } from "@/components/icons";
import { useContent } from "@/hooks/use-content";
import { figure, useDashboard } from "@/hooks/use-dashboard";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import { HIDDEN, postRow, SHOWING, type TeamPost } from "@/lib/admin/content";
import { count } from "@/lib/analytics/format";
import { adminListPosts, call, type AdminListPostsData } from "@/lib/api";
import { cn } from "@/lib/utils";

/*
 * Posts: everything people posted on the feed. Hide a post, show it again,
 * or delete it.
 */
type Query = NonNullable<AdminListPostsData["query"]>;

const load = async (query: Query) =>
  mapPage(
    await call(adminListPosts({ query }), "We couldn’t load the posts."),
    postRow,
  );

const status = (p: TeamPost) => (p.hidden ? "Hidden" : "Showing");

const columns: Column<TeamPost>[] = [
  {
    key: "text",
    header: "Post",
    className: WIDE_COLUMN,
    csv: (p) => p.text,
    cell: (p) => (
      <ItemCell
        photo={p.photo}
        icon={PostsIcon}
        title={p.text || "Photos only"}
        sub={p.place}
      />
    ),
  },
  {
    key: "author",
    header: "By",
    wide: true,
    csv: (p) => p.author.name,
    cell: (p) => <PersonCell person={p.author} />,
  },
  {
    key: "posted",
    header: "Posted",
    csv: (p) => p.postedAt ?? "",
    cell: (p) => <When iso={p.postedAt} />,
  },
  {
    key: "likes",
    header: "Likes",
    wide: true,
    className: "text-right",
    csv: (p) => p.post.likes,
    cell: (p) => <span className="tabular-nums">{count(p.post.likes)}</span>,
  },
  {
    key: "comments",
    header: "Comments",
    extra: true,
    csv: (p) => p.post.comments,
    cell: (p) => p.post.comments,
  },
  {
    key: "status",
    header: "Status",
    csv: status,
    cell: (p) => <Tag>{status(p)}</Tag>,
  },
];

export function PostsAdminPage() {
  const figures = useDashboard();
  const stats = figures.item?.stats;
  const table = useLiveTable(
    load,
    ({ tab }) => ({ status: Number(tab) || undefined }),
    { places: "world" },
  );
  const on = useContent<TeamPost>(() => {
    table.reload();
    figures.again();
  });
  const { open } = on;

  return (
    <AdminPage title="Posts" description="Everything posted on the feed.">
      <StatStrip>
        <Stat
          label="Posts"
          art="chat"
          value={figure(stats?.posts_count)}
          note="On the app"
        />
        <Stat
          label="Hidden"
          art="flag"
          value={figure(stats?.flagged_posts_count)}
          note="Reported, or hidden by the team"
        />
      </StatStrip>

      <DataTable
        live={table}
        columns={columns}
        rowId={(p) => p.id}
        fileName="posts"
        searchPlaceholder="Search what was posted"
        tabs={[
          { key: "", label: "All posts" },
          { key: String(SHOWING), label: "Showing" },
          { key: String(HIDDEN), label: "Hidden" },
        ]}
        onOpen={on.setOpen}
        card={(p) => <PostCard row={p} />}
        cardFlow="feed"
        rowMenu={(p) => contentMenu(p, on)}
        bulk={contentBulk(table.rows, on)}
      />

      <SidePanel
        open={!!open}
        onClose={() => on.setOpen(null)}
        title={open ? `Post by ${open.author.name}` : ""}
        top={
          open && (
            <>
              <When iso={open.postedAt} />
              <Tag>{status(open)}</Tag>
            </>
          )
        }
      >
        {open && (
          <PanelTabs
            key={open.id}
            tabs={[
              {
                label: "Post",
                content: (
                  <>
                    <PersonCell person={open.author} sub={open.place} />
                    <p className="mt-4 text-[0.9375rem] leading-7 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/85">
                      <Linked text={open.text} />
                    </p>
                    {open.post.photos.length > 0 && (
                      <PhotoGallery photos={open.post.photos} />
                    )}
                    <SeeOnApp item={open} />
                    <PanelHeading>What should happen to it?</PanelHeading>
                    <ContentDecisions item={open} on={on} />
                  </>
                ),
              },
              {
                label: "Details",
                content: (
                  <Details
                    rows={[
                      ["Posted", <When key="w" iso={open.postedAt} />],
                      ["Place", open.place || "—"],
                      ["Likes", count(open.post.likes)],
                      ["Comments", count(open.post.comments)],
                      ["Posted in", open.post.groupId ? "A group" : "The feed"],
                      ["Post number", String(open.apiId)],
                    ]}
                  />
                ),
              },
            ]}
          />
        )}
      </SidePanel>
      {on.windows}
    </AdminPage>
  );
}

/**
 * A post as it looks in the feed, for the grid view: who posted it and
 * when, the words, the photos, and how people reacted under a fine line.
 * Pick and ⋯ sit top right (from the table).
 */
function PostCard({ row: r }: { row: TeamPost }) {
  const { photos, likes, comments } = r.post;
  const more = photos.length - 2;
  return (
    <article className={cn("px-4 pt-4 pb-3", r.hidden && "opacity-55")}>
      <header className="flex items-center gap-2.5 pr-18">
        <Avatar person={r.author} size="sm" />
        <div className="min-w-0 flex-1">
          <Name
            person={r.author}
            className="text-sm font-semibold text-foreground"
          />
          <p className="truncate text-xs text-muted">
            <When iso={r.postedAt} />
            {r.place && ` · ${r.place}`}
          </p>
        </div>
      </header>

      {r.hidden && <Tag className="mt-3">Hidden</Tag>}
      <p className="row-title mt-2.5 line-clamp-3 text-sm/6 [overflow-wrap:anywhere] text-foreground/75">
        {r.text}
      </p>

      {photos.length > 0 && (
        <div
          className={cn(
            "mt-3 grid gap-1.5",
            photos.length > 1 && "grid-cols-2",
          )}
        >
          {photos.slice(0, 2).map((src, i) => (
            <span
              key={src}
              className={cn(
                "relative overflow-hidden rounded-[7px] bg-(--subtle)",
                photos.length > 1 ? "aspect-square" : "aspect-[4/3]",
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(min-width: 1280px) 25vw, (min-width: 640px) 40vw, 90vw"
                className="object-cover"
              />
              {i === 1 && more > 0 && (
                <span className="absolute inset-0 grid place-items-center bg-black/45 text-lg font-semibold text-white">
                  +{more}
                </span>
              )}
            </span>
          ))}
        </div>
      )}

      <footer className="mt-3 flex items-center gap-4 border-t border-(--line) pt-2.5 text-xs text-foreground/65 tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <HeartIcon className="size-4" />
          {count(likes)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CommentIcon className="size-4" />
          {count(comments)}
        </span>
      </footer>
    </article>
  );
}
