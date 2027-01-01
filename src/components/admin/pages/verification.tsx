"use client";

import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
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
import { Avatar } from "@/components/dashboard/avatar";
import { Choice } from "@/components/dashboard/form-bits";
import { Checkbox } from "@/components/dashboard/kit/checkbox";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import {
  CheckCircleIcon,
  CloseIcon,
  DocumentIcon,
  MessagesIcon,
  VerifiedIcon,
  type IconComponent,
} from "@/components/icons";
import {
  TODAY,
  badgeRequests,
  daysAgo,
  type BadgeRequest,
} from "@/lib/admin/data";
import { countries } from "@/lib/analytics/countries";
import { cn } from "@/lib/utils";

/*
 * Verification requests: people asking for the blue badge, as a citizen
 * tracker, a journalist or an organization. For each one: look at their
 * papers, tick off what to check for that kind of request, then approve,
 * ask for more, or turn it down with a reason they'll see.
 */
type Status = BadgeRequest["status"];
type Kind = BadgeRequest["as"];

/** What to check before giving the badge, for each kind of request. */
const CHECKS: Record<Kind, string[]> = {
  "Citizen tracker": [
    "The name on the ID matches their profile",
    "Their profile photo looks like the person on the ID",
    "They have sent at least one Smart report or campaign update",
  ],
  Journalist: [
    "They sent a press card or a letter from their newsroom",
    "The name on the papers matches their profile",
    "We can find work they have published",
  ],
  Organization: [
    "They sent registration papers (CAC or the country's own)",
    "The person asking works there",
    "The website or office address is real",
  ],
};

const TURN_DOWN = [
  "The papers can't be read",
  "The name doesn't match the papers",
  "Not enough activity yet",
  "We couldn't confirm the organization",
  "Something else",
];

const KINDS = Object.keys(CHECKS) as Kind[];

/** The badge's own blue, used only for the tick itself. */
const BADGE_BLUE = "text-[#1d9bf0]";

/** The three choices, in plain words, with what each one does. */
const CHOICES: {
  status: Exclude<Status, "Waiting">;
  title: string;
  does: string;
  icon: IconComponent;
}[] = [
  {
    status: "Approved",
    title: "Approve",
    does: "They get the blue badge next to their name, everywhere.",
    icon: VerifiedIcon,
  },
  {
    status: "More info asked",
    title: "Ask for more",
    does: "They get a message asking for clearer or extra papers.",
    icon: MessagesIcon,
  },
  {
    status: "Rejected",
    title: "Turn down",
    does: "No badge. They see the reason you pick and can ask again later.",
    icon: CloseIcon,
  },
];

