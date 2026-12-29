"use client";

import {
  ContentDecisions,
  contentMenu,
} from "@/components/admin/content-parts";
import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  ItemCell,
  PanelHeading,
  PersonCell,
  Stat,
  StatStrip,
  WIDE_COLUMN,
  When,
} from "@/components/admin/ui";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { PhotoGallery } from "@/components/dashboard/photo-gallery";
import {
  CampaignsIcon,
  CheckCircleIcon,
  CommentIcon,
  PostsIcon,
  TrashIcon,
} from "@/components/icons";
import { useContent } from "@/hooks/use-content";
import { figure, useDashboard } from "@/hooks/use-dashboard";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import {
  campaignRow,
  commentRow,
  postRow,
  type Content,
  type Kind,
} from "@/lib/admin/content";
import {
  adminListFlaggedCampaigns,
  adminListFlaggedComments,
  adminListFlaggedPosts,
  call,
  type AdminListFlaggedPostsData,
  type Campaign,
  type Comment,
  type Post,
} from "@/lib/api";

/*
 * Reported content: posts, comments and campaigns hidden from the app
 * because three people reported them, or someone on the team hid them. For
 * each one the team decides: put it back, or delete it.
 */
type Query = NonNullable<AdminListFlaggedPostsData["query"]> & { kind: Kind };

const FAILED = "We couldn’t load what was reported.";
const load = async ({ kind, ...query }: Query) => {
  if (kind === "post")
    return mapPage<Post, Content>(
      await call(adminListFlaggedPosts({ query }), FAILED),
      postRow,
    );
  if (kind === "comment")
    return mapPage<Comment, Content>(
      await call(adminListFlaggedComments({ query }), FAILED),
      commentRow,
    );
  return mapPage<Campaign, Content>(
    await call(adminListFlaggedCampaigns({ query }), FAILED),
    campaignRow,
  );
};

const KINDS = [
  { key: "post", label: "Posts", icon: PostsIcon },
  { key: "comment", label: "Comments", icon: CommentIcon },
  { key: "campaign", label: "Campaigns", icon: CampaignsIcon },
] as const;

const columns: Column<Content>[] = [
  {
    key: "what",
    header: "What was reported",
    className: WIDE_COLUMN,
    csv: (c) => c.text,
    cell: (c) => (
      <ItemCell
        photo={c.photo}
        icon={KINDS.find((k) => k.key === c.kind)?.icon}
        title={c.text || "Photos only"}
        sub={`By ${c.author.name}`}
      />
    ),
  },
  {
    key: "author",
    header: "Posted by",
    extra: true,
    csv: (c) => c.author.name,
    cell: (c) => c.author.name,
  },
  {
    key: "posted",
    header: "Posted",
    csv: (c) => c.postedAt ?? "",
    cell: (c) => <When iso={c.postedAt} />,
  },
  {
    key: "status",
    header: "Status",
    cell: (c) => <Tag>{c.hidden ? "Hidden" : "Showing"}</Tag>,
  },
];

export function ReportedPage() {
  const figures = useDashboard();
  const stats = figures.item?.stats;
  const table = useLiveTable(load, ({ tab }) => ({ kind: tab as Kind }), {
    tab: "post",
    places: "world",
  });
  const on = useContent<Content>(() => {
    table.reload();
    figures.again();
  });
  const { open } = on;
  const picked = (ids: string[]) =>
    table.rows.filter((r) => ids.includes(r.id));

  return (
    <AdminPage
      title="Reported content"
      description="Hidden from the app after people reported it. Put it back, or delete it."
    >
      <StatStrip>
        <Stat
          label="Posts"
          art="document"
          value={figure(stats?.flagged_posts_count)}
          note="Hidden now"
        />
        <Stat
          label="Comments"
          art="chat"
          value={figure(stats?.flagged_comments_count)}
          note="Hidden now"
        />
        <Stat
          label="Campaigns"
          art="campaign"
          value={figure(stats?.flagged_campaigns_count)}
          note="Hidden now"
        />
      </StatStrip>

      <DataTable
        live={table}
        columns={columns}
        rowId={(c) => c.id}
        fileName={`reported-${table.tab}s`}
        searchPlaceholder="Search what was said"
        tabs={KINDS.map(({ key, label }) => ({ key, label }))}
        onOpen={on.setOpen}
        rowMenu={(c) => contentMenu(c, on)}
        bulk={[
          {
            label: "Put back",
            icon: CheckCircleIcon,
            run: (ids) => on.show(picked(ids)),
          },
          {
            label: "Delete",
            icon: TrashIcon,
            danger: true,
            run: (ids) => on.del(picked(ids)),
          },
        ]}
        empty="Nothing reported. All clear."
      />

      <SidePanel
        open={!!open}
        onClose={() => on.setOpen(null)}
        title={open ? `Reported ${open.kind}` : ""}
        top={
          open && (
            <>
              <span>
                Posted <When iso={open.postedAt} />
              </span>
              <Tag>{open.hidden ? "Hidden" : "Showing"}</Tag>
            </>
          )
        }
      >
        {open && (
          <>
            <PanelHeading>What was posted</PanelHeading>
            <figure className="rounded-[10px] border border-(--line) p-4">
              <PersonCell person={open.author} />
              <blockquote className="mt-3 text-[0.9375rem] leading-7 [overflow-wrap:anywhere] whitespace-pre-line text-foreground">
                {open.text}
              </blockquote>
              {open.photo && <PhotoGallery photos={[open.photo]} />}
            </figure>
            <p className="mt-3 text-xs text-muted">
              Something is hidden once three people report it, or when someone
              on the team hides it.
            </p>
            <PanelHeading>What should happen to it?</PanelHeading>
            <ContentDecisions item={open} on={on} />
          </>
        )}
      </SidePanel>
      {on.windows}
    </AdminPage>
  );
}
