"use client";

import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  ActionRows,
  AdminPage,
  Decisions,
  Details,
  PanelHeading,
  PanelTabs,
  PersonCell,
  Stat,
  StatStrip,
  When,
  plural,
  useRows,
} from "@/components/admin/ui";
import { Avatar, Name } from "@/components/dashboard/avatar";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import { CheckCircleIcon, FlagIcon, LockIcon } from "@/components/icons";
import {
  REPORT_REASONS,
  TODAY,
  reportedChats,
  type ReportedChat,
} from "@/lib/admin/data";
import { cn } from "@/lib/utils";

/*
 * Reported messages: private chats stay private, so the team only sees a
 * message when the person who got it reports it. Same layout as the other
 * admin pages: stats, the table (or a feed of message cards), and a drawer
 * with tabs to decide on the message or on the person who sent it.
 */
export function ReportedMessagesPage() {
  const { rows, patch } = useRows(reportedChats);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = rows.find((c) => c.id === openId) ?? null;
  const [toast, show] = useToast();

  const decide = (ids: string[], status: ReportedChat["status"]) => {
    patch(ids, { status });
    show(
      status === "Blocked"
        ? `${plural(ids.length, "sender")} blocked from messaging`
        : status === "Kept"
          ? `${plural(ids.length, "message")} kept, nothing wrong`
          : "Back to waiting",
    );
  };

  const waiting = rows.filter((c) => c.status === "Waiting");

  const columns: Column<ReportedChat>[] = [
    {
      key: "line",
      header: "Reported message",
      sort: (c) => c.lastLine,
      // Takes the room left over; the words cut off with "…" to fit.
      className: "w-full max-w-0 min-w-[14rem]",
      cell: (c) => (
        <span className="block min-w-0">
          <span className="row-title block truncate text-foreground">
            “{c.lastLine}”
          </span>
          <span className="block truncate text-[0.6875rem] text-muted">
            {c.from.name} to {c.to.name}
          </span>
        </span>
      ),
    },
    {
      key: "from",
      header: "Sent by",
      wide: true,
      sort: (c) => c.from.name,
      cell: (c) => <PersonCell person={c.from} />,
    },
    {
      key: "reason",
      header: "Why",
      sort: (c) => c.reason,
      cell: (c) => (
        <span className="whitespace-nowrap text-foreground/80">{c.reason}</span>
      ),
    },
    {
      key: "when",
      header: "Reported",
      sort: (c) => c.when,
      cell: (c) => <When iso={c.when} />,
    },
    {
      key: "to",
      extra: true,
      header: "Reported by",
      sort: (c) => c.to.name,
      cell: (c) => c.to.name,
    },
    {
      key: "status",
      header: "Decision",
      sort: (c) => c.status,
      cell: (c) => <Tag>{c.status}</Tag>,
    },
  ];

  return (
    <AdminPage
      title="Reported messages"
      description="Only messages someone reported. Every other chat stays private."
    >
      <StatStrip>
        <Stat
          label="Waiting"
          art="clock"
          value={waiting.length}
          note={waiting.length ? "Oldest first is fairest" : "All caught up"}
        />
        <Stat
          label="Senders blocked"
          art="flag"
          value={rows.filter((c) => c.status === "Blocked").length}
          note="Can't send messages any more"
        />
        <Stat
          label="Kept"
          art="done"
          value={rows.filter((c) => c.status === "Kept").length}
          note="Nothing wrong found"
        />
      </StatStrip>

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(c) => c.id}
        fileName={`reported-messages-${TODAY}`}
        searchPlaceholder="Search the message or a name"
        searchText={(c) => `${c.from.name} ${c.to.name} ${c.lastLine}`}
        tabs={[
          {
            key: "waiting",
            label: "Waiting",
            match: (c) => c.status === "Waiting",
          },
          { key: "all", label: "All", match: () => true },
          {
            key: "blocked",
            label: "Blocked",
            match: (c) => c.status === "Blocked",
          },
          { key: "kept", label: "Kept", match: (c) => c.status === "Kept" },
        ]}
        filters={[
          {
            key: "reason",
            label: "Why",
            options: REPORT_REASONS,
            get: (c) => c.reason,
          },
        ]}
        onOpen={(c) => setOpenId(c.id)}
        card={(c) => <MessageCard chat={c} />}
        cardFlow="feed"
        rowMenu={(c) => [
          {
            label: "Keep, nothing wrong",
            icon: CheckCircleIcon,
            onSelect: () => decide([c.id], "Kept"),
          },
          {
            label: "Block sender from messaging",
            icon: LockIcon,
            danger: true,
            divide: true,
            onSelect: () => decide([c.id], "Blocked"),
          },
        ]}
        bulk={[
          {
            label: "Keep",
            icon: CheckCircleIcon,
            run: (ids) => decide(ids, "Kept"),
          },
          {
            label: "Block senders",
            icon: LockIcon,
            danger: true,
            run: (ids) => decide(ids, "Blocked"),
          },
        ]}
        empty="No reported messages."
      />

      <SidePanel
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open ? `Message from ${open.from.name}` : ""}
        top={
          open && (
            <>
              <span>
                Reported <When iso={open.when} /> · {open.reason}
              </span>
              <Tag>{open.status}</Tag>
            </>
          )
        }
      >
        {open && (
          <PanelTabs
            key={open.id}
            tabs={[
              {
                label: "Decide",
                content: (
                  <>
                    <PanelHeading>The message they reported</PanelHeading>
                    <Bubble chat={open} />
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                      <FlagIcon className="size-3.5" />
                      Reported by {open.to.name} as &ldquo;{open.reason}&rdquo;.
                      Only this message is shown; the rest of the chat stays
                      private.
                    </p>

                    <PanelHeading>What happens now</PanelHeading>
                    <Decisions
                      items={[
                        {
                          key: "keep",
                          label: "Keep, nothing wrong",
                          does: "Nothing changes. They can keep messaging.",
                          icon: CheckCircleIcon,
                          tone: "dark",
                          chosen: open.status === "Kept",
                          onClick: () =>
                            open.status !== "Kept" && decide([open.id], "Kept"),
                        },
                        {
                          key: "block",
                          label: "Block the sender",
                          does: `${open.from.name.split(" ")[0]} can't send messages to anyone. They're told why.`,
                          icon: LockIcon,
                          tone: "danger",
                          chosen: open.status === "Blocked",
                          onClick: () =>
                            open.status !== "Blocked" &&
                            decide([open.id], "Blocked"),
                        },
                      ]}
                    />
                    {open.status !== "Waiting" && (
                      <button
                        type="button"
                        onClick={() => decide([open.id], "Waiting")}
                        className="mt-4 cursor-pointer text-xs font-semibold text-foreground underline underline-offset-4"
                      >
                        Undo
                      </button>
                    )}
                  </>
                ),
              },
              {
                label: "The people",
                content: (
                  <>
                    <PanelHeading>Who sent it</PanelHeading>
                    <div className="rounded-[10px] border border-(--line) p-4">
                      <PersonCell
                        person={open.from}
                        sub={`${open.from.role} · ${open.from.place}`}
                      />
                    </div>
                    <div className="mt-3">
                      <ActionRows
                        items={[
                          {
                            title: "Warn them",
                            does: "A friendly message about the rules.",
                            button: "Warn",
                            tone: "outline",
                            onClick: () =>
                              show(`Warning sent to ${open.from.name}`),
                          },
                        ]}
                      />
                    </div>

                    <PanelHeading>Who reported it</PanelHeading>
                    <div className="rounded-[10px] border border-(--line) p-4">
                      <PersonCell
                        person={open.to}
                        sub={`${open.to.role} · ${open.to.place}`}
                      />
                    </div>
                    <Details
                      rows={[
                        ["Why", open.reason],
                        ["Reported", <When key="w" iso={open.when} />],
                      ]}
                    />
                  </>
                ),
              },
            ]}
          />
        )}
      </SidePanel>
      {toast}
    </AdminPage>
  );
}