export function VerificationPage() {
  const { rows, patch } = useRows(badgeRequests);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = rows.find((r) => r.id === openId) ?? null;
  const [toast, show] = useToast();

  const set = (ids: string[], status: Status, reason?: string) => {
    patch(ids, (r) => ({
      status,
      reason,
      person: { ...r.person, verified: status === "Approved" },
    }));
    const word = {
      Approved: "approved. The blue badge is on",
      Rejected: "turned down",
      "More info asked": "asked for more papers",
      Waiting: "put back on the waiting list",
    }[status];
    show(`${plural(ids.length, "request")} ${word}`);
  };

  const waiting = rows.filter((r) => r.status === "Waiting");
  const weekAgo = daysAgo(7);

  const columns: Column<BadgeRequest>[] = [
    {
      key: "person",
      header: "Person",
      sort: (r) => r.person.name,
      cell: (r) => <PersonCell person={r.person} sub={r.person.place} />,
    },
    {
      key: "as",
      header: "Asking as",
      sort: (r) => r.as,
      cell: (r) => <span className="whitespace-nowrap">{r.as}</span>,
    },
    {
      key: "country",
      extra: true,
      header: "Country",
      wide: true,
      sort: (r) => r.country,
      cell: (r) => r.country,
    },
    {
      key: "docs",
      header: "Papers",
      wide: true,
      sort: (r) => r.documents.length,
      cell: (r) => (
        <span className="inline-flex items-center gap-1.5 text-foreground/75">
          <DocumentIcon className="size-4" />
          {r.documents.length}
        </span>
      ),
    },
    {
      key: "sent",
      header: "Asked on",
      sort: (r) => r.sent,
      cell: (r) => <When iso={r.sent} />,
    },
    {
      key: "status",
      header: "Status",
      sort: (r) => r.status,
      cell: (r) => <Tag>{r.status}</Tag>,
    },
  ];

  return (
    <AdminPage
      title="Verification requests"
      description="People asking for the blue badge. Check who they are, then decide."
    >
      <StatStrip>
        <Stat
          label="Waiting"
          art="clock"
          value={waiting.length}
          note="Oldest first is fairest"
        />
        <Stat
          label="Waiting over a week"
          art="clock"
          value={waiting.filter((r) => r.sent < weekAgo).length}
          note="Look at these first"
        />
        <Stat
          label="Approved"
          art="badge"
          value={rows.filter((r) => r.status === "Approved").length}
          note={`${rows.filter((r) => r.status === "Rejected").length} turned down`}
        />
      </StatStrip>

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        fileName={`verification-requests-${TODAY}`}
        searchPlaceholder="Search by name or country"
        searchText={(r) => `${r.person.name} ${r.country} ${r.as}`}
        tabs={[
          {
            key: "waiting",
            label: "Waiting",
            match: (r) => r.status === "Waiting",
          },
          {
            key: "more",
            label: "More info asked",
            match: (r) => r.status === "More info asked",
          },
          {
            key: "approved",
            label: "Approved",
            match: (r) => r.status === "Approved",
          },
          {
            key: "rejected",
            label: "Turned down",
            match: (r) => r.status === "Rejected",
          },
          { key: "all", label: "All", match: () => true },
        ]}
        filters={[
          {
            key: "as",
            label: "Asking as",
            options: KINDS,
            get: (r) => r.as,
          },
          {
            key: "country",
            label: "Country",
            options: countries.map((c) => c.name),
            get: (r) => r.country,
          },
        ]}
        onOpen={(r) => setOpenId(r.id)}
        rowMenu={(r) => [
          {
            label: "Approve",
            icon: CheckCircleIcon,
            onSelect: () => set([r.id], "Approved"),
          },
          {
            label: "Ask for more papers",
            icon: MessagesIcon,
            onSelect: () => set([r.id], "More info asked"),
          },
          {
            label: "Turn down…",
            icon: CloseIcon,
            danger: true,
            divide: true,
            onSelect: () => setOpenId(r.id),
          },
        ]}
        bulk={[
          {
            label: "Approve",
            icon: VerifiedIcon,
            run: (ids) => set(ids, "Approved"),
          },
          {
            label: "Ask for more",
            icon: MessagesIcon,
            run: (ids) => set(ids, "More info asked"),
          },
        ]}
        empty="No requests waiting."
      />

      <SidePanel
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open?.person.name ?? ""}
        top={
          open && (
            <>
              <span>
                Asking as {open.as.toLowerCase()} · <When iso={open.sent} />
              </span>
              <Tag>{open.status}</Tag>
            </>
          )
        }
      >
        {open && (
          <Request
            key={open.id}
            request={open}
            onDecide={(s, reason) => set([open.id], s, reason)}
            onView={(d) => show(`Opening ${d}`)}
          />
        )}
      </SidePanel>
      {toast}
    </AdminPage>
  );
}

