"use client";

import {
  contentBulk,
  ContentDecisions,
  contentMenu,
  SeeOnApp,
} from "@/components/admin/content-parts";
import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  PanelHeading,
  PersonCell,
  WIDE_COLUMN,
  When,
} from "@/components/admin/ui";
import { Avatar, Name } from "@/components/dashboard/avatar";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useContent } from "@/hooks/use-content";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import {
  commentRow,
  HIDDEN,
  SHOWING,
  type TeamComment,
} from "@/lib/admin/content";
import { adminListComments, call, type AdminListCommentsData } from "@/lib/api";
import { cn } from "@/lib/utils";

/*
 * Comments: everything said under posts and campaigns. Hide a comment,
 * show it again, or delete it.
 */
type Query = NonNullable<AdminListCommentsData["query"]>;

const load = async (query: Query) =>
  mapPage(
    await call(adminListComments({ query }), "We couldn’t load the comments."),
    commentRow,
  );

const status = (c: TeamComment) => (c.hidden ? "Hidden" : "Showing");

const columns: Column<TeamComment>[] = [
  {
    key: "text",
    header: "Comment",
    className: WIDE_COLUMN,
    csv: (c) => c.text,
    cell: (c) => (
      <span className="block min-w-0">
        <span className="row-title block truncate text-foreground">
          {c.text}
        </span>
        <span className="block text-[0.6875rem] text-muted">On a {c.on}</span>
      </span>
    ),
  },
  {
    key: "author",
    header: "By",
    wide: true,
    csv: (c) => c.author.name,
    cell: (c) => <PersonCell person={c.author} />,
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
    csv: status,
    cell: (c) => <Tag>{status(c)}</Tag>,
  },
];

export function CommentsAdminPage() {
  const table = useLiveTable(
    load,
    ({ tab }) => ({ status: Number(tab) || undefined }),
    { places: "world" },
  );
  const on = useContent<TeamComment>(table.reload);
  const { open } = on;

  return (
    <AdminPage
      title="Comments"
      description="What people say under posts and campaigns."
    >
      <DataTable
        live={table}
        columns={columns}
        rowId={(c) => c.id}
        fileName="comments"
        searchPlaceholder="Search what was said"
        tabs={[
          { key: "", label: "All comments" },
          { key: String(SHOWING), label: "Showing" },
          { key: String(HIDDEN), label: "Hidden" },
        ]}
        onOpen={on.setOpen}
        card={(c) => <CommentCard comment={c} />}
        cardFlow="feed"
        rowMenu={(c) => contentMenu(c, on)}
        bulk={contentBulk(table.rows, on)}
      />

      <SidePanel
        open={!!open}
        onClose={() => on.setOpen(null)}
        title={open ? `Comment by ${open.author.name}` : ""}
        top={
          open && (
            <>
              <span>
                On a {open.on} · <When iso={open.postedAt} />
              </span>
              <Tag>{status(open)}</Tag>
            </>
          )
        }
      >
        {open && (
          <>
            <PanelHeading>What they said</PanelHeading>
            <Said comment={open} />
            <SeeOnApp item={open} />
            <PanelHeading>What should happen to it?</PanelHeading>
            <ContentDecisions item={open} on={on} />
          </>
        )}
      </SidePanel>
      {on.windows}
    </AdminPage>
  );
}

/** The comment as it looks under a post: photo, then a soft bubble. */
function Said({
  comment: c,
  className,
}: {
  comment: TeamComment;
  className?: string;
}) {
  return (
    <div className="flex gap-3">
      <Avatar person={c.author} size="sm" />
      <div className="min-w-0 flex-1 rounded-[10px] bg-(--hover) px-3.5 py-2.5">
        <Name
          person={c.author}
          className="text-[0.8125rem] font-semibold text-foreground"
        />
        <p
          className={cn(
            "mt-0.5 text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/85",
            className,
          )}
        >
          {c.text}
        </p>
      </div>
    </div>
  );
}

/** A comment in the grid view. Pick and ⋯ sit top right (from the table). */
function CommentCard({ comment: c }: { comment: TeamComment }) {
  return (
    <article className={cn("px-4 pt-4 pb-3", c.hidden && "opacity-55")}>
      <p className="pr-18 pb-3 text-[0.6875rem] leading-5 text-muted">
        On a {c.on}
      </p>
      <Said comment={c} className="row-title line-clamp-4" />
      <footer className="mt-3 flex items-center gap-3 border-t border-(--line) pt-2.5 text-xs text-foreground/65">
        <When iso={c.postedAt} />
        {c.hidden && <Tag>Hidden</Tag>}
      </footer>
    </article>
  );
}