/** The message as it looked in the chat: the sender's photo and a bubble. */
function Bubble({ chat: c, small }: { chat: ReportedChat; small?: boolean }) {
  return (
    <div className="flex items-end gap-2.5">
      <Avatar person={c.from} size="sm" />
      <div
        className={cn(
          "min-w-0 rounded-[14px] rounded-bl-[4px] bg-(--hover)",
          small ? "px-3 py-2" : "px-4 py-3",
        )}
      >
        <Name
          person={c.from}
          className="text-[0.75rem] font-semibold text-foreground/70"
        />
        <p
          className={cn(
            "row-title text-foreground",
            small
              ? "mt-0.5 text-[0.8125rem] leading-5"
              : "mt-1 text-[0.9375rem] leading-6",
          )}
        >
          {c.lastLine}
        </p>
      </div>
    </div>
  );
}

/**
 * A reported message as a card, for the feed view: who it was to, the
 * message as a chat bubble, then why it was reported and when.
 */
function MessageCard({ chat: c }: { chat: ReportedChat }) {
  return (
    <article
      className={cn("px-4 pt-4 pb-3", c.status !== "Waiting" && "opacity-60")}
    >
      <p className="truncate pr-18 text-[0.6875rem] text-muted">
        To <span className="font-medium text-foreground/75">{c.to.name}</span>
      </p>
      <div className="mt-3">
        <Bubble chat={c} small />
      </div>
      <footer className="mt-3 flex items-center gap-2 border-t border-(--line) pt-2.5 text-xs text-foreground/65">
        <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
          <FlagIcon className="size-4" />
          {c.reason}
        </span>
        <span className="ml-auto">
          <When iso={c.when} />
        </span>
        {c.status !== "Waiting" && <Tag>{c.status}</Tag>}
      </footer>
    </article>
  );
}
