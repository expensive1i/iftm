"use client";

import Image from "next/image";
import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  ActionRows,
  AdminPage,
  Card,
  Decisions,
  Details,
  PanelHeading,
  PanelTabs,
  PersonCell,
  Stat,
  StatStrip,
  When,
  plural,
  useConfirm,
  useRows,
} from "@/components/admin/ui";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import {
  CheckCircleIcon,
  EyeOffIcon,
  FlagIcon,
  LinkIcon,
  TrashIcon,
} from "@/components/icons";
import { TODAY, mediaFiles, type MediaFile } from "@/lib/admin/data";
import { cn } from "@/lib/utils";

/*
 * Photos & files: everything people uploaded (report photos, post photos,
 * campaign covers, group photos). Same layout as the other admin pages:
 * stats, then the files (as pictures first, or as a table), and a drawer
 * to look closely and decide if a file is safe.
 */
const size = (kb: number) =>
  kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
const daysOld = (f: MediaFile) =>
  Math.round((Date.parse(TODAY) - Date.parse(f.added)) / 86_400_000);
const USED_IN = ["Smart report", "Post", "Campaign cover", "Group photo"];

/** Lighter steps of the chart blue, the biggest part darkest. */
const SHADES = ["opacity-100", "opacity-70", "opacity-45", "opacity-25"];

/**
 * How much space the files take: one bar split by where they're used,
 * with each part's size written under it, biggest first.
 */
