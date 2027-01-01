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
  Glance,
  ItemCell,
  PanelHeading,
  PanelTabs,
  PersonCell,
  Stat,
  StatStrip,
  WIDE_COLUMN,
  When,
} from "@/components/admin/ui";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { CampaignsIcon } from "@/components/icons";
import { useContent } from "@/hooks/use-content";
import { figure, useDashboard } from "@/hooks/use-dashboard";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import { campaignRow, HIDDEN, type TeamCampaign } from "@/lib/admin/content";
import { count, money, pct } from "@/lib/analytics/format";
import {
  adminListCampaigns,
  adminSetCampaignStatus,
  call,
  type AdminListCampaignsData,
} from "@/lib/api";
import { placeOf, statusId } from "@/lib/campaigns/live";
import { STATUSES, type CampaignStatus } from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * Campaigns: every campaign on the app. They go live as soon as someone
 * starts one, so the work here is keeping them right: set how the project
 * is going, hide one that breaks the rules, or delete it.
 */
type Query = NonNullable<AdminListCampaignsData["query"]>;

const load = async (query: Query) =>
  mapPage(
    await call(
      adminListCampaigns({ query }),
      "We couldn’t load the campaigns.",
    ),
    campaignRow,
  );

/** "Flagged" is the API's word for hidden. */
const GOING = STATUSES.filter((s) => s !== "Flagged");
const PROGRESS_MEANS: Record<CampaignStatus, string> = {
  "Not started": "The money is out but no work has begun.",
  Ongoing: "Work is going on.",
  Completed: "The project is finished and people can use it.",
  Stopped: "Work stopped before the end.",
  Flagged: "It's hidden. Picking one of these puts it back on the app.",
};

const status = (c: TeamCampaign) => (c.hidden ? "Hidden" : c.campaign.status);
const where = (c: TeamCampaign) =>
  [c.campaign.category, placeOf(c.campaign)].filter(Boolean).join(" · ");