/** One request in the side panel: check, then decide. */
function Request({
  request: r,
  onDecide,
  onView,
}: {
  request: BadgeRequest;
  onDecide: (s: Status, reason?: string) => void;
  onView: (doc: string) => void;
}) {
  const [ticked, setTicked] = useState<number[]>([]);
  const [turningDown, setTurningDown] = useState(false);
  const [why, setWhy] = useState("");
  const checks = CHECKS[r.as];
  const allTicked = ticked.length === checks.length;

  const check = (
    <>
      <div className="flex items-center gap-4 rounded-[10px] border border-(--line) p-4">
        <Avatar person={r.person} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-base font-semibold text-foreground">
            {r.person.name}
            {/* Faint until approved: how their name will look. */}
            <VerifiedIcon
              className={cn(
                "size-4",
                r.status === "Approved" ? BADGE_BLUE : "text-foreground/20",
              )}
            />
          </p>
          <p className="truncate text-xs text-muted">
            @{r.person.handle} · {r.person.place}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-(--hover) px-3 py-1 text-xs font-semibold text-foreground">
          {r.as}
        </span>
      </div>

      {r.note && (
        <>
          <PanelHeading>What they told us</PanelHeading>
          <p className="border-l-2 border-(--field-line) pl-3 text-[0.9375rem] leading-7 text-foreground/85">
            {r.note}
          </p>
        </>
      )}

      <PanelHeading>
        Papers they sent{" "}
        <span className="font-normal text-muted">· {r.documents.length}</span>
      </PanelHeading>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {r.documents.map((d) => (
          <li key={d}>
            <button
              type="button"
              onClick={() => onView(d)}
              className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] border border-(--line) p-3 text-left hover:border-foreground/30"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-(--hover) text-foreground/70">
                <DocumentIcon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.8125rem] font-semibold text-foreground">
                  {d}
                </span>
                <span className="block text-[0.6875rem] text-muted">
                  Click to open
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <PanelHeading>
        Before you decide, check{" "}
        <span className="font-normal text-muted">
          · {ticked.length} of {checks.length}
        </span>
      </PanelHeading>
      <ul className="divide-y divide-(--line) rounded-[10px] border border-(--line)">
        {checks.map((c, i) => (
          <li key={c} className="flex items-center gap-3 px-4 py-3">
            <Checkbox
              checked={ticked.includes(i)}
              onChange={(on) =>
                setTicked((t) => (on ? [...t, i] : t.filter((x) => x !== i)))
              }
              label={c}
            />
            <span
              className={cn(
                "text-[0.8125rem]",
                ticked.includes(i)
                  ? "text-muted line-through"
                  : "text-foreground",
              )}
            >
              {c}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[0.6875rem] text-muted">
        These ticks are just for you, so nothing gets missed.
      </p>
    </>
  );

  const decide = (
    <>
      {!allTicked && r.status === "Waiting" && (
        <p className="mb-4 rounded-[10px] bg-(--tag-amber) px-4 py-3 text-[0.8125rem] text-(--tag-amber-ink)">
          You&apos;ve ticked {ticked.length} of {checks.length} checks. Look at
          &ldquo;Check who they are&rdquo; before you approve.
        </p>
      )}
      <Decisions
        items={CHOICES.map((c) => ({
          key: c.status,
          label: c.title,
          does: c.does,
          icon: c.icon,
          tone:
            c.status === "Rejected"
              ? "danger"
              : c.status === "Approved"
                ? "dark"
                : "outline",
          chosen:
            (r.status === c.status && !turningDown) ||
            (c.status === "Rejected" && turningDown),
          onClick: () => {
            if (c.status === "Rejected") return setTurningDown(true);
            setTurningDown(false);
            onDecide(c.status);
          },
        }))}
      />

      {turningDown && (
        <div className="mt-5 space-y-3 rounded-[10px] border border-(--line) p-4">
          <Choice
            label="The reason they'll see"
            options={TURN_DOWN}
            value={why}
            onChange={setWhy}
            placeholder="Pick a reason"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTurningDown(false)}
              className="h-9 cursor-pointer rounded-full px-4 text-[0.8125rem] font-semibold text-foreground/70 hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!why}
              onClick={() => {
                onDecide("Rejected", why);
                setTurningDown(false);
              }}
              className="h-9 cursor-pointer rounded-full bg-foreground px-4 text-[0.8125rem] font-semibold text-(--card) disabled:cursor-not-allowed disabled:opacity-40"
            >
              Turn down
            </button>
          </div>
        </div>
      )}

      {r.status !== "Waiting" && !turningDown && (
        <p className="mt-4 text-xs text-muted">
          {r.status === "Rejected" && r.reason
            ? `Reason they see: “${r.reason}”. `
            : ""}
          <button
            type="button"
            onClick={() => onDecide("Waiting")}
            className="cursor-pointer font-semibold text-foreground underline underline-offset-4"
          >
            Undo
          </button>
        </p>
      )}

      <PanelHeading>The request</PanelHeading>
      <Details
        rows={[
          ["Asking as", r.as],
          ["Country", r.country],
          ["Asked on", <When key="w" iso={r.sent} />],
          ["Papers", plural(r.documents.length, "file")],
        ]}
      />
    </>
  );

  return (
    <PanelTabs
      tabs={[
        { label: "Check who they are", content: check },
        { label: "Decide", content: decide },
      ]}
    />
  );
}