function StorageUsed({ files }: { files: MediaFile[] }) {
  const total = files.reduce((n, f) => n + f.size, 0);
  const parts = USED_IN.map((name) => {
    const own = files.filter((f) => f.usedIn === name);
    return { name, n: own.length, kb: own.reduce((n, f) => n + f.size, 0) };
  }).sort((a, b) => b.kb - a.kb);

  return (
    <Card
      title="Storage used"
      action={
        <p className="text-[0.8125rem] font-semibold text-foreground tabular-nums">
          {size(total)}
        </p>
      }
    >
      <div
        aria-hidden
        className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-(--subtle)"
      >
        {parts.map(
          (p, i) =>
            p.kb > 0 && (
              <span
                key={p.name}
                className={cn("bg-(--chart-1)", SHADES[i])}
                style={{ width: `${(p.kb / total) * 100}%` }}
              />
            ),
        )}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-4">
        {parts.map((p, i) => (
          <li key={p.name} className="flex items-start gap-2">
            <span
              aria-hidden
              className={cn(
                "mt-1 size-2.5 shrink-0 rounded-[3px] bg-(--chart-1)",
                SHADES[i],
              )}
            />
            <span className="min-w-0">
              <span className="block text-xs text-foreground/75">{p.name}</span>
              <span className="block text-[0.8125rem] font-semibold text-foreground tabular-nums">
                {size(p.kb)}
              </span>
              <span className="block text-[0.6875rem] text-muted">
                {plural(p.n, "file")}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function MediaPage() {
  const { rows, patch, remove } = useRows(mediaFiles);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = rows.find((f) => f.id === openId) ?? null;
  const [toast, show] = useToast();
  const [confirm, ask] = useConfirm();

  const del = (ids: string[]) =>
    ask(
      `Delete ${plural(ids.length, "file")}?`,
      () => {
        remove(ids);
        setOpenId(null);
        show(`${plural(ids.length, "file")} deleted`);
      },
      {
        body: "It disappears from every post, report or campaign it's in.",
        yes: "Delete",
      },
    );
  const flag = (ids: string[], on: boolean) => {
    patch(ids, { flagged: on });
    show(
      on
        ? `${plural(ids.length, "file")} marked unsafe and hidden`
        : "Marked safe. Everyone can see it again",
    );
  };

  const week = rows.filter((f) => daysOld(f) < 7);

  const columns: Column<MediaFile>[] = [
    {
      key: "file",
      header: "File",
      sort: (f) => f.name,
      // Takes the room left over; long names cut off with "…".
      className: "w-full max-w-0 min-w-[14rem]",
      cell: (f) => (
        <span className="flex w-full items-center gap-3">
          <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-[7px] bg-(--subtle)">
            <Image
              src={f.src}
              alt=""
              fill
              sizes="56px"
              className={cn("object-cover", f.flagged && "blur-sm")}
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="row-title block truncate font-semibold text-foreground">
              {f.name}
            </span>
            <span className="block truncate text-[0.6875rem] text-muted">
              {size(f.size)} · {f.owner.name}
            </span>
          </span>
        </span>
      ),
    },
    {
      key: "used",
      header: "Used in",
      sort: (f) => f.usedIn,
      cell: (f) => (
        <span className="whitespace-nowrap text-foreground/80">{f.usedIn}</span>
      ),
    },
    {
      key: "added",
      header: "Added",
      sort: (f) => f.added,
      cell: (f) => <When iso={f.added} />,
    },
    {
      key: "owner",
      extra: true,
      header: "Uploaded by",
      sort: (f) => f.owner.name,
      cell: (f) => <PersonCell person={f.owner} />,
    },
    {
      key: "size",
      extra: true,
      header: "Size",
      sort: (f) => f.size,
      csv: (f) => size(f.size),
      cell: (f) => size(f.size),
    },
    {
      key: "safe",
      header: "Status",
      sort: (f) => Number(f.flagged),
      csv: (f) => (f.flagged ? "Unsafe" : "Fine"),
      cell: (f) =>
        f.flagged ? <Tag tone="red">Unsafe</Tag> : <Tag tone="green">Fine</Tag>,
    },
  ];

  return (
    <AdminPage
      title="Photos & files"
      description="Everything people uploaded. Hide anything unsafe, delete what shouldn't be here."
    >
      <StatStrip>
        <Stat
          label="Files"
          art="photo"
          value={rows.length}
          note="From everyone"
        />
        <Stat
          label="Added this week"
          art="trend"
          value={week.length}
          note={`${week.filter((f) => f.usedIn === "Smart report").length} from Smart reports`}
        />
        <Stat
          label="Marked unsafe"
          art="flag"
          value={rows.filter((f) => f.flagged).length}
          note="Hidden from everyone"
        />
      </StatStrip>

      <StorageUsed files={rows} />

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(f) => f.id}
        fileName={`files-${TODAY}`}
        searchPlaceholder="Search by file name, person or where it's used"
        searchText={(f) => `${f.name} ${f.owner.name} ${f.usedIn}`}
        tabs={[
          { key: "all", label: "All", match: () => true },
          { key: "week", label: "This week", match: (f) => daysOld(f) < 7 },
          { key: "unsafe", label: "Marked unsafe", match: (f) => f.flagged },
        ]}
        filters={[
          {
            key: "used",
            label: "Used in",
            options: USED_IN,
            get: (f) => f.usedIn,
          },
        ]}
        onOpen={(f) => setOpenId(f.id)}
        card={(f) => <FileCard file={f} />}
        startInGrid
        smallCards
        rowMenu={(f) => [
          {
            label: "Open full size",
            icon: LinkIcon,
            onSelect: () => window.open(f.src, "_blank"),
          },
          f.flagged
            ? {
                label: "Mark safe",
                icon: CheckCircleIcon,
                onSelect: () => flag([f.id], false),
              }
            : {
                label: "Mark unsafe and hide",
                icon: EyeOffIcon,
                onSelect: () => flag([f.id], true),
              },
          {
            label: "Delete",
            icon: TrashIcon,
            danger: true,
            divide: true,
            onSelect: () => del([f.id]),
          },
        ]}
        bulk={[
          {
            label: "Mark unsafe",
            icon: FlagIcon,
            run: (ids) => flag(ids, true),
          },
          { label: "Delete", icon: TrashIcon, danger: true, run: del },
        ]}
      />

      <SidePanel
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open?.name ?? ""}
        top={
          open && (
            <>
              <span>
                {open.usedIn} · {size(open.size)}
              </span>
              {open.flagged ? (
                <Tag tone="red">Unsafe</Tag>
              ) : (
                <Tag tone="green">Fine</Tag>
              )}
            </>
          )
        }
      >
        {open && (
          <PanelTabs
            key={open.id}
            tabs={[
              {
                label: "Check it",
                content: (
                  <>
                    <Preview file={open} />

                    <PanelHeading>Is it safe to show?</PanelHeading>
                    <Decisions
                      items={[
                        {
                          key: "fine",
                          label: "It's fine",
                          does: "It shows wherever it's used.",
                          icon: CheckCircleIcon,
                          tone: "dark",
                          chosen: !open.flagged,
                          onClick: () => open.flagged && flag([open.id], false),
                        },
                        {
                          key: "unsafe",
                          label: "Unsafe, hide it",
                          does: "Hidden from everyone. You can undo this.",
                          icon: EyeOffIcon,
                          tone: "outline",
                          chosen: open.flagged,
                          onClick: () => !open.flagged && flag([open.id], true),
                        },
                        {
                          key: "delete",
                          label: "Delete it",
                          does: "Gone for good, from everywhere it's used.",
                          icon: TrashIcon,
                          tone: "danger",
                          onClick: () => del([open.id]),
                        },
                      ]}
                    />
                  </>
                ),
              },
              {
                label: "Details",
                content: (
                  <>
                    <Details
                      rows={[
                        ["File name", open.name],
                        ["Size", size(open.size)],
                        ["Used in", open.usedIn],
                        ["Added", <When key="a" iso={open.added} />],
                      ]}
                    />
                    <PanelHeading>Who uploaded it</PanelHeading>
                    <div className="rounded-[10px] border border-(--line) p-4">
                      <PersonCell
                        person={open.owner}
                        sub={`${open.owner.role} · ${open.owner.place}`}
                      />
                    </div>
                    <div className="mt-4">
                      <ActionRows
                        items={[
                          {
                            title: "Warn them",
                            does: "A friendly message about what can be uploaded.",
                            button: "Warn",
                            tone: "outline",
                            onClick: () =>
                              show(`Warning sent to ${open.owner.name}`),
                          },
                        ]}
                      />
                    </div>
                  </>
                ),
              },
            ]}
          />
        )}
      </SidePanel>
      {toast}
      {confirm}
    </AdminPage>
  );
}

/**
 * The photo, large. Unsafe ones stay blurred until you choose to look,
 * so nobody on the team is shown something harmful by surprise.
 */
function Preview({ file: f }: { file: MediaFile }) {
  const [look, setLook] = useState(false);
  const blur = f.flagged && !look;
  return (
    <figure className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-(--subtle)">
      <Image
        src={f.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 55vw, 90vw"
        className={cn("object-cover transition-[filter]", blur && "blur-xl")}
      />
      {blur && (
        <div className="absolute inset-0 grid place-items-center">
          <button
            type="button"
            onClick={() => setLook(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/65 px-4 py-2 text-[0.8125rem] font-semibold text-white hover:bg-black/80"
          >
            <EyeOffIcon className="size-4" />
            Marked unsafe. Show it anyway
          </button>
        </div>
      )}
    </figure>
  );
}

/**
 * A file as a picture, for the grid view: the photo set in from the edges
 * (blurred if unsafe), its name, where it's used and when it came in.
 */
function FileCard({ file: f }: { file: MediaFile }) {
  return (
    <article className="p-3">
      <span className="relative block aspect-square overflow-hidden rounded-[7px] bg-(--subtle)">
        <Image
          src={f.src}
          alt=""
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 40vw, 90vw"
          className={cn("object-cover", f.flagged && "blur-lg")}
        />
        {f.flagged && (
          <span className="absolute bottom-2 left-2">
            <Tag tone="red">Unsafe</Tag>
          </span>
        )}
      </span>
      <div className="px-1 pt-2.5 pb-0.5">
        <p className="row-title truncate text-[0.8125rem] font-semibold text-foreground">
          {f.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {f.usedIn} · {size(f.size)} · <When iso={f.added} />
        </p>
      </div>
    </article>
  );
}