const columns: Column<TeamCampaign>[] = [
  {
    key: "title",
    header: "Campaign",
    className: WIDE_COLUMN,
    csv: (c) => c.text,
    cell: (c) => (
      <ItemCell
        photo={c.photo}
        icon={CampaignsIcon}
        title={c.text}
        sub={where(c)}
      />
    ),
  },
  {
    key: "author",
    header: "Run by",
    wide: true,
    csv: (c) => c.author.name,
    cell: (c) => <PersonCell person={c.author} />,
  },
  {
    key: "place",
    header: "Place",
    extra: true,
    csv: (c) => placeOf(c.campaign),
    cell: (c) => placeOf(c.campaign),
  },
  {
    key: "started",
    header: "Started",
    csv: (c) => c.postedAt ?? "",
    cell: (c) => <When iso={c.postedAt} />,
  },
  {
    key: "views",
    header: "Views",
    wide: true,
    className: "text-right",
    csv: (c) => c.campaign.views,
    cell: (c) => (
      <span className="tabular-nums">{count(c.campaign.views)}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    csv: status,
    cell: (c) => <Tag>{status(c)}</Tag>,
  },
];

export function CampaignsAdminPage() {
  const figures = useDashboard();
  const stats = figures.item?.stats;
  const table = useLiveTable(
    load,
    ({ tab, picked }) => ({
      status: tab ? HIDDEN : statusId(picked.going ?? ""),
    }),
    { places: "world" },
  );
  const on = useContent<TeamCampaign>(() => {
    table.reload();
    figures.again();
  });
  const { open } = on;

  const setGoing = async (c: TeamCampaign, going: CampaignStatus) => {
    const ok = await on.act(
      [c],
      () =>
        call(
          adminSetCampaignStatus({
            path: { id: c.apiId },
            body: { status: statusId(going)! },
          }),
        ),
      `Set to “${going}”`,
    );
    if (ok)
      on.setOpen((o) =>
        o?.id === c.id
          ? { ...o, hidden: false, campaign: { ...o.campaign, status: going } }
          : o,
      );
  };

  return (
    <AdminPage
      title="Campaigns"
      description="Every campaign on the app. New ones go live right away."
    >
      <StatStrip>
        <Stat
          label="Campaigns"
          art="campaign"
          value={figure(stats?.campaigns_count)}
          note="On the app"
        />
        <Stat
          label="Hidden"
          art="flag"
          value={figure(stats?.flagged_campaigns_count)}
          note="Reported, or hidden by the team"
        />
      </StatStrip>

      <DataTable
        live={table}
        columns={columns}
        rowId={(c) => c.id}
        fileName="campaigns"
        searchPlaceholder="Search campaigns"
        tabs={[
          { key: "", label: "All campaigns" },
          { key: "hidden", label: "Hidden" },
        ]}
        filters={
          table.tab
            ? []
            : [{ key: "going", label: "How it's going", options: GOING }]
        }
        onOpen={on.setOpen}
        card={(c) => <CampaignCard row={c} />}
        rowMenu={(c) => contentMenu(c, on)}
        bulk={contentBulk(table.rows, on)}
      />

      <SidePanel
        open={!!open}
        onClose={() => on.setOpen(null)}
        title={open?.text ?? ""}
        top={
          open && (
            <>
              <span>{where(open)}</span>
              <Tag>{status(open)}</Tag>
            </>
          )
        }
      >
        {open && (
          <PanelTabs
            key={open.id}
            tabs={[
              { label: "Summary", content: <Summary row={open} /> },
              {
                label: "Look after it",
                content: (
                  <>
                    <PanelHeading>How is the project going?</PanelHeading>
                    <div className="flex flex-wrap gap-2">
                      {GOING.map((s) => {
                        const now = status(open) === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            aria-pressed={now}
                            onClick={() => !now && void setGoing(open, s)}
                            className={cn(
                              "h-9 cursor-pointer rounded-full px-4 text-[0.8125rem] font-medium transition-colors",
                              now
                                ? "bg-foreground text-(--card)"
                                : "border border-(--field-line) text-foreground/75 hover:text-foreground",
                            )}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      {
                        PROGRESS_MEANS[
                          open.hidden ? "Flagged" : open.campaign.status
                        ]
                      }
                    </p>
                    <PanelHeading>Should it be on the app?</PanelHeading>
                    <ContentDecisions item={open} on={on} />
                  </>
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

function Summary({ row }: { row: TeamCampaign }) {
  const c = row.campaign;
  const currency = c.currency ?? "NGN";
  return (
    <>
      {c.cover && (
        <div className="relative mb-4 aspect-[16/7] overflow-hidden rounded-[10px] bg-(--subtle)">
          <Image
            src={c.cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <Glance
        rows={[
          ["Run by", c.author.name],
          ["Views", count(c.views)],
          ["How it's going", status(row)],
        ]}
      />

      <PanelHeading>What it&apos;s about</PanelHeading>
      <div className="space-y-3 text-[0.9375rem] leading-7 [overflow-wrap:anywhere] text-foreground/85">
        {c.body?.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {!!c.budget && (
        <>
          <PanelHeading>The money</PanelHeading>
          <p className="text-sm text-foreground/80">
            <span className="font-semibold text-foreground">
              {money(c.spent ?? 0, currency)}
            </span>{" "}
            spent of {money(c.budget, currency)}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-(--subtle)">
            <div
              className="h-full rounded-full bg-(--chart-1)"
              style={{
                width: `${Math.min(100, pct(c.spent ?? 0, c.budget))}%`,
              }}
            />
          </div>
        </>
      )}

      <PanelHeading>Details</PanelHeading>
      <Details
        rows={[
          ["Place", placeOf(c) || "—"],
          ["Topic", c.category || "—"],
          ["Started", <When key="s" iso={row.postedAt} />],
          ["Likes", count(c.likes)],
          ["Comments", count(c.commentCount)],
          ["Campaign number", String(row.apiId)],
        ]}
      />
      <SeeOnApp item={row} />
    </>
  );
}

/** A campaign in the grid view: its cover, name, place and status. */
function CampaignCard({ row }: { row: TeamCampaign }) {
  return (
    <article
      className={cn("flex h-full flex-col p-3", row.hidden && "opacity-55")}
    >
      <span className="relative grid aspect-[16/9] place-items-center overflow-hidden rounded-[7px] bg-(--hover) text-muted">
        {row.photo ? (
          <Image
            src={row.photo}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 40vw, 90vw"
            className="object-cover"
          />
        ) : (
          <CampaignsIcon className="size-6" />
        )}
      </span>
      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <p className="text-[0.6875rem] font-semibold text-muted">
          {row.campaign.category}
        </p>
        <h3 className="row-title mt-1 line-clamp-2 text-sm/5 font-semibold text-foreground">
          {row.text}
        </h3>
        <p className="mt-1 mb-3 truncate text-xs text-muted">
          {placeOf(row.campaign)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-(--line) pt-2.5">
          <Tag>{status(row)}</Tag>
          <span className="truncate text-xs text-foreground/60">
            {row.author.name}
          </span>
        </div>
      </div>
    </article>
  );
}
