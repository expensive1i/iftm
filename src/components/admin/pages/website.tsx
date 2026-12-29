"use client";

import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  Details,
  PanelHeading,
  When,
  useRows,
} from "@/components/admin/ui";
import { Area, Input } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import { ClockIcon, EditIcon, EyeOffIcon } from "@/components/icons";
import { TODAY, sitePages, type SitePage } from "@/lib/admin/data";

/*
 * Website pages: the public pages (About, Contact, Privacy…). Open one to
 * change its words, then publish now, keep it as a draft, or set a day for
 * it to go live.
 */
type Page = SitePage & { heading: string; body: string; goLive: string };

const initial: Page[] = sitePages.map((p) => ({
  ...p,
  heading: p.title,
  body: `This is the ${p.title.toLowerCase()} on followthemoney. Edit the words here and publish when you're ready.`,
  goLive: p.status === "Scheduled" ? "2026-12-15" : "",
}));

export function WebsitePagesPage() {
  const { rows, patch } = useRows(initial);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = rows.find((r) => r.id === openId) ?? null;
  const [toast, show] = useToast();

  const save = (status: SitePage["status"], message: string) => {
    if (!open) return;
    patch([open.id], { status, updated: TODAY, by: "Halima Yusuf" });
    setOpenId(null);
    show(message);
  };

  const columns: Column<Page>[] = [
    {
      key: "title",
      header: "Page",
      sort: (p) => p.title,
      cell: (p) => (
        <span>
          <span className="block font-semibold text-foreground">{p.title}</span>
          <span className="text-[0.6875rem] text-muted">{p.path}</span>
        </span>
      ),
    },
    {
      key: "updated",
      header: "Last changed",
      sort: (p) => p.updated,
      cell: (p) => <When iso={p.updated} />,
    },
    {
      key: "by",
      header: "By",
      wide: true,
      sort: (p) => p.by,
      cell: (p) => (
        <span className="whitespace-nowrap text-foreground/70">{p.by}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sort: (p) => p.status,
      cell: (p) => <Tag>{p.status}</Tag>,
    },
  ];

  return (
    <AdminPage
      title="Website pages"
      description="Change the words on the public pages."
    >
      <DataTable
        rows={rows}
        columns={columns}
        rowId={(p) => p.id}
        fileName={`website-pages-${TODAY}`}
        searchPlaceholder="Search pages"
        searchText={(p) => `${p.title} ${p.path}`}
        tabs={[
          { key: "all", label: "All", match: () => true },
          { key: "live", label: "Live", match: (p) => p.status === "Live" },
          {
            key: "draft",
            label: "Drafts and scheduled",
            match: (p) => p.status !== "Live",
          },
        ]}
        onOpen={(p) => setOpenId(p.id)}
        rowMenu={(p) => [
          { label: "Edit", icon: EditIcon, onSelect: () => setOpenId(p.id) },
          {
            label: "Take down (make a draft)",
            icon: EyeOffIcon,
            onSelect: () => {
              patch([p.id], { status: "Draft" });
              show(`${p.title} is now a draft`);
            },
          },
        ]}
      />

      <SidePanel
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open?.title ?? ""}
        top={
          open && (
            <>
              <span>{open.path}</span>
              <Tag>{open.status}</Tag>
            </>
          )
        }
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => save("Draft", "Saved as a draft")}
            >
              Save as draft
            </Button>
            <Button
              variant="outline"
              disabled={!open?.goLive}
              onClick={() => save("Scheduled", `Goes live on ${open?.goLive}`)}
            >
              <ClockIcon className="size-4" />
              Schedule
            </Button>
            <Button onClick={() => save("Live", "Published")}>
              Publish now
            </Button>
          </>
        }
      >
        {open && (
          <div className="space-y-5">
            <Input
              label="Heading"
              value={open.heading}
              onChange={(e) => patch([open.id], { heading: e.target.value })}
            />
            <Area
              label="Words on the page"
              rows={12}
              value={open.body}
              onChange={(e) => patch([open.id], { body: e.target.value })}
            />
            <Input
              label="Go live on (for Schedule)"
              type="date"
              min={TODAY}
              value={open.goLive}
              onChange={(e) => patch([open.id], { goLive: e.target.value })}
            />
            <PanelHeading>History</PanelHeading>
            <Details
              rows={[
                ["Last changed", <When key="u" iso={open.updated} />],
                ["By", open.by],
              ]}
            />
          </div>
        )}
      </SidePanel>
      {toast}
    </AdminPage>
  );
}
